const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'levels.json');

function ensureFile() {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify({}, null, 2));
  }
}

function readAllLevels() {
  ensureFile();
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function saveAllLevels(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function getMemberLevelData(guildId, userId) {
  const all = readAllLevels();

  if (!all[guildId]) all[guildId] = {};
  if (!all[guildId][userId]) {
    all[guildId][userId] = {
      xp: 0,
      level: 0,
      lastMessageXpAt: 0
    };
    saveAllLevels(all);
  }

  return all[guildId][userId];
}

function setMemberLevelData(guildId, userId, newData) {
  const all = readAllLevels();
  if (!all[guildId]) all[guildId] = {};
  all[guildId][userId] = newData;
  saveAllLevels(all);
}

function getGuildLeaderboard(guildId) {
  const all = readAllLevels();
  return all[guildId] || {};
}

module.exports = {
  readAllLevels,
  saveAllLevels,
  getMemberLevelData,
  setMemberLevelData,
  getGuildLeaderboard
};