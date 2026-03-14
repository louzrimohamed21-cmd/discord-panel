const { Events } = require('discord.js');
const { getGuildConfig } = require('./configStore');
const { getMemberLevelData, setMemberLevelData } = require('./levelsStore');
const { addInfraction } = require('./automodStore');
const {
  containsDiscordInvite,
  containsExternalLink,
  hasTooManyCaps,
  hasTooManyMentions,
  isSpam,
  applySanction
} = require('./automodUtils');

function xpNeeded(level) {
  return 100 * Math.pow(level + 1, 2);
}

function randomXp(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

module.exports = {
  name: Events.MessageCreate,

  async execute(message) {
    if (!message.guild) return;
    if (message.author.bot) return;

    const cfg = getGuildConfig(message.guild.id);

    // =========================
    // AUTO MOD
    // =========================
    if (cfg.automod.enabled) {
      const content = message.content || '';

      if (cfg.automod.antiInvite && containsDiscordInvite(content)) {
        addInfraction(message.guild.id, message.author.id, 'invite');
        await applySanction(message, 'Invitation Discord interdite', cfg);
        return;
      }

      if (cfg.automod.antiLinks && containsExternalLink(content) && !containsDiscordInvite(content)) {
        addInfraction(message.guild.id, message.author.id, 'link');
        await applySanction(message, 'Lien externe interdit', cfg);
        return;
      }

      if (cfg.automod.antiCaps && hasTooManyCaps(content, cfg.automod.capsPercent)) {
        addInfraction(message.guild.id, message.author.id, 'caps');
        await applySanction(message, 'Trop de majuscules', cfg);
        return;
      }

      if (cfg.automod.antiMentions && hasTooManyMentions(message, cfg.automod.mentionLimit)) {
        addInfraction(message.guild.id, message.author.id, 'mentions');
        await applySanction(message, 'Trop de mentions', cfg);
        return;
      }

      if (cfg.automod.antiSpam && isSpam(message, cfg.automod.spamMessages, cfg.automod.spamSeconds)) {
        addInfraction(message.guild.id, message.author.id, 'spam');
        await applySanction(message, 'Spam détecté', cfg);
        return;
      }
    }

    // =========================
    // LEVELS
    // =========================
    if (!cfg.levels.enabled) return;

    const levelData = getMemberLevelData(message.guild.id, message.author.id);
    const cooldown = Number(cfg.levels.cooldownSeconds || 60) * 1000;
    const now = Date.now();

    if (now - levelData.lastMessageXpAt < cooldown) {
      return;
    }

    const gainedXp = randomXp(
      Number(cfg.levels.minXp || 15),
      Number(cfg.levels.maxXp || 25)
    );

    levelData.xp += gainedXp;
    levelData.lastMessageXpAt = now;

    let leveledUp = false;

    while (levelData.xp >= xpNeeded(levelData.level)) {
      levelData.level += 1;
      leveledUp = true;

      if (cfg.levels.maxLevel > 0 && levelData.level > cfg.levels.maxLevel) {
        levelData.level = cfg.levels.maxLevel;
        break;
      }
    }

    setMemberLevelData(message.guild.id, message.author.id, levelData);

    if (leveledUp) {
      // rôles récompenses
      if (Array.isArray(cfg.levels.rewards)) {
        for (const reward of cfg.levels.rewards) {
          if (Number(reward.level) === levelData.level && reward.roleId) {
            const role = message.guild.roles.cache.get(reward.roleId);
            if (role && message.member && !message.member.roles.cache.has(role.id)) {
              await message.member.roles.add(role).catch(() => {});
            }
          }
        }
      }

      // annonce
      const announceChannel =
        cfg.levels.announceChannelId
          ? message.guild.channels.cache.get(cfg.levels.announceChannelId)
          : message.channel;

      if (announceChannel) {
        await announceChannel.send(
          `🎉 ${message.author} passe au niveau **${levelData.level}** !`
        ).catch(() => {});
      }
    }
  }
};