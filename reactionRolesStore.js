const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'reactionRoles.json');

function ensureFile() {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify({}, null, 2));
  }
}

function readAllReactionRoles() {
  ensureFile();
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function saveAllReactionRoles(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function getReactionRoleMessage(messageId) {
  const all = readAllReactionRoles();
  return all[messageId] || null;
}

function saveReactionRoleMessage(messageId, data) {
  const all = readAllReactionRoles();
  all[messageId] = data;
  saveAllReactionRoles(all);
}

function deleteReactionRoleMessage(messageId) {
  const all = readAllReactionRoles();
  delete all[messageId];
  saveAllReactionRoles(all);
}

module.exports = {
  readAllReactionRoles,
  saveAllReactionRoles,
  getReactionRoleMessage,
  saveReactionRoleMessage,
  deleteReactionRoleMessage
};