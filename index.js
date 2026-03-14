require('dotenv').config();
require('./server');

const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js');
const { readAllGiveaways, getGiveaway, saveGiveaway } = require('./giveawayStore');

// commandes existantes
const configCommand = require('./config');
const ticketPanelCommand = require('./ticket-panel');
const annonceCommand = require('./annonce');
const banCommand = require('./ban');
const kickCommand = require('./kick');
const giveawayCommand = require('./giveaway');

// events existants
const interactionCreateEvent = require('./interactionCreate');
const guildMemberAddEvent = require('./guildMemberAdd');
const guildMemberRemoveEvent = require('./guildMemberRemove');

// nouveaux events
const messageCreateEvent = require('./messageCreate');
const voiceStateUpdateEvent = require('./voiceStateUpdate');
const messageReactionAddEvent = require('./messageReactionAdd');
const messageReactionRemoveEvent = require('./messageReactionRemove');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.Reaction
  ]
});

client.commands = new Collection();
client.giveawayTimeouts = new Map();

client.commands.set(configCommand.data.name, configCommand);
client.commands.set(ticketPanelCommand.data.name, ticketPanelCommand);
client.commands.set(annonceCommand.data.name, annonceCommand);
client.commands.set(banCommand.data.name, banCommand);
client.commands.set(kickCommand.data.name, kickCommand);
client.commands.set(giveawayCommand.data.name, giveawayCommand);

client.on(interactionCreateEvent.name, (...args) => interactionCreateEvent.execute(...args, client));
client.on(guildMemberAddEvent.name, (...args) => guildMemberAddEvent.execute(...args, client));
client.on(guildMemberRemoveEvent.name, (...args) => guildMemberRemoveEvent.execute(...args, client));
client.on(messageCreateEvent.name, (...args) => messageCreateEvent.execute(...args, client));
client.on(voiceStateUpdateEvent.name, (...args) => voiceStateUpdateEvent.execute(...args, client));
client.on(messageReactionAddEvent.name, (...args) => messageReactionAddEvent.execute(...args, client));
client.on(messageReactionRemoveEvent.name, (...args) => messageReactionRemoveEvent.execute(...args, client));

client.endGiveaway = async function (giveawayId) {
  const giveaway = getGiveaway(giveawayId);
  if (!giveaway || giveaway.ended) return;

  const channel = await client.channels.fetch(giveaway.channelId).catch(() => null);
  if (!channel) return;

  const participants = giveaway.participants || [];
  let winners = [];

  if (participants.length > 0) {
    const shuffled = [...participants].sort(() => Math.random() - 0.5);
    winners = shuffled.slice(0, giveaway.winnerCount);
  }

  giveaway.ended = true;
  giveaway.winners = winners;
  saveGiveaway(giveawayId, giveaway);

  if (winners.length === 0) {
    await channel.send(`🎉 Giveaway terminé pour **${giveaway.prize}**.\nAucun participant valide.`);
  } else {
    const mentionList = winners.map(id => `<@${id}>`).join(', ');
    await channel.send(`🎉 Giveaway terminé pour **${giveaway.prize}**.\nGagnant(s) : ${mentionList}`);
  }
};

client.once('ready', async () => {
  console.log(`✅ Connecté en tant que ${client.user.tag}`);

  const giveaways = readAllGiveaways();

  for (const [id, giveaway] of Object.entries(giveaways)) {
    if (giveaway.ended) continue;

    const remaining = giveaway.endsAt - Date.now();

    if (remaining <= 0) {
      await client.endGiveaway(id);
      continue;
    }

    const timeout = setTimeout(() => {
      client.endGiveaway(id);
    }, remaining);

    client.giveawayTimeouts.set(id, timeout);
  }
});

process.on('unhandledRejection', (error) => {
  console.error('❌ Erreur non gérée (Promise) :', error);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Erreur non gérée :', error);
});

client.login(process.env.TOKEN);