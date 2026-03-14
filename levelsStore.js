const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'guildConfigs.json');

const defaultConfig = {
  ticketCategoryId: '',
  ticketLogsChannelId: '',
  modLogsChannelId: '',
  welcomeChannelId: '',
  goodbyeChannelId: '',
  announceDefaultChannelId: '',
  ticketPanelChannelId: '',
  ticketPanelTitle: '🎫 Ouvrir un ticket',
  ticketPanelDescription:
    'Choisissez la raison de votre demande via le menu ci-dessous.\n\nUn membre du staff vous répondra rapidement.',
  welcomeMessage:
    '👋 Bienvenue {user} sur **{server}** !\n\nMerci d’avoir rejoint la communauté ✨\nLis bien le règlement et ouvre un ticket si tu as besoin d’aide.',
  goodbyeMessage:
    '😢 **{username}** vient de quitter **{server}**.\n\nBonne continuation 💙',

  ticketReasons: [
    { label: 'Recrutement Staff', value: 'recrutement_staff', description: 'Candidature staff' },
    { label: 'Demande Support', value: 'demande_support', description: 'Aide générale' },
    { label: 'Légal/Illégal', value: 'legal_illegal', description: 'Question ou signalement' },
    { label: 'Demande Deban', value: 'demande_deban', description: 'Demande de débannissement' },
    { label: 'Question Boutique', value: 'question_boutique', description: 'Paiement, achat, boutique' }
  ],

  autoRolesOnJoin: [],

  levels: {
    enabled: false,
    minXp: 15,
    maxXp: 25,
    cooldownSeconds: 60,
    announceChannelId: '',
    voiceEnabled: false,
    voiceXpPer2Min: 10,
    maxLevel: 0,
    rewards: []
  },

  automod: {
    enabled: false,
    antiInvite: false,
    antiLinks: false,
    antiCaps: false,
    antiSpam: false,
    antiMentions: false,
    mentionLimit: 5,
    capsPercent: 70,
    spamMessages: 5,
    spamSeconds: 8,
    sanctionType: 'delete',
    timeoutMinutes: 10
  },

  reactionRoles: []
};

function ensureFile() {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify({}, null, 2));
  }
}

function readAllConfigs() {
  ensureFile();
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function saveAllConfigs(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function mergeDefaults(current) {
  return {
    ...defaultConfig,
    ...current,
    levels: {
      ...defaultConfig.levels,
      ...(current.levels || {})
    },
    automod: {
      ...defaultConfig.automod,
      ...(current.automod || {})
    },
    ticketReasons: Array.isArray(current.ticketReasons) && current.ticketReasons.length > 0
      ? current.ticketReasons
      : defaultConfig.ticketReasons,
    autoRolesOnJoin: Array.isArray(current.autoRolesOnJoin)
      ? current.autoRolesOnJoin
      : defaultConfig.autoRolesOnJoin,
    reactionRoles: Array.isArray(current.reactionRoles)
      ? current.reactionRoles
      : defaultConfig.reactionRoles
  };
}

function getGuildConfig(guildId) {
  const all = readAllConfigs();
  const current = all[guildId] || {};
  const merged = mergeDefaults(current);
  all[guildId] = merged;
  saveAllConfigs(all);
  return merged;
}

function updateGuildConfig(guildId, updates) {
  const all = readAllConfigs();
  const current = getGuildConfig(guildId);

  const merged = {
    ...current,
    ...updates,
    levels: {
      ...current.levels,
      ...(updates.levels || {})
    },
    automod: {
      ...current.automod,
      ...(updates.automod || {})
    }
  };

  all[guildId] = merged;
  saveAllConfigs(all);
  return merged;
}

module.exports = {
  readAllConfigs,
  getGuildConfig,
  updateGuildConfig
};