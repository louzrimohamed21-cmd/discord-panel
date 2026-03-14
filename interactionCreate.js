const {
  Events,
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} = require('discord.js');

const { getGuildConfig } = require('./configStore');
const { generateTranscript } = require('./transcript');
const { getGiveaway, saveGiveaway } = require('./giveawayStore');

module.exports = {
  name: Events.InteractionCreate,

  async execute(interaction, client) {
    try {
      // =========================
      // COMMANDES SLASH
      // =========================
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;
        await command.execute(interaction);
        return;
      }

      // =========================
      // MENU TICKET
      // =========================
      if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_category') {
        const cfg = getGuildConfig(interaction.guild.id);
        const staffRoleId = process.env.STAFF_ROLE_ID;

        if (!cfg.ticketCategoryId) {
          return interaction.reply({
            ephemeral: true,
            content: '❌ Aucune catégorie ticket configurée dans le dashboard.'
          });
        }

        if (!staffRoleId) {
          return interaction.reply({
            ephemeral: true,
            content: '❌ STAFF_ROLE_ID manquant dans le fichier .env.'
          });
        }

        const parentCategory = interaction.guild.channels.cache.get(cfg.ticketCategoryId);
        if (!parentCategory) {
          return interaction.reply({
            ephemeral: true,
            content: '❌ La catégorie ticket configurée est introuvable.'
          });
        }

        if (parentCategory.type !== ChannelType.GuildCategory) {
          return interaction.reply({
            ephemeral: true,
            content: '❌ L’ID configuré pour les tickets n’est pas une catégorie Discord.'
          });
        }

        const staffRole = interaction.guild.roles.cache.get(staffRoleId);
        if (!staffRole) {
          return interaction.reply({
            ephemeral: true,
            content: '❌ Le rôle staff configuré dans .env est introuvable sur ce serveur.'
          });
        }

        const me = interaction.guild.members.me;
        if (!me.permissions.has(PermissionFlagsBits.ManageChannels)) {
          return interaction.reply({
            ephemeral: true,
            content: '❌ Le bot n’a pas la permission Gérer les salons.'
          });
        }

        const categoryValue = interaction.values[0];
        const categoryLabels = {};
        for (const reason of cfg.ticketReasons || []) {
          categoryLabels[reason.value] = reason.label;
        }

        const selectedReason = categoryLabels[categoryValue] || categoryValue;

        const safeUsername = interaction.user.username
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '');

        const ticketName = `ticket-${safeUsername}`;

        const existingChannel = interaction.guild.channels.cache.find(
          c => c.name === ticketName && c.parentId === cfg.ticketCategoryId
        );

        if (existingChannel) {
          return interaction.reply({
            ephemeral: true,
            content: `❌ Tu as déjà un ticket ouvert : ${existingChannel}`
          });
        }

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('ticket_claim')
            .setLabel('Prendre le ticket')
            .setStyle(ButtonStyle.Primary),
          new ButtonBuilder()
            .setCustomId('ticket_close')
            .setLabel('Fermer le ticket')
            .setStyle(ButtonStyle.Danger)
        );

        let channel;
        try {
          channel = await interaction.guild.channels.create({
            name: ticketName,
            type: ChannelType.GuildText,
            parent: cfg.ticketCategoryId,
            topic: `ticket-owner:${interaction.user.id}|ticket-reason:${selectedReason}`,
            permissionOverwrites: [
              {
                id: interaction.guild.roles.everyone.id,
                deny: [PermissionFlagsBits.ViewChannel]
              },
              {
                id: interaction.user.id,
                allow: [
                  PermissionFlagsBits.ViewChannel,
                  PermissionFlagsBits.SendMessages,
                  PermissionFlagsBits.ReadMessageHistory
                ]
              },
              {
                id: staffRoleId,
                allow: [
                  PermissionFlagsBits.ViewChannel,
                  PermissionFlagsBits.SendMessages,
                  PermissionFlagsBits.ReadMessageHistory
                ]
              }
            ]
          });
        } catch (createError) {
          console.error('ERREUR CREATION TICKET :', createError);
          return interaction.reply({
            ephemeral: true,
            content: '❌ Impossible de créer le ticket. Regarde le terminal.'
          });
        }

        await channel.send({
          content:
            `Bonjour ${interaction.user}, ton ticket a été créé.\n` +
            `**Catégorie :** ${selectedReason}\n\n` +
            `Merci de bien expliquer ta demande.\n` +
            `<@&${staffRoleId}>`,
          components: [row]
        });

        // Log ouverture ticket
        if (cfg.ticketLogsChannelId) {
          const logs = interaction.guild.channels.cache.get(cfg.ticketLogsChannelId);
          if (logs) {
            const openEmbed = new EmbedBuilder()
              .setDescription(`🔔 **${interaction.user.username}** vient d’ouvrir un ticket.\n\n**Raison :** ${selectedReason}`);

            const accessRow = new ActionRowBuilder().addComponents(
              new ButtonBuilder()
                .setLabel('Accéder au ticket')
                .setStyle(ButtonStyle.Link)
                .setURL(`https://discord.com/channels/${interaction.guild.id}/${channel.id}`)
            );

            await logs.send({
              embeds: [openEmbed],
              components: [accessRow]
            });
          }
        }

        // Réponse privée uniquement
        return interaction.reply({
          ephemeral: true,
          content: `✅ Ton ticket a été créé : ${channel}`
        });
      }

      // =========================
      // CLAIM TICKET
      // =========================
      if (interaction.isButton() && interaction.customId === 'ticket_claim') {
        const cfg = getGuildConfig(interaction.guild.id);
        const staffRoleId = process.env.STAFF_ROLE_ID;

        if (staffRoleId && !interaction.member.roles.cache.has(staffRoleId)) {
          return interaction.reply({
            ephemeral: true,
            content: '❌ Tu n’as pas le rôle staff nécessaire.'
          });
        }

        await interaction.reply({
          content: `✅ ${interaction.user} prend ce ticket en charge.`,
          ephemeral: false
        });

        if (cfg.ticketLogsChannelId) {
          const logs = interaction.guild.channels.cache.get(cfg.ticketLogsChannelId);
          if (logs) {
            await logs.send(`👮 Ticket ${interaction.channel} pris par ${interaction.user.tag}`);
          }
        }

        return;
      }

      // =========================
      // FERMER TICKET
      // =========================
      if (interaction.isButton() && interaction.customId === 'ticket_close') {
        const cfg = getGuildConfig(interaction.guild.id);

        await interaction.reply({
          ephemeral: true,
          content: '🔒 Le ticket va se fermer dans 5 secondes...'
        });

        const transcriptBuffer = await generateTranscript(interaction.channel);

        let ticketOwnerId = null;
        let ticketReason = 'Non précisée';

        const topic = interaction.channel.topic || '';

        if (topic.includes('ticket-owner:')) {
          const ownerPart = topic.split('|').find(part => part.startsWith('ticket-owner:'));
          if (ownerPart) ticketOwnerId = ownerPart.replace('ticket-owner:', '').trim();
        }

        if (topic.includes('ticket-reason:')) {
          const reasonPart = topic.split('|').find(part => part.startsWith('ticket-reason:'));
          if (reasonPart) ticketReason = reasonPart.replace('ticket-reason:', '').trim();
        }

        // Log fermeture ticket SANS transcript
        if (cfg.ticketLogsChannelId) {
          const logs = interaction.guild.channels.cache.get(cfg.ticketLogsChannelId);
          if (logs) {
            let ownerName = 'Utilisateur inconnu';

            if (ticketOwnerId) {
              const ownerUser = await client.users.fetch(ticketOwnerId).catch(() => null);
              if (ownerUser) ownerName = ownerUser.username;
            }

            const closeEmbed = new EmbedBuilder()
              .setDescription(`🔒 **${interaction.user.username}** a fermé le ticket de **${ownerName}**.\n\n**Raison :** ${ticketReason}`);

            await logs.send({
              embeds: [closeEmbed]
            });
          }
        }

        // Transcript uniquement en MP
        if (ticketOwnerId) {
          try {
            const ticketOwner = await client.users.fetch(ticketOwnerId);

            await ticketOwner.send({
              content: `📁 Voici la transcription de ton ticket **#${interaction.channel.name}** sur **${interaction.guild.name}**.`,
              files: [
                {
                  attachment: transcriptBuffer,
                  name: `${interaction.channel.name}-transcript.txt`
                }
              ]
            });
          } catch (err) {
            console.log('Impossible d’envoyer le transcript au créateur du ticket en MP.');
          }
        }

        if (interaction.user.id !== ticketOwnerId) {
          try {
            await interaction.user.send({
              content: `📁 Voici la transcription du ticket **#${interaction.channel.name}** que tu viens de fermer sur **${interaction.guild.name}**.`,
              files: [
                {
                  attachment: transcriptBuffer,
                  name: `${interaction.channel.name}-transcript.txt`
                }
              ]
            });
          } catch (err) {
            console.log('Impossible d’envoyer le transcript au membre qui ferme le ticket en MP.');
          }
        }

        setTimeout(async () => {
          await interaction.channel.delete().catch(() => {});
        }, 5000);

        return;
      }

      // =========================
      // GIVEAWAY
      // =========================
      if (interaction.isButton() && interaction.customId.startsWith('giveaway_join_')) {
        const giveawayId = interaction.customId.replace('giveaway_join_', '');
        const giveaway = getGiveaway(giveawayId);

        if (!giveaway || giveaway.ended) {
          return interaction.reply({
            ephemeral: true,
            content: '❌ Giveaway indisponible.'
          });
        }

        if (!giveaway.participants.includes(interaction.user.id)) {
          giveaway.participants.push(interaction.user.id);
          saveGiveaway(giveawayId, giveaway);

          return interaction.reply({
            ephemeral: true,
            content: '✅ Participation enregistrée.'
          });
        }

        return interaction.reply({
          ephemeral: true,
          content: 'ℹ️ Tu participes déjà.'
        });
      }
    } catch (error) {
      console.error('Erreur interactionCreate :', error);

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({
          ephemeral: true,
          content: '❌ Une erreur est survenue.'
        }).catch(() => {});
      } else {
        await interaction.reply({
          ephemeral: true,
          content: '❌ Une erreur est survenue.'
        }).catch(() => {});
      }
    }
  }
};