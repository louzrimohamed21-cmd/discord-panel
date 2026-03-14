const { Events } = require('discord.js');
const { getReactionRoleMessage } = require('./reactionRolesStore');

module.exports = {
  name: Events.MessageReactionRemove,

  async execute(reaction, user) {
    if (user.bot) return;

    if (reaction.partial) {
      try {
        await reaction.fetch();
      } catch {
        return;
      }
    }

    const config = getReactionRoleMessage(reaction.message.id);
    if (!config) return;

    const guild = reaction.message.guild;
    if (!guild) return;

    const member = await guild.members.fetch(user.id).catch(() => null);
    if (!member) return;

    const emojiName = reaction.emoji.id || reaction.emoji.name;
    const found = config.roles.find(r => r.emoji === emojiName);

    if (!found) return;

    const role = guild.roles.cache.get(found.roleId);
    if (!role) return;

    await member.roles.remove(role).catch(() => {});
  }
};