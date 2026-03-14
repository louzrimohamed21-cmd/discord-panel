const { Events, AttachmentBuilder, EmbedBuilder } = require('discord.js');
const path = require('path');
const { getGuildConfig } = require('./configStore');

module.exports = {
  name: Events.GuildMemberRemove,

  async execute(member) {
    const cfg = getGuildConfig(member.guild.id);
    if (!cfg.goodbyeChannelId) return;

    const channel = member.guild.channels.cache.get(cfg.goodbyeChannelId);
    if (!channel) return;

    const imgPath = path.join(__dirname, 'aurevoir.png');
    const file = new AttachmentBuilder(imgPath);

    const text = (cfg.goodbyeMessage || '')
      .replaceAll('{user}', `${member}`)
      .replaceAll('{username}', member.user.username)
      .replaceAll('{server}', member.guild.name);

    const embed = new EmbedBuilder()
      .setTitle('😢 Départ')
      .setDescription(text)
      .setImage('attachment://aurevoir.png');

    await channel.send({
      embeds: [embed],
      files: [file]
    });
  }
};