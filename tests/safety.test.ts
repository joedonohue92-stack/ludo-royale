import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  containsContactInfo,
  hasOffensiveLanguage,
  maskProfanity,
  validateChatText,
  validateDisplayName
} from '../shared/safety';

test('display names reject offensive words, including leet and spaced forms', () => {
  for (const bad of ['fuckboy', 'Sh1tHead', 'F U C K', 'b1tch', 'asshole', 'Nazi88']) {
    const check = validateDisplayName(bad);
    assert.equal(check.ok, false, `expected ${bad} to be rejected`);
    if (!check.ok) assert.match(check.error, /offensive/i);
  }
  for (const good of ['Rita Rivers', 'Marco Gold', 'Class Act', 'Lola Luxe', 'Player 8471', 'Sam.Seven']) {
    const check = validateDisplayName(good);
    assert.equal(check.ok, true, `expected ${good} to be accepted: ${JSON.stringify(check)}`);
  }
});

test('display names reject contact details and links', () => {
  for (const bad of ['Discord King', '555 123 4567', 'john@gmail.com']) {
    const check = validateDisplayName(bad);
    assert.equal(check.ok, false, `expected ${bad} to be rejected`);
  }
});

test('chat rejects offensive words instead of masking them', () => {
  for (const bad of ['you are a b1tch', 'f u c k this', 'f*ck you', 'what a sh1t move', 'kill yourself']) {
    const check = validateChatText(bad);
    assert.equal(check.ok, false, `expected "${bad}" to be rejected`);
    if (!check.ok) assert.match(check.error, /friendly|offensive/i);
  }
  for (const good of ['Good luck! 🍀', 'Nice move! 👏', 'What a class act.', 'Play faster ⏱️']) {
    const check = validateChatText(good);
    assert.equal(check.ok, true, `expected "${good}" to be accepted: ${JSON.stringify(check)}`);
  }
});

test('chat rejects emails, phones, links, social handles and contact requests', () => {
  const bad = [
    'email me at john@example.com',
    'my gmail is john',
    'john at gmail dot com',
    'john [at] example [dot] com',
    'add me on snap: john99',
    'whatsapp me',
    'discord.gg/abc123',
    'visit www.example.com',
    'my number is 9876543210',
    'call me 555-123-4567',
    'my insta is @john_99',
    'message me privately'
  ];
  for (const text of bad) {
    const check = validateChatText(text);
    assert.equal(check.ok, false, `expected "${text}" to be rejected`);
    if (!check.ok) assert.match(check.error, /contact details/i);
    assert.equal(containsContactInfo(text), true, `expected contact detection for "${text}"`);
  }
  for (const good of ['I have 4900 chips', 'That was a nice move', 'Meet me at the table', 'Score 2026-12-25']) {
    assert.equal(containsContactInfo(good), false, `expected "${good}" to be allowed`);
    const check = validateChatText(good);
    assert.equal(check.ok, true, `expected "${good}" to be accepted: ${JSON.stringify(check)}`);
  }
});

test('offence helpers and report masking', () => {
  assert.equal(hasOffensiveLanguage('hello there'), false);
  assert.equal(hasOffensiveLanguage('shiiit'), true);
  assert.equal(maskProfanity('fuck this shit'), '**** this ****');
});
