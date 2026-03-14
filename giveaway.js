const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');
const { saveGiveaway, getGiveaway } = require('./giveawayStore');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Gérer les giveaways')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub =>
      sub.setName('create')
        .setDescription('Créer un giveaway')
        .addChannelOption(opt =>
          opt.setName('salon').setDescription('Salon').setRequired(true)
        )
        .addStringOption(opt =>
          opt.setName('lot').setDescription('Lot').setRequired(true)
        )
        .addIntegerOption(opt =>
          opt.setName('minutes').setDescription('Durée en minutes').setRequired(true)
        )
        .addIntegerOption(opt =>
          opt.setName('gagnants').setDescription('Nombre de gagnants').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('end')
        .setDescription('Terminer un giveaway')
        .addStringOption(opt =>
          opt.setName('id').setDescription('ID giveaway').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('reroll')
        .setDescription('Refaire le tirage')
        .addStringOption(opt =>
          opt.setName('id').setDescription('ID giveaway').setRequired(true)
        )
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'create') {
      const channel = interaction.options.getChannel('salon');
      const prize = interaction.options.getString('lot');
      const minutes = interaction.options.getInteger('minutes');
      const winners = interaction.options.getInteger('gagnants');

      const giveawayId = `${Date.now()}`;
      const endsAt = Date.now() + (minutes * 60 * 1000);

      const embed = new EmbedBuilder()
        .setTitle('🎉 Giveaway')
        .setDescription(
          `**Lot :** ${prize}\n` +
          `**Gagnants :** ${winners}\n` +
          `**Fin :** <t:${Math.floor(endsAt / 1000)}:R>\n` +
          `**ID :** \`${giveawayId}\`\n\n` +
          `Clique sur le bouton pour participer.`
        );

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`giveaway_join_${giveawayId}`)
          .setLabel('Participer')
          .setStyle(ButtonStyle.Success)
      );

      const msg = await channel.send({
        embeds: [embed],
        components: [row]
      });

      saveGiveaway(giveawayId, {
        id: giveawayId,
        guildId: interaction.guild.id,
        channelId: channel.id,
        messageId: msg.id,
        prize,
        winnerCount: winners,
        endsAt,
        participants: [],
        ended: false
      });

      const timeout = setTimeout(() => {
        interaction.client.endGiveaway(giveawayId);
      }, minutes * 60 * 1000);

      interaction.client.giveawayTimeouts.set(giveawayId, timeout);

      return interaction.reply({
        ephemeral: true,
        content: `✅ Giveaway créé. ID : ${giveawayId}`
      });
    }

    if (sub === 'end') {
      const id = interaction.options.getString('id');
      const giveaway = getGiveaway(id);

      if (!giveaway) {
        return interaction.reply({
          ephemeral: true,
          content: '❌ Giveaway introuvable.'
        });
      }

      const timeout = interaction.client.giveawayTimeouts.get(id);
      if (timeout) clearTimeout(timeout);

      await interaction.client.endGiveaway(id);

      return interaction.reply({
        ephemeral: true,
        content: `✅ Giveaway ${id} terminé.`
      });
    }

    if (sub === 'reroll') {
      const id = interaction.options.getString('id');
      const giveaway = getGiveaway(id);

      if (!giveaway || !giveaway.ended) {
        return interaction.reply({
          ephemeral: true,
          content: '❌ Giveaway terminé introuvable.'
        });
      }

      const channel = await interaction.client.channels.fetch(giveaway.channelId).catch(() => null);

      if (!channel) {
        return interaction.reply({
          ephemeral: true,
          content: '❌ Salon introuvable.'
        });
      }

      const participants = giveaway.participants || [];

      if (participants.length === 0) {
        return interaction.reply({
          ephemeral: true,
          content: '❌ Aucun participant.'
        });
      }

      const shuffled = [...participants].sort(() => Math.random() - 0.5);
      const winners = shuffled.slice(0, giveaway.winnerCount);

      await channel.send(
        `🔁 Reroll du giveaway **${giveaway.prize}** : ${winners.map(id => `<@${id}>`).join(', ')}`
      );

      return interaction.reply({
        ephemeral: true,
        content: '✅ Reroll effectué.'
      });
    }
  }
};