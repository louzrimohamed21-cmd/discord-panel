const recentMessages = new Map();

function containsDiscordInvite(content) {
  return /(discord\.gg\/|discord\.com\/invite\/)/i.test(content);
}

function containsExternalLink(content) {
  return /(https?:\/\/[^\s]+)/i.test(content);
}

function hasTooManyCaps(content, percent = 70) {
  const letters = content.replace(/[^a-zA-ZÀ-ÿ]/g, '');
  if (letters.length < 8) return false;

  const upper = letters.split('').filter(c => c === c.toUpperCase()).length;
  const ratio = (upper / letters.length) * 100;

  return ratio >= percent;
}

function hasTooManyMentions(message, limit = 5) {
  return message.mentions.users.size + message.mentions.roles.size >= limit;
}

function isSpam(message, maxMessages = 5, seconds = 8) {
  const key = `${message.guild.id}:${message.author.id}`;
  const now = Date.now();

  if (!recentMessages.has(key)) {
    recentMessages.set(key, []);
  }

  const list = recentMessages.get(key).filter(ts => now - ts <= seconds * 1000);
  list.push(now);
  recentMessages.set(key, list);

  return list.length >= maxMessages;
}

async function applySanction(message, reason, cfg) {
  try {
    if (message.deletable) {
      await message.delete().catch(() => {});
    }

    if (cfg.automod.sanctionType === 'timeout') {
      const minutes = Number(cfg.automod.timeoutMinutes || 10);

      if (
        message.member &&
        message.member.moderatable &&
        message.guild.members.me.permissions.has('ModerateMembers')
      ) {
        await message.member.timeout(minutes * 60 * 1000, reason).catch(() => {});
      }
    }
  } catch (error) {
    console.error('Erreur sanction automod :', error);
  }
}

module.exports = {
  containsDiscordInvite,
  containsExternalLink,
  hasTooManyCaps,
  hasTooManyMentions,
  isSpam,
  applySanction
};