const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { getGuildConfig } = require('./configStore');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('annonce')
    .setDescription('Envoyer une annonce en embed')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(opt =>
      opt.setName('titre').setDescription('Titre').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('description').setDescription('Description').setRequired(true)
    )
    .addChannelOption(opt =>
      opt.setName('salon').setDescription('Salon').setRequired(false)
    )
    .addStringOption(opt =>
      opt.setName('image').setDescription('URL image').setRequired(false)
    )
    .addStringOption(opt =>
      opt.setName('footer').setDescription('Texte du footer').setRequired(false)
    ),

  async execute(interaction) {
    const titre = interaction.options.getString('titre');
    const description = interaction.options.getString('description');
    const image = interaction.options.getString('image');
    const footer = interaction.options.getString('footer');

    const cfg = getGuildConfig(interaction.guild.id);

    const channel =
      interaction.options.getChannel('salon') ||
      interaction.guild.channels.cache.get(cfg.announceDefaultChannelId);

    if (!channel) {
      return interaction.reply({
        ephemeral: true,
        content: '❌ Aucun salon d’annonce défini.'
      });
    }

    const embed = new EmbedBuilder()
      .setTitle(titre)
      .setDescription(description)
      .setFooter({ text: footer || `Annonce par ${interaction.user.tag}` });

    if (image) {
      embed.setImage(image);
    }

    await channel.send({ embeds: [embed] });

    await interaction.reply({
      ephemeral: true,
      content: `✅ Annonce envoyée dans ${channel}`
    });
  }
};