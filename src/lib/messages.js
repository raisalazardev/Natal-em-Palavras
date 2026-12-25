export function pickMessage(messages, currentId = null, random = Math.random) {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error("É preciso ter pelo menos uma mensagem para sortear.");
  }

  const available = messages.length > 1
    ? messages.filter((message) => message.id !== currentId)
    : messages;
  const sample = Math.min(Math.max(Number(random()), 0), 0.999999999999);
  return available[Math.floor(sample * available.length)];
}
