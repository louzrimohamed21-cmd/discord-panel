require('dotenv').config();

const { REST, Routes } = require('discord.js');

const configCommand = require('./config');
const ticketPanelCommand = require('./ticket-panel');
const annonceCommand = require('./annonce');
const banCommand = require('./ban');
const kickCommand = require('./kick');
const giveawayCommand = require('./giveaway');

const commands = [
  configCommand.data.toJSON(),
  ticketPanelCommand.data.toJSON(),
  annonceCommand.data.toJSON(),
  banCommand.data.toJSON(),
  kickCommand.data.toJSON(),
  giveawayCommand.data.toJSON()
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log('⏳ Enregistrement des commandes slash...');
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );
    console.log('✅ Commandes slash enregistrées.');
  } catch (error) {
    console.error(error);
  }
})();