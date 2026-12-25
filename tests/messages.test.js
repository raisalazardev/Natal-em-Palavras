import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pickMessage } from '../src/lib/messages.js';

const messages = JSON.parse(readFileSync(new URL('../src/data/messages.json', import.meta.url), 'utf8'));

test('o catálogo tem pelo menos 60 mensagens com texto em português', () => {
  assert.ok(messages.length >= 60);
  assert.ok(messages.every((message) => message.text && message.title && message.id && message.category));
});

test('as seis categorias têm pelo menos dez mensagens cada', () => {
  const categories = new Map();
  messages.forEach((message) => categories.set(message.category, (categories.get(message.category) ?? 0) + 1));
  assert.deepEqual([...categories.keys()], [
    'Amor e carinho', 'Família', 'Amizade', 'Fé e bênçãos', 'Esperança e novos começos', 'Gratidão e reflexão',
  ]);
  assert.ok([...categories.values()].every((count) => count >= 10));
});

test('todas as mensagens têm identificador e texto únicos', () => {
  assert.equal(new Set(messages.map((message) => message.id)).size, messages.length);
  assert.equal(new Set(messages.map((message) => message.text)).size, messages.length);
});

test('o sorteio não devolve a mensagem atual', () => {
  for (const message of messages) {
    const next = pickMessage(messages, message.id, () => 0.999999);
    assert.notEqual(next.id, message.id);
  }
});

test('o sorteio respeita o primeiro e o último item quando não há exclusão', () => {
  assert.equal(pickMessage(messages, null, () => 0).id, messages[0].id);
  assert.equal(pickMessage(messages, null, () => 1).id, messages.at(-1).id);
});

test('o seletor aceita um catálogo com uma única mensagem', () => {
  assert.equal(pickMessage([messages[0]], messages[0].id, () => 0.5).id, messages[0].id);
});

test('o erro do catálogo vazio orienta quem desenvolve', () => {
  assert.throws(() => pickMessage([], null, () => 0), /pelo menos uma mensagem/);
});
