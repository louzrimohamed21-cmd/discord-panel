const { Events, AttachmentBuilder, EmbedBuilder } = require('discord.js');
const path = require('path');
const { getGuildConfig } = require('./configStore');

module.exports = {
  name: Events.GuildMemberAdd,

  async execute(member) {
    const cfg = getGuildConfig(member.guild.id);
    if (!cfg.welcomeChannelId) return;

    const channel = member.guild.channels.cache.get(cfg.welcomeChannelId);
    if (!channel) return;

    const imgPath = path.join(__dirname, 'bienvenue.png');
    const file = new AttachmentBuilder(imgPath);

    const text = (cfg.welcomeMessage || '')
      .replaceAll('{user}', `${member}`)
      .replaceAll('{username}', member.user.username)
      .replaceAll('{server}', member.guild.name);

    const embed = new EmbedBuilder()
      .setTitle('👋 Nouveau membre')
      .setDescription(text)
      .setImage('attachment://bienvenue.png');

    await channel.send({
      content: `${member}`,
      embeds: [embed],
      files: [file]
    });
  }
};