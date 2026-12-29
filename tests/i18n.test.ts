import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DICTS, LANGUAGES, loadAllLanguages, translate, type Lang } from '../src/i18n';

// Dictionaries load on demand in the app; these checks load them all first.
before(async () => {
  await loadAllLanguages();
});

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
  '{message} Your entry stayed in the prize pool.',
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
    translate('es', 'Reach level 5 to play at the Blue Lotus.'),
    'Llega al nivel 5 para jugar en Loto Azul.'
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
    translate('es', 'You timed out 6 times and a bot took over your seat. Your entry stayed in the prize pool.'),
    'Tu tiempo se agotó 6 veces y un bot ocupó tu asiento. Tu entrada se quedó en la bolsa de premios.'
  );
  assert.equal(
    translate('fr', 'You were offline too long and a bot took over your seat. Your entry stayed in the prize pool.'),
    'Vous êtes resté hors ligne trop longtemps et un bot a pris votre place. Votre entrée est restée dans le prix en jeu.'
  );
  for (const lang of LANGS) {
    const text = translate(lang, 'Bob is already in another game.');
    assert.ok(text.includes('Bob'), `${lang} dropped the player name`);
    assert.notEqual(text, 'Bob is already in another game.', `${lang} left the message in English`);
  }
});

test('English, static keys and unknown text keep their current behavior', () => {
  assert.equal(translate('en', 'You left the game.'), 'You left the game.');
  assert.equal(translate('en', 'Reach level 5 to play at the Blue Lotus.'), 'Reach level 5 to play at the Blue Lotus.');
  assert.equal(translate('es', 'You left the game.'), 'Saliste de la partida.');
  assert.equal(translate('es', 'Not a real server message.'), 'Not a real server message.');
  assert.equal(translate('es', 'Bob is already in another game.', { name: 'ignored' }), 'Bob is already in another game.');
});

/** Table prompts and system chat lines the server builds. */
const TABLE_KEYS = [
  'Three 6s in a row — the turn passes.',
  'A six! Pick a token to move.',
  'Rolled a 6 — no token can move.',
  'No token can move.',
  'Token home! Roll again.',
  'Capture! Roll again.',
  'A six! Roll again.',
  'Turn over — next player up.',
  'Game over.',
  'Sign-in is not available on this server yet.',
  '{name} timed out ({count}/{max}).',
  '{name} timed out ({count}/{max}). Next timeout removes them.',
  '{name} is out of counters.',
  '{name} has no counters left on the board.',
  '{name} finished first! The game plays on for second place.',
  '{name} finished first — play on for second place.',
  '{name} wins with {count} counters home!',
  '{name} takes first place!',
  '{name} left the table with no counters on the board.',
  '{name} left the table with first place.',
  '{name} disconnected. Their seat is held for {seconds}s so they can rejoin.',
  '{name} is back at the table.',
  '{name} was removed after {count} timeouts. A bot takes over.',
  '{name} stayed offline. A bot takes over their seat.',
  '{name} left. A bot takes over.'
];

test('every table prompt and system message is translated in every language', () => {
  for (const lang of LANGS) {
    for (const key of TABLE_KEYS) {
      assert.ok(key in DICTS[lang], `${lang} is missing ${key}`);
      assert.notEqual(DICTS[lang][key], key, `${lang} left ${key} in English`);
    }
  }
});

test('dynamic table messages keep player names and numbers in every language', () => {
  const samples: Array<[string, string[]]> = [
    ['Ana timed out (1/3).', ['Ana', '1', '3']],
    ['Ana timed out (3/3). Next timeout removes them.', ['Ana', '3']],
    ['Ana is out of counters.', ['Ana']],
    ['Ana has no counters left on the board.', ['Ana']],
    ['Ana finished first! The game plays on for second place.', ['Ana']],
    ['Ana finished first — play on for second place.', ['Ana']],
    ['Ana wins with 4 counters home!', ['Ana', '4']],
    ['Ana takes first place!', ['Ana']],
    ['Ana left the table with no counters on the board.', ['Ana']],
    ['Ana left the table with first place.', ['Ana']],
    ['Ana disconnected. Their seat is held for 90s so they can rejoin.', ['Ana', '90']],
    ['Ana is back at the table.', ['Ana']],
    ['Ana was removed after 4 timeouts. A bot takes over.', ['Ana', '4']],
    ['Ana stayed offline. A bot takes over their seat.', ['Ana']],
    ['Ana left. A bot takes over.', ['Ana']]
  ];
  for (const [english, parts] of samples) {
    for (const lang of LANGS) {
      const text = translate(lang, english);
      assert.notEqual(text, english, `${lang} left "${english}" in English`);
      for (const part of parts) {
        assert.ok(text.includes(part), `${lang} dropped ${part} from "${english}": ${text}`);
      }
    }
  }
});

test('every literal t() key in the client exists in every language', () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
    }
  };
  walk(join(process.cwd(), 'src'));
  const keys = new Set<string>();
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    for (const match of source.matchAll(/\bt\(\s*(['"])((?:(?!\1)[^\n])*)\1/g)) {
      if (!match[2]!.includes('${')) keys.add(match[2]!);
    }
  }
  assert.ok(keys.size > 300, `expected many t() keys, found ${keys.size}`);
  for (const key of keys) {
    for (const lang of LANGS) {
      assert.ok(key in DICTS[lang], `${lang} is missing t() key: ${key}`);
    }
  }
});
