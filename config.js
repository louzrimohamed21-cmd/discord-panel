const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { updateGuildConfig, getGuildConfig } = require('./configStore');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('config')
    .setDescription('Configurer le bot')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub =>
      sub.setName('staff-role')
        .setDescription('Définir le rôle staff')
        .addRoleOption(opt =>
          opt.setName('role').setDescription('Rôle').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('ticket-category')
        .setDescription('Définir la catégorie des tickets')
        .addChannelOption(opt =>
          opt.setName('category').setDescription('Catégorie').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('ticket-logs')
        .setDescription('Définir le salon logs tickets')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Salon').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('mod-logs')
        .setDescription('Définir le salon logs modération')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Salon').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('welcome-channel')
        .setDescription('Définir le salon bienvenue')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Salon').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('goodbye-channel')
        .setDescription('Définir le salon au revoir')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Salon').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('announce-channel')
        .setDescription('Définir le salon annonces')
        .addChannelOption(opt =>
          opt.setName('channel').setDescription('Salon').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('show')
        .setDescription('Voir la configuration')
    ),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const sub = interaction.options.getSubcommand();

    if (sub === 'show') {
      const cfg = getGuildConfig(guildId);

      return interaction.reply({
        ephemeral: true,
        content:
          `**Configuration actuelle**\n` +
          `staffRoleId: ${cfg.staffRoleId || 'non défini'}\n` +
          `ticketCategoryId: ${cfg.ticketCategoryId || 'non défini'}\n` +
          `ticketLogsChannelId: ${cfg.ticketLogsChannelId || 'non défini'}\n` +
          `modLogsChannelId: ${cfg.modLogsChannelId || 'non défini'}\n` +
          `welcomeChannelId: ${cfg.welcomeChannelId || 'non défini'}\n` +
          `goodbyeChannelId: ${cfg.goodbyeChannelId || 'non défini'}\n` +
          `announceDefaultChannelId: ${cfg.announceDefaultChannelId || 'non défini'}`
      });
    }

    if (sub === 'staff-role') {
      const role = interaction.options.getRole('role');
      updateGuildConfig(guildId, { staffRoleId: role.id });
      return interaction.reply({ ephemeral: true, content: `✅ Rôle staff défini : ${role}` });
    }

    if (sub === 'ticket-category') {
      const category = interaction.options.getChannel('category');
      updateGuildConfig(guildId, { ticketCategoryId: category.id });
      return interaction.reply({ ephemeral: true, content: `✅ Catégorie ticket définie : ${category.name}` });
    }

    if (sub === 'ticket-logs') {
      const channel = interaction.options.getChannel('channel');
      updateGuildConfig(guildId, { ticketLogsChannelId: channel.id });
      return interaction.reply({ ephemeral: true, content: `✅ Logs tickets : ${channel}` });
    }

    if (sub === 'mod-logs') {
      const channel = interaction.options.getChannel('channel');
      updateGuildConfig(guildId, { modLogsChannelId: channel.id });
      return interaction.reply({ ephemeral: true, content: `✅ Logs modération : ${channel}` });
    }

    if (sub === 'welcome-channel') {
      const channel = interaction.options.getChannel('channel');
      updateGuildConfig(guildId, { welcomeChannelId: channel.id });
      return interaction.reply({ ephemeral: true, content: `✅ Salon bienvenue : ${channel}` });
    }

    if (sub === 'goodbye-channel') {
      const channel = interaction.options.getChannel('channel');
      updateGuildConfig(guildId, { goodbyeChannelId: channel.id });
      return interaction.reply({ ephemeral: true, content: `✅ Salon au revoir : ${channel}` });
    }

    if (sub === 'announce-channel') {
      const channel = interaction.options.getChannel('channel');
      updateGuildConfig(guildId, { announceDefaultChannelId: channel.id });
      return interaction.reply({ ephemeral: true, content: `✅ Salon annonces : ${channel}` });
    }
  }
};