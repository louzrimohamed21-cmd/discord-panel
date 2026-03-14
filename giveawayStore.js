const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'giveaways.json');

function ensureFile() {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify({}, null, 2));
  }
}

function readAllGiveaways() {
  ensureFile();
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function saveAllGiveaways(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function getGiveaway(id) {
  const all = readAllGiveaways();
  return all[id] || null;
}

function saveGiveaway(id, data) {
  const all = readAllGiveaways();
  all[id] = data;
  saveAllGiveaways(all);
}

function deleteGiveaway(id) {
  const all = readAllGiveaways();
  delete all[id];
  saveAllGiveaways(all);
}

module.exports = {
  readAllGiveaways,
  getGiveaway,
  saveGiveaway,
  deleteGiveaway
};