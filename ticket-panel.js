const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  EmbedBuilder
} = require('discord.js');
const { getGuildConfig } = require('./configStore');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket-panel')
    .setDescription('Envoyer le panneau des tickets')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const cfg = getGuildConfig(interaction.guild.id);

    const embed = new EmbedBuilder()
      .setTitle(cfg.ticketPanelTitle || '🎫 Ouvrir un ticket')
      .setDescription(
        cfg.ticketPanelDescription ||
        'Choisissez la raison de votre demande via le menu ci-dessous.'
      );

    const menu = new StringSelectMenuBuilder()
      .setCustomId('ticket_category')
      .setPlaceholder('Choisissez une raison pour ouvrir un ticket...')
      .addOptions(cfg.ticketReasons);

    const row = new ActionRowBuilder().addComponents(menu);

    await interaction.reply({
      embeds: [embed],
      components: [row]
    });
  }
};