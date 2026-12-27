import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DICTS, LANGUAGES, translate, type Lang } from '../src/i18n';

const LANGS = LANGUAGES.filter((item) => item.code !== 'en').map((item) => item.code) as Exclude<Lang, 'en'>[];

/** Server messages that used to stay in English. */
const NEW_KEYS = [
  'API route not found.',
  'Invalid JSON body.',
  'Request body is too large.',
  'Request origin is not allowed.',
  'Client seed must be 32–64 hex characters.',
  'Password must be 128 characters or fewer.',
  'You are already in a game.',
  'Could not join the table.',
  'You left the game.',
  'The pass and play game was closed.',
  'The room expired after 30 minutes of waiting.',
  'You were offline too long and a bot took over your seat.',
  'You left the game. A bot took over your seat.',
  'You timed out {count} times and a bot took over your seat.',
  '{message} Your entry stayed in the pot.',
  'Reach level {level} to play at the {tier}.',
  'Not enough chips. This emoji costs {cost} chips.',
  'This email uses {provider} sign-in. Continue with {provider} instead.',
  '{name} is no longer available.',
  '{name} is reconnecting. Wait for them or try again shortly.',
  '{name} is already in another game.',
  '{name}: {message}',
  'Your account is suspended until {until} UTC.',
  'Your account is suspended until {until} UTC. Reason: {reason}',
  'Killer: jumped counters leave the game. Most counters home wins; ties go to the most jumps.',
  'Invite at least one friend to start.',
  'Not enough chips for this table.',
  'Not enough chips.',
  'Password reset by email is not available on this server yet.',
  'Too many password reset requests. Please wait a few minutes and try again.',
  'Too many password reset attempts. Please wait a few minutes and try again.',
  'That password reset link is not valid or has expired. Request a new one.',
  'Email verification is not available on this server yet.',
  'That verification link is not valid or has expired. Request a new one.',
  'Too many email verification requests. Please wait a few minutes and try again.',
  'Add an email address first.'
];

test('every language has the same keys and no empty value', () => {
  const base = Object.keys(DICTS.es).sort();
  for (const lang of LANGS) {
    const keys = Object.keys(DICTS[lang]).sort();
    assert.deepEqual(keys, base, `${lang} key list differs from es`);
    for (const key of base) {
      assert.equal(typeof DICTS[lang][key], 'string', `${lang} missing ${key}`);
      assert.ok(DICTS[lang][key].length > 0, `${lang} has an empty value for ${key}`);
    }
  }
});

test('all new server messages exist in every language and are translated', () => {
  for (const lang of LANGS) {
    for (const key of NEW_KEYS) {
      assert.ok(key in DICTS[lang], `${lang} is missing ${key}`);
      if (key !== '{name}: {message}') {
        assert.notEqual(DICTS[lang][key], key, `${lang} left ${key} in English`);
      }
    }
  }
});

test('dynamic server errors use the chosen language and keep player and catalog values', () => {
  assert.equal(
    translate('es', 'Reach level 5 to play at the High Roller.'),
    'Llega al nivel 5 para jugar en Gran Apostador.'
  );
  assert.equal(
    translate('es', 'Reach level 4 to unlock Golden Tycoon.'),
    'Llega al nivel 4 para desbloquear Magnate Dorado.'
  );
  assert.equal(
    translate('fr', 'Not enough chips. This emoji costs 25 chips.'),
    'Pas assez de jetons. Cet émoji coûte 25 jetons.'
  );
  assert.equal(
    translate('pt', 'This email uses Google sign-in. Continue with Google instead.'),
    'Este e-mail usa o login com Google. Continue com Google em vez disso.'
  );
  assert.equal(
    translate('pt', 'This email uses Microsoft sign-in. Continue with Microsoft instead.'),
    'Este e-mail usa o login com Microsoft. Continue com Microsoft em vez disso.'
  );
  assert.equal(
    translate('es', 'Ana is no longer available.'),
    'Ana ya no está disponible.'
  );
  assert.equal(
    translate('es', 'Ana is reconnecting. Wait for them or try again shortly.'),
    'Ana se está reconectando. Espera a que vuelva o inténtalo de nuevo en un momento.'
  );
  assert.equal(
    translate('fr', 'Ana is already in another game.'),
    'Ana est déjà dans une autre partie.'
  );
  assert.equal(
    translate('es', 'Ana: Your account is suspended until 2026-12-27 10:00 UTC. Reason: spam'),
    'Ana: Tu cuenta está suspendida hasta el 2026-12-27 10:00 UTC. Motivo: spam'
  );
  assert.equal(
    translate('hi', 'Rohan: Your account is suspended until 2026-12-27 10:00 UTC.'),
    'Rohan: आपका खाता 2026-12-27 10:00 UTC तक निलंबित है।'
  );
  assert.equal(
    translate('es', 'You timed out 6 times and a bot took over your seat. Your entry stayed in the pot.'),
    'Tu tiempo se agotó 6 veces y un bot ocupó tu asiento. Tu entrada se quedó en el bote.'
  );
  assert.equal(
    translate('fr', 'You were offline too long and a bot took over your seat. Your entry stayed in the pot.'),
    'Vous êtes resté hors ligne trop longtemps et un bot a pris votre place. Votre entrée est restée dans la cagnotte.'
  );
  for (const lang of LANGS) {
    const text = translate(lang, 'Bob is already in another game.');
    assert.ok(text.includes('Bob'), `${lang} dropped the player name`);
    assert.notEqual(text, 'Bob is already in another game.', `${lang} left the message in English`);
  }
});

test('English, static keys and unknown text keep their current behavior', () => {
  assert.equal(translate('en', 'You left the game.'), 'You left the game.');
  assert.equal(translate('en', 'Reach level 5 to play at the High Roller.'), 'Reach level 5 to play at the High Roller.');
  assert.equal(translate('es', 'You left the game.'), 'Saliste de la partida.');
  assert.equal(translate('es', 'Not a real server message.'), 'Not a real server message.');
  assert.equal(translate('es', 'Bob is already in another game.', { name: 'ignored' }), 'Bob is already in another game.');
});
