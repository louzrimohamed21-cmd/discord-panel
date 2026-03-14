const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { getGuildConfig } = require('./configStore');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulser un membre')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(opt =>
      opt.setName('membre').setDescription('Membre à expulser').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('raison').setDescription('Raison').setRequired(false)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('membre');
    const reason = interaction.options.getString('raison') || 'Aucune raison précisée';
    const guild = interaction.guild;

    const member = await guild.members.fetch(user.id).catch(() => null);

    if (!member) {
      return interaction.reply({
        ephemeral: true,
        content: '❌ Membre introuvable.'
      });
    }

    try {
      await user.send(
        `👢 Tu as été expulsé du serveur **${guild.name}**.\nRaison : ${reason}`
      ).catch(() => {});

      await member.kick(reason);

      const cfg = getGuildConfig(guild.id);
      if (cfg.modLogsChannelId) {
        const logs = guild.channels.cache.get(cfg.modLogsChannelId);
        if (logs) {
          const embed = new EmbedBuilder()
            .setTitle('👢 Kick')
            .setDescription(
              `**Utilisateur :** ${user.tag}\n` +
              `**Modérateur :** ${interaction.user.tag}\n` +
              `**Raison :** ${reason}`
            );

          await logs.send({ embeds: [embed] });
        }
      }

      await interaction.reply({
        content: `✅ ${user.tag} a été expulsé.`
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({
        ephemeral: true,
        content: '❌ Impossible d’expulser ce membre.'
      });
    }
  }
};