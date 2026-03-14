async function generateTranscript(channel) {
  const messages = await channel.messages.fetch({ limit: 100 });
  const sorted = [...messages.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);

  let content = `Transcript du salon #${channel.name}\n\n`;

  for (const msg of sorted) {
    const time = new Date(msg.createdTimestamp).toLocaleString('fr-FR');
    const text = msg.content && msg.content.trim().length > 0
      ? msg.content
      : '[embed / image / pièce jointe / bouton]';

    content += `[${time}] ${msg.author.tag}: ${text}\n`;
  }

  return Buffer.from(content, 'utf8');
}

module.exports = { generateTranscript };