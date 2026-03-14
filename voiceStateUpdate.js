const { Events } = require('discord.js');
const { getGuildConfig } = require('./configStore');
const { getMemberLevelData, setMemberLevelData } = require('./levelsStore');

const voiceJoins = new Map();

function xpNeeded(level) {
  return 100 * Math.pow(level + 1, 2);
}

module.exports = {
  name: Events.VoiceStateUpdate,

  async execute(oldState, newState) {
    const member = newState.member || oldState.member;
    if (!member || member.user.bot) return;

    const cfg = getGuildConfig(member.guild.id);
    if (!cfg.levels.enabled || !cfg.levels.voiceEnabled) return;

    const key = `${member.guild.id}:${member.id}`;

    // entrée en vocal
    if (!oldState.channelId && newState.channelId) {
      voiceJoins.set(key, Date.now());
      return;
    }

    // sortie du vocal
    if (oldState.channelId && !newState.channelId) {
      const joinedAt = voiceJoins.get(key);
      voiceJoins.delete(key);

      if (!joinedAt) return;

      const durationMs = Date.now() - joinedAt;
      const twoMinutesBlocks = Math.floor(durationMs / (2 * 60 * 1000));

      if (twoMinutesBlocks <= 0) return;

      const gainedXp = twoMinutesBlocks * Number(cfg.levels.voiceXpPer2Min || 10);
      const data = getMemberLevelData(member.guild.id, member.id);

      data.xp += gainedXp;

      let leveledUp = false;

      while (data.xp >= xpNeeded(data.level)) {
        data.level += 1;
        leveledUp = true;

        if (cfg.levels.maxLevel > 0 && data.level > cfg.levels.maxLevel) {
          data.level = cfg.levels.maxLevel;
          break;
        }
      }

      setMemberLevelData(member.guild.id, member.id, data);

      if (leveledUp) {
        if (Array.isArray(cfg.levels.rewards)) {
          for (const reward of cfg.levels.rewards) {
            if (Number(reward.level) === data.level && reward.roleId) {
              const role = member.guild.roles.cache.get(reward.roleId);
              if (role && !member.roles.cache.has(role.id)) {
                await member.roles.add(role).catch(() => {});
              }
            }
          }
        }

        const announceChannel =
          cfg.levels.announceChannelId
            ? member.guild.channels.cache.get(cfg.levels.announceChannelId)
            : null;

        if (announceChannel) {
          await announceChannel.send(
            `🎉 ${member} passe au niveau **${data.level}** !`
          ).catch(() => {});
        }
      }
    }
  }
};