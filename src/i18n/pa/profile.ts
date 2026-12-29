import type { Dict } from '../types';

/** Profile screen (Punjabi). */
const dict: Dict = {
  'Each player starts with four tokens in their yard.':
    'ਹਰ ਖਿਡਾਰੀ ਆਪਣੇ ਬੇਸ ਵਿੱਚ ਚਾਰ ਗੋਟੀਆਂ ਨਾਲ ਸ਼ੁਰੂ ਕਰਦਾ ਹੈ।',
  'Roll a 6 to move a token onto your coloured start square.':
    'ਗੋਟੀ ਨੂੰ ਆਪਣੇ ਰੰਗ ਦੇ ਸ਼ੁਰੂਆਤੀ ਖਾਨੇ ’ਤੇ ਲਿਜਾਣ ਲਈ 6 ਸੁੱਟੋ।',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.':
    'ਪਾਸੇ ਦੇ ਨੰਬਰ ਜਿੰਨੇ ਘਰ ਘੜੀ ਦੀ ਦਿਸ਼ਾ ਵਿੱਚ ਅੱਗੇ ਵਧੋ। ਗੋਟੀਆਂ ਇੱਕੋ ਖਾਨੇ ’ਤੇ ਰਹਿ ਸਕਦੀਆਂ ਹਨ; ਕੋਈ ਰੋਕ ਨਹੀਂ ਹੈ।',
  'Land on an opponent on a normal square to send them back to their yard.':
    'ਆਮ ਖਾਨੇ ’ਤੇ ਵਿਰੋਧੀ ਦੀ ਗੋਟੀ ’ਤੇ ਪਹੁੰਚੋ ਤਾਂ ਉਹ ਉਸਦੇ ਬੇਸ ’ਤੇ ਵਾਪਸ ਚਲੀ ਜਾਂਦੀ ਹੈ।',
  'Start squares and star squares are safe. No token can be captured there.':
    'ਸ਼ੁਰੂਆਤੀ ਖਾਨੇ ਅਤੇ ਤਾਰੇ ਵਾਲੇ ਖਾਨੇ ਸੁਰੱਖਿਅਤ ਹਨ। ਉੱਥੇ ਕੋਈ ਗੋਟੀ ਕੈਪਚਰ ਨਹੀਂ ਹੋ ਸਕਦੀ।',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.':
    '6, ਕੈਪਚਰ ਜਾਂ ਗੋਟੀ ਦੇ ਘਰ ਪਹੁੰਚਣ ’ਤੇ ਇੱਕ ਹੋਰ ਪਾਸਾ ਮਿਲਦਾ ਹੈ। ਲਗਾਤਾਰ ਤਿੰਨ 6 ਆਉਣ ’ਤੇ ਵਾਰੀ ਅੱਗੇ ਚਲੀ ਜਾਂਦੀ ਹੈ।',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.':
    'ਤੁਹਾਨੂੰ ਪਾਸਾ ਸੁੱਟਣ ਲਈ 10 ਸਕਿੰਟ ਅਤੇ ਚਾਲ ਚੁਣਨ ਲਈ 10 ਸਕਿੰਟ ਮਿਲਦੇ ਹਨ। ਸਮਾਂ ਖ਼ਤਮ ਹੋਣ ’ਤੇ ਖੇਡ ਤੁਹਾਡੀ ਥਾਂ ਚਾਲ ਚਲਾਉਂਦੀ ਹੈ। {max} ਟਾਈਮਆਊਟ ਤੋਂ ਬਾਅਦ, ਅਗਲੇ ਟਾਈਮਆਊਟ ’ਤੇ ਤੁਸੀਂ ਖੇਡ ਵਿੱਚੋਂ ਬਾਹਰ ਹੋ ਜਾਂਦੇ ਹੋ ਅਤੇ ਬੋਟ ਥਾਂ ਸੰਭਾਲ ਲੈਂਦਾ ਹੈ। ਪਾਸ ਐਂਡ ਪਲੇ ਅਤੇ ਜਿਨ੍ਹਾਂ ਮੇਜ਼ਾਂ ’ਤੇ ਸਿਰਫ਼ ਇੱਕ ਇਨਸਾਨ ਤੇ ਬੌਟ ਹੋਣ, ਉੱਥੇ ਕੋਈ ਵਾਰੀ ਟਾਈਮਰ ਨਹੀਂ ਹੁੰਦਾ।',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':'ਜੇ ਤੁਸੀਂ ਡਿਸਕਨੈਕਟ ਹੁੰਦੇ ਹੋ, ਆਟੋ-ਪਲੇ ਤੁਹਾਡੀਆਂ ਵਾਰੀਆਂ ਚਲਾਉਂਦਾ ਹੈ ਅਤੇ ਤੁਹਾਡੀ ਸੀਟ ਲਗਭਗ 90 ਸਕਿੰਟ ਲਈ ਰਾਖਵੀਂ ਰਹਿੰਦੀ ਹੈ ਤਾਂ ਜੋ ਤੁਸੀਂ ਵਾਪਸ ਆ ਸਕੋ। ਜੇ ਤੁਸੀਂ ਸਮੇਂ ’ਤੇ ਵਾਪਸ ਨਹੀਂ ਆਉਂਦੇ, ਬੋਟ ਤੁਹਾਡੀ ਸੀਟ ਸੰਭਾਲ ਲੈਂਦਾ ਹੈ ਅਤੇ ਤੁਹਾਡੀ ਐਂਟਰੀ ਇਨਾਮ ਰਾਸ਼ੀ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ।',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':'ਚਾਰੋਂ ਗੋਟੀਆਂ ਪਹਿਲਾਂ ਘਰ ਪਹੁੰਚਾਉਣ ਵਾਲਾ ਖਿਡਾਰੀ ਪਹਿਲਾ ਸਥਾਨ ਅਤੇ ਇਨਾਮ ਲੈਂਦਾ ਹੈ। ਖੇਡ ਉਦੋਂ ਤੱਕ ਚੱਲਦੀ ਹੈ ਜਦੋਂ ਤੱਕ ਦੂਜਾ ਖਿਡਾਰੀ ਵੀ ਪੂਰਾ ਨਹੀਂ ਕਰ ਲੈਂਦਾ; ਦੂਜੇ ਸਥਾਨ ਵਾਲੇ ਨੂੰ ਐਂਟਰੀ ਫੀ ਵਾਪਸ ਮਿਲਦੀ ਹੈ।',

  '{name} removed from friends.': '{name} ਨੂੰ ਦੋਸਤਾਂ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤਾ ਗਿਆ।',
  'Could not remove friend.': 'ਦੋਸਤ ਨੂੰ ਹਟਾਇਆ ਨਹੀਂ ਜਾ ਸਕਿਆ।',
  '{name} is now your friend.': '{name} ਹੁਣ ਤੁਹਾਡਾ ਦੋਸਤ ਹੈ।',
  'Request from {name} declined.': '{name} ਦੀ ਬੇਨਤੀ ਅਸਵੀਕਾਰ ਕਰ ਦਿੱਤੀ ਗਈ।',
  'Could not answer the friend request.': 'ਦੋਸਤੀ ਦੀ ਬੇਨਤੀ ਦਾ ਜਵਾਬ ਨਹੀਂ ਦਿੱਤਾ ਜਾ ਸਕਿਆ।',
  'Request to {name} cancelled.': '{name} ਨੂੰ ਭੇਜੀ ਬੇਨਤੀ ਰੱਦ ਕਰ ਦਿੱਤੀ ਗਈ।',
  'Could not cancel the request.': 'ਬੇਨਤੀ ਰੱਦ ਨਹੀਂ ਕੀਤੀ ਜਾ ਸਕੀ।',
  'Could not unblock player.': 'ਖਿਡਾਰੀ ਅਨਬਲਾਕ ਨਹੀਂ ਹੋ ਸਕਿਆ।',
  '{name} unblocked.': '{name} ਅਨਬਲਾਕ ਹੋ ਗਿਆ।',
  'Could not create a recovery code.': 'ਰਿਕਵਰੀ ਕੋਡ ਨਹੀਂ ਬਣਾਇਆ ਜਾ ਸਕਿਆ।',
  'Recovery code copied.': 'ਰਿਕਵਰੀ ਕੋਡ ਕਾਪੀ ਹੋ ਗਿਆ।',
  'Select the code and copy it by hand.': 'ਕੋਡ ਚੁਣੋ ਅਤੇ ਹੱਥੋਂ ਕਾਪੀ ਕਰੋ।',
  'Enter your recovery code.': 'ਆਪਣਾ ਰਿਕਵਰੀ ਕੋਡ ਲਿਖੋ।',
  'Could not restore that account.': 'ਉਹ ਖਾਤਾ ਰੀਸਟੋਰ ਨਹੀਂ ਹੋ ਸਕਿਆ।',
  'Your data file was downloaded.': 'ਤੁਹਾਡੀ ਡਾਟਾ ਫਾਈਲ ਡਾਊਨਲੋਡ ਹੋ ਗਈ।',
  'Could not export your data.': 'ਤੁਹਾਡਾ ਡਾਟਾ ਐਕਸਪੋਰਟ ਨਹੀਂ ਹੋ ਸਕਿਆ।',
  'Enter your email address.': 'ਆਪਣਾ ਈਮੇਲ ਪਤਾ ਲਿਖੋ।',
  'Use at least 8 characters for your password.': 'ਆਪਣੇ ਪਾਸਵਰਡ ਲਈ ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰ ਵਰਤੋ।',
  'Account created. Your progress is saved.': 'ਖਾਤਾ ਬਣ ਗਿਆ। ਤੁਹਾਡੀ ਤਰੱਕੀ ਸੁਰੱਖਿਅਤ ਹੈ।',
  'Signed in.': 'ਸਾਈਨ ਇਨ ਹੋ ਗਏ।',
  'Could not continue.': 'ਜਾਰੀ ਨਹੀਂ ਰੱਖਿਆ ਜਾ ਸਕਿਆ।',
  'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.':
    'ਇਸ ਸਰਵਰ ’ਤੇ Google ਸਾਈਨ-ਇਨ ਅਜੇ ਸੈੱਟ ਨਹੀਂ ਹੋਇਆ। GOOGLE_CLIENT_ID ਅਤੇ GOOGLE_CLIENT_SECRET ਜੋੜੋ।',
  'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.':
    'ਇਸ ਸਰਵਰ ’ਤੇ Microsoft ਸਾਈਨ-ਇਨ ਅਜੇ ਸੈੱਟ ਨਹੀਂ ਹੋਇਆ। MICROSOFT_CLIENT_ID ਅਤੇ MICROSOFT_CLIENT_SECRET ਜੋੜੋ।',
  'Could not start {provider} sign-in.': '{provider} ਸਾਈਨ-ਇਨ ਸ਼ੁਰੂ ਨਹੀਂ ਹੋ ਸਕਿਆ।',
  'Signed out. You are now playing as a guest.': 'ਸਾਈਨ ਆਊਟ ਹੋ ਗਏ। ਹੁਣ ਤੁਸੀਂ ਮਹਿਮਾਨ ਵਜੋਂ ਖੇਡ ਰਹੇ ਹੋ।',
  'Could not sign out.': 'ਸਾਈਨ ਆਊਟ ਨਹੀਂ ਹੋ ਸਕਿਆ।',
  'Could not delete your account.': 'ਤੁਹਾਡਾ ਖਾਤਾ ਡਿਲੀਟ ਨਹੀਂ ਹੋ ਸਕਿਆ।',
  'Display name updated.': 'ਡਿਸਪਲੇ ਨਾਮ ਅੱਪਡੇਟ ਹੋ ਗਿਆ।',
  'Could not update your name.': 'ਤੁਹਾਡਾ ਨਾਮ ਅੱਪਡੇਟ ਨਹੀਂ ਹੋ ਸਕਿਆ।',

  'Account suspended': 'ਖਾਤਾ ਮੁਅੱਤਲ',
  'You cannot join tables or use chat until': 'ਤੁਸੀਂ ਇਸ ਸਮੇਂ ਤੱਕ ਨਾ ਟੇਬਲ ’ਤੇ ਜਾ ਸਕਦੇ ਹੋ ਨਾ ਚੈਟ ਵਰਤ ਸਕਦੇ ਹੋ:',
  'Reason: {reason}.': 'ਕਾਰਨ: {reason}।',
  'MEMBER SINCE {date}': '{date} ਤੋਂ ਮੈਂਬਰ',
  'Change name': 'ਨਾਮ ਬਦਲੋ',
  'PLAYER LEVEL': 'ਖਿਡਾਰੀ ਲੈਵਲ',
  'Top level reached': 'ਸਭ ਤੋਂ ਉੱਚਾ ਲੈਵਲ ਪ੍ਰਾਪਤ',
  '{xp} XP to reach level {level}': 'ਲੈਵਲ {level} ਤੱਕ ਪਹੁੰਚਣ ਲਈ {xp} XP',
  'Next unlock: {name}': 'ਅਗਲਾ ਅਨਲੌਕ: {name}',
  'Keep rolling to climb the ranks.': 'ਰੈਂਕ ਵਧਾਉਣ ਲਈ ਪਾਸਾ ਸੁੱਟਦੇ ਰਹੋ।',
  'Reach level {level} to earn +{amount} chips.': '+{amount} ਚਿਪਸ ਕਮਾਉਣ ਲਈ ਲੈਵਲ {level} ’ਤੇ ਪਹੁੰਚੋ।',
  'YOUR ACCOUNT': 'ਤੁਹਾਡਾ ਖਾਤਾ',
  'Signed in': 'ਸਾਈਨ ਇਨ',
  'Playing as a guest': 'ਮਹਿਮਾਨ ਵਜੋਂ ਖੇਡ ਰਹੇ ਹੋ',
  'Google linked': 'Google ਲਿੰਕਡ',
  'Microsoft linked': 'Microsoft ਲਿੰਕਡ',
  'Email + password': 'ਈਮੇਲ + ਪਾਸਵਰਡ',
  'Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.':
    'ਕਿਸੇ ਵੀ ਡਿਵਾਈਸ ’ਤੇ ਆਪਣੇ ਚਿਪਸ, ਲੈਵਲ ਅਤੇ ਦੋਸਤ ਰੱਖਣ ਲਈ ਕੋਈ ਵੀ ਈਮੇਲ ਪਤਾ ਜੋੜੋ। Gmail, Outlook, Yahoo, iCloud ਅਤੇ ਹੋਰ ਪ੍ਰਦਾਤਾ ਸਾਰੇ ਕੰਮ ਕਰਦੇ ਹਨ। ਤੁਹਾਡੀ ਮਹਿਮਾਨ ਤਰੱਕੀ ਤੁਹਾਡੇ ਨਾਲ ਰਹਿੰਦੀ ਹੈ।',
  'Signing out…': 'ਸਾਈਨ ਆਊਟ ਹੋ ਰਿਹਾ ਹੈ…',
  'Sign out': 'ਸਾਈਨ ਆਊਟ',
  'Create account or sign in': 'ਖਾਤਾ ਬਣਾਓ ਜਾਂ ਸਾਈਨ ਇਨ ਕਰੋ',
  'Your stats': 'ਤੁਹਾਡੇ ਅੰਕੜੇ',
  'Games played': 'ਖੇਡੀਆਂ ਖੇਡਾਂ',
  Wins: 'ਜਿੱਤਾਂ',
  'Win rate': 'ਜਿੱਤ ਦਰ',
  'Chips won': 'ਜਿੱਤੇ ਚਿਪਸ',
  'Best win streak': 'ਸਭ ਤੋਂ ਲੰਬੀ ਜਿੱਤ ਲੜੀ',
  'Tokens captured': 'ਕੈਪਚਰ ਕੀਤੀਆਂ ਗੋਟੀਆਂ',
  'YOUR CIRCLE': 'ਤੁਹਾਡਾ ਘੇਰਾ',
  Friends: 'ਦੋਸਤ',
  '{count} added': '{count} ਜੋੜੇ',
  'None yet': 'ਅਜੇ ਕੋਈ ਨਹੀਂ',
  'Friend requests': 'ਦੋਸਤੀ ਦੀਆਂ ਬੇਨਤੀਆਂ',
  'Friend requests · {count} waiting': 'ਦੋਸਤੀ ਦੀਆਂ ਬੇਨਤੀਆਂ · {count} ਬਾਕੀ',
  'Level {level} · wants to be your friend': 'ਲੈਵਲ {level} · ਤੁਹਾਡਾ ਦੋਸਤ ਬਣਨਾ ਚਾਹੁੰਦਾ ਹੈ',
  'Accept friend request from {name}': '{name} ਦੀ ਦੋਸਤੀ ਦੀ ਬੇਨਤੀ ਸਵੀਕਾਰ ਕਰੋ',
  Accept: 'ਸਵੀਕਾਰ',
  'Decline friend request from {name}': '{name} ਦੀ ਦੋਸਤੀ ਦੀ ਬੇਨਤੀ ਅਸਵੀਕਾਰ ਕਰੋ',
  Decline: 'ਅਸਵੀਕਾਰ',
  'Remove {name} from friends': '{name} ਨੂੰ ਦੋਸਤਾਂ ਵਿੱਚੋਂ ਹਟਾਓ',
  'Removing…': 'ਹਟਾਇਆ ਜਾ ਰਿਹਾ ਹੈ…',
  Remove: 'ਹਟਾਓ',
  'No friends yet. Tap a player’s picture at a table, then choose':
    'ਅਜੇ ਕੋਈ ਦੋਸਤ ਨਹੀਂ। ਟੇਬਲ ’ਤੇ ਕਿਸੇ ਖਿਡਾਰੀ ਦੀ ਤਸਵੀਰ ’ਤੇ ਟੈਪ ਕਰੋ, ਫਿਰ ਚੁਣੋ',
  'Add friend': 'ਦੋਸਤ ਜੋੜੋ',
  'They get a request to accept or decline here.':
    'ਉਹਨਾਂ ਨੂੰ ਇੱਥੇ ਸਵੀਕਾਰ ਜਾਂ ਅਸਵੀਕਾਰ ਕਰਨ ਲਈ ਬੇਨਤੀ ਮਿਲਦੀ ਹੈ।',
  'Sent friend requests': 'ਭੇਜੀਆਂ ਬੇਨਤੀਆਂ',
  'Waiting for an answer': 'ਜਵਾਬ ਦਾ ਇੰਤਜ਼ਾਰ',
  'Request sent': 'ਬੇਨਤੀ ਭੇਜੀ ਗਈ',
  'Cancel friend request to {name}': '{name} ਨੂੰ ਭੇਜੀ ਬੇਨਤੀ ਰੱਦ ਕਰੋ',
  'Cancelling…': 'ਰੱਦ ਕੀਤੀ ਜਾ ਰਹੀ ਹੈ…',
  MODERATION: 'ਮਾਡਰੇਸ਼ਨ',
  'Blocked players': 'ਬਲਾਕ ਕੀਤੇ ਖਿਡਾਰੀ',
  '{count} blocked': '{count} ਬਲਾਕ',
  'Chat hidden at your tables': 'ਤੁਹਾਡੇ ਟੇਬਲਾਂ ’ਤੇ ਚੈਟ ਲੁਕੀ ਹੋਈ',
  'Unblock {name}': '{name} ਨੂੰ ਅਨਬਲਾਕ ਕਰੋ',
  'Unblocking…': 'ਅਨਬਲਾਕ ਹੋ ਰਿਹਾ ਹੈ…',
  Unblock: 'ਅਨਬਲਾਕ',
  'YOUR LOOK': 'ਤੁਹਾਡਾ ਲੁਕ',
  'At the table': 'ਟੇਬਲ ’ਤੇ',
  Boutique: 'ਬੁਟੀਕ',
  Board: 'ਬੋਰਡ',
  Dice: 'ਪਾਸਾ',
  Avatar: 'ਅਵਤਾਰ',
  'Sound effects': 'ਆਵਾਜ਼ ਦੇ ਪ੍ਰਭਾਵ',
  'Dice, captures and wins.': 'ਪਾਸੇ, ਕੈਪਚਰ ਅਤੇ ਜਿੱਤਾਂ।',
  'Back up account': 'ਖਾਤਾ ਬੈਕਅੱਪ ਕਰੋ',
  'Recovery code is set. Create a new one to replace it.':
    'ਰਿਕਵਰੀ ਕੋਡ ਸੈੱਟ ਹੈ। ਇਸਨੂੰ ਬਦਲਣ ਲਈ ਨਵਾਂ ਬਣਾਓ।',
  'Create a recovery code to open this profile on another device.':
    'ਇਹ ਪ੍ਰੋਫ਼ਾਈਲ ਕਿਸੇ ਹੋਰ ਡਿਵਾਈਸ ’ਤੇ ਖੋਲ੍ਹਣ ਲਈ ਰਿਕਵਰੀ ਕੋਡ ਬਣਾਓ।',
  'Restore account': 'ਖਾਤਾ ਰੀਸਟੋਰ ਕਰੋ',
  'Have a recovery code? Move that account to this device.':
    'ਰਿਕਵਰੀ ਕੋਡ ਹੈ? ਉਹ ਖਾਤਾ ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਲਿਆਓ।',
  'Download my data': 'ਮੇਰਾ ਡਾਟਾ ਡਾਊਨਲੋਡ ਕਰੋ',
  'Preparing your file…': 'ਤੁਹਾਡੀ ਫਾਈਲ ਤਿਆਰ ਹੋ ਰਹੀ ਹੈ…',
  'Get a JSON copy of your profile and game history.':
    'ਆਪਣੀ ਪ੍ਰੋਫ਼ਾਈਲ ਅਤੇ ਖੇਡ ਇਤਿਹਾਸ ਦੀ JSON ਕਾਪੀ ਲਵੋ।',
  'Dice fairness': 'ਪਾਸੇ ਦੀ ਨਿਰਪੱਖਤਾ',
  'Reveal seeds and verify every roll from your past games.':
    'ਸੀਡ ਦਿਖਾਓ ਅਤੇ ਆਪਣੀਆਂ ਪਿਛਲੀਆਂ ਖੇਡਾਂ ਦਾ ਹਰ ਪਾਸਾ ਜਾਂਚੋ।',
  'Privacy Policy': 'ਪ੍ਰਾਈਵੇਸੀ ਨੀਤੀ',
  'What we store, why we store it, and how to delete it.':
    'ਅਸੀਂ ਕੀ ਸਟੋਰ ਕਰਦੇ ਹਾਂ, ਕਿਉਂ ਕਰਦੇ ਹਾਂ, ਅਤੇ ਇਸਨੂੰ ਕਿਵੇਂ ਡਿਲੀਟ ਕਰਨਾ ਹੈ।',
  'Terms of Use': 'ਵਰਤੋਂ ਦੀਆਂ ਸ਼ਰਤਾਂ',
  'Free-play rules, fair play and purchase terms.':
    'ਮੁਫ਼ਤ ਖੇਡ ਦੇ ਨਿਯਮ, ਨਿਰਪੱਖ ਖੇਡ ਅਤੇ ਖਰੀਦ ਦੀਆਂ ਸ਼ਰਤਾਂ।',
  'Play chips only': 'ਸਿਰਫ਼ ਖੇਡ ਚਿਪਸ',
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'ਚਿਪਸ ਦੀ ਕੋਈ ਨਕਦ ਕੀਮਤ ਨਹੀਂ ਹੈ ਅਤੇ ਇਹਨਾਂ ਨੂੰ ਕੈਸ਼ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ। ਬੋਨਸ ਬ੍ਰੇਕ ਖੇਡ ਨੂੰ ਕਦੇ ਨਹੀਂ ਰੋਕਦੇ।',
  'Delete account': 'ਖਾਤਾ ਡਿਲੀਟ ਕਰੋ',
  'Erase your profile, stats, friends, sign-in details and purchase history.':
    'ਆਪਣੀ ਪ੍ਰੋਫ਼ਾਈਲ, ਅੰਕੜੇ, ਦੋਸਤ, ਸਾਈਨ-ਇਨ ਵੇਰਵੇ ਅਤੇ ਖਰੀਦ ਇਤਿਹਾਸ ਮਿਟਾਓ।',
  'HOUSE RULES': 'ਘਰ ਦੇ ਨਿਯਮ',
  'How to play': 'ਕਿਵੇਂ ਖੇਡਣਾ ਹੈ',
  'PRIVACY POLICY': 'ਪ੍ਰਾਈਵੇਸੀ ਨੀਤੀ',
  'TERMS OF USE': 'ਵਰਤੋਂ ਦੀਆਂ ਸ਼ਰਤਾਂ',

  'Free-play rules and fair play.': 'ਮੁਫ਼ਤ ਖੇਡ ਦੇ ਨਿਯਮ ਅਤੇ ਨਿਰਪੱਖ ਖੇਡ।',
  'Erase your profile, stats, friends and sign-in details.':
    'ਆਪਣੀ ਪ੍ਰੋਫ਼ਾਈਲ, ਅੰਕੜੇ, ਦੋਸਤ ਅਤੇ ਸਾਈਨ-ਇਨ ਵੇਰਵੇ ਮਿਟਾਓ।',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.':
    'Ludo Lotus ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਸਟੋਰ ਕੀਤਾ ਮਹਿਮਾਨ ਖਾਤਾ ਵਰਤਦਾ ਹੈ, ਜਾਂ ਤੁਹਾਡੀ ਚੁਣੀ ਹੋਈ ਈਮੇਲ ਵਾਲਾ ਖਾਤਾ। ਅਸੀਂ ਇੱਕ ਰੈਂਡਮ ਖਾਤਾ ID, ਤੁਹਾਡਾ ਡਿਸਪਲੇ ਨਾਮ, ਖੇਡ ਅੰਕੜੇ, ਦੋਸਤ, ਬਲਾਕ ਕੀਤੇ ਖਿਡਾਰੀ, ਚਿਪਸ, ਕੌਸਮੈਟਿਕਸ, ਰੋਜ਼ਾਨਾ ਇਨਾਮ ਸਥਿਤੀ ਅਤੇ ਪਾਸੇ ਦੀ ਨਿਰਪੱਖਤਾ ਇਤਿਹਾਸ ਰੱਖਦੇ ਹਾਂ।',
  'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus ਮੁਫ਼ਤ, ਸਿਰਫ਼ ਖੇਡ ਚਿਪਸ ਵਾਲੀ ਖੇਡ ਹੈ। ਚਿਪਸ ਅਤੇ ਕੌਸਮੈਟਿਕਸ ਦੀ ਕੋਈ ਨਕਦ ਕੀਮਤ ਨਹੀਂ ਹੈ ਅਤੇ ਇਹਨਾਂ ਨੂੰ ਪੈਸੇ ਨਾਲ ਨਹੀਂ ਬਦਲਿਆ ਜਾ ਸਕਦਾ। ਤੁਸੀਂ ਮਹਿਮਾਨ ਵਜੋਂ ਖੇਡ ਸਕਦੇ ਹੋ ਜਾਂ ਆਪਣੀ ਤਰੱਕੀ ਰੱਖਣ ਲਈ ਈਮੇਲ, Google ਸਾਈਨ-ਇਨ ਜਾਂ Microsoft ਸਾਈਨ-ਇਨ ਜੋੜ ਸਕਦੇ ਹੋ।',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.':
    'ਇਹ ਤੁਹਾਡੀ ਪ੍ਰੋਫ਼ਾਈਲ, ਅੰਕੜੇ, ਚਿਪਸ, ਕੌਸਮੈਟਿਕਸ, ਦੋਸਤ, ਬਲਾਕ ਸੂਚੀ ਅਤੇ ਸਾਈਨ-ਇਨ ਵੇਰਵੇ ਮਿਟਾ ਦਿੰਦਾ ਹੈ। ਇਸਨੂੰ ਵਾਪਸ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ। ਤੁਸੀਂ ਜਿਸ ਖੇਡ ਵਿੱਚ ਹੋ, ਉੱਥੇ ਤੁਹਾਡੀ ਸੀਟ ਬੋਟ ਨੂੰ ਮਿਲ ਜਾਵੇਗੀ।',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.':
    'Ludo Lotus ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਸਟੋਰ ਕੀਤਾ ਮਹਿਮਾਨ ਖਾਤਾ ਵਰਤਦਾ ਹੈ, ਜਾਂ ਤੁਹਾਡੀ ਚੁਣੀ ਹੋਈ ਈਮੇਲ ਵਾਲਾ ਖਾਤਾ। ਅਸੀਂ ਇੱਕ ਰੈਂਡਮ ਖਾਤਾ ID, ਤੁਹਾਡਾ ਡਿਸਪਲੇ ਨਾਮ, ਖੇਡ ਅੰਕੜੇ, ਦੋਸਤ, ਬਲਾਕ ਕੀਤੇ ਖਿਡਾਰੀ, ਚਿਪਸ, ਕੌਸਮੈਟਿਕਸ, ਰੋਜ਼ਾਨਾ ਇਨਾਮ ਸਥਿਤੀ, ਪਾਸੇ ਦੀ ਨਿਰਪੱਖਤਾ ਇਤਿਹਾਸ ਅਤੇ ਖਰੀਦ ਰਿਕਾਰਡ ਰੱਖਦੇ ਹਾਂ।',
  'If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.':
    'ਜੇ ਤੁਸੀਂ ਈਮੇਲ ਜੋੜਦੇ ਹੋ ਜਾਂ Google ਜਾਂ Microsoft ਸਾਈਨ-ਇਨ ਵਰਤਦੇ ਹੋ, ਅਸੀਂ ਤੁਹਾਡਾ ਈਮੇਲ ਪਤਾ ਅਤੇ ਤੁਹਾਡੇ ਪਾਸਵਰਡ ਦਾ ਇੱਕ-ਤਰਫ਼ਾ ਹੈਸ਼ ਜਾਂ ਤੁਹਾਡੀ Google ਜਾਂ Microsoft ਖਾਤਾ ID ਵੀ ਰੱਖਦੇ ਹਾਂ। ਖੇਡ ਖੁੱਲ੍ਹੀ ਹੋਣ ਦੌਰਾਨ ਟੇਬਲ ਚੈਟ ਅਤੇ ਸੁਰੱਖਿਆ ਲਈ ਮਾਡਰੇਸ਼ਨ ਰਿਪੋਰਟਾਂ ਵੀ ਰੱਖਦੇ ਹਾਂ। ਅਸੀਂ ਤੁਹਾਡਾ ਅਸਲੀ ਨਾਮ, ਫ਼ੋਨ ਨੰਬਰ ਜਾਂ ਕਾਰਡ ਵੇਰਵੇ ਇਕੱਠੇ ਨਹੀਂ ਕਰਦੇ।',
  'Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.':
    'ਡਾਟਾ ਸਿਰਫ਼ ਖੇਡ ਚਲਾਉਣ, ਖੇਡ ਨੂੰ ਨਿਰਪੱਖ ਰੱਖਣ ਅਤੇ ਦੁਰਵਿਵਹਾਰ ਸੰਭਾਲਣ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ। ਅਸੀਂ ਨਿੱਜੀ ਡਾਟਾ ਨਹੀਂ ਵੇਚਦੇ। ਤੁਸੀਂ ਕਿਸੇ ਵੀ ਸਮੇਂ ਆਪਣੀ ਦੋਸਤ ਸੂਚੀ ਵਿੱਚੋਂ ਲੋਕ ਹਟਾ ਸਕਦੇ ਹੋ, ਅਤੇ ਇਸ ਸਕ੍ਰੀਨ ਤੋਂ ਆਪਣਾ ਪੂਰਾ ਖਾਤਾ ਡਿਲੀਟ ਕਰ ਸਕਦੇ ਹੋ।',
  'Questions about your data can be sent to': 'ਆਪਣੇ ਡਾਟੇ ਬਾਰੇ ਸਵਾਲ ਇੱਥੇ ਭੇਜੇ ਜਾ ਸਕਦੇ ਹਨ:',
  'the support contact listed in the app': 'ਐਪ ਵਿੱਚ ਦਿੱਤਾ ਸਪੋਰਟ ਸੰਪਰਕ',
  'This is a play-chips-only game.':
    'ਇਹ ਸਿਰਫ਼ ਖੇਡ ਚਿਪਸ ਵਾਲੀ ਖੇਡ ਹੈ।',
  'Open the full Privacy Policy': 'ਪੂਰੀ ਪ੍ਰਾਈਵੇਸੀ ਨੀਤੀ ਖੋਲ੍ਹੋ',
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':'Ludo Lotus ਮੁਫ਼ਤ, ਸਿਰਫ਼ ਖੇਡ ਚਿਪਸ ਵਾਲੀ ਖੇਡ ਹੈ। ਚਿਪਸ, ਕੌਸਮੈਟਿਕਸ ਅਤੇ ਕਮਲ ਬਾਗ਼ ਆਈਟਮਾਂ ਦੀ ਕੋਈ ਨਕਦ ਕੀਮਤ ਨਹੀਂ ਹੈ ਅਤੇ ਇਹਨਾਂ ਨੂੰ ਪੈਸੇ ਨਾਲ ਨਹੀਂ ਬਦਲਿਆ ਜਾ ਸਕਦਾ। ਤੁਸੀਂ ਮਹਿਮਾਨ ਵਜੋਂ ਖੇਡ ਸਕਦੇ ਹੋ ਜਾਂ ਆਪਣੀ ਤਰੱਕੀ ਰੱਖਣ ਲਈ ਈਮੇਲ, Google ਸਾਈਨ-ਇਨ ਜਾਂ Microsoft ਸਾਈਨ-ਇਨ ਜੋੜ ਸਕਦੇ ਹੋ।',
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':'ਨਿਰਪੱਖ ਖੇਡੋ। ਬੋਟ, ਸਕ੍ਰਿਪਟ, ਟੇਬਲਾਂ ਦਾ ਫ਼ਾਇਦਾ ਲੈਣ ਲਈ ਕਈ ਖਾਤੇ ਜਾਂ ਅਸ਼ਲੀਲ ਚੈਟ ਨਾ ਵਰਤੋ। ਅਸੀਂ ਨਿਯਮ ਤੋੜਨ ਵਾਲੇ ਖਿਡਾਰੀਆਂ ਨੂੰ ਹਟਾ ਸਕਦੇ ਹਾਂ। ਟਾਈਮਆਊਟ ਅਤੇ ਡਿਸਕਨੈਕਸ਼ਨ ਖੇਡ ਦੇ ਨਿਯਮਾਂ ਅਧੀਨ ਹਨ: ਵਾਰ-ਵਾਰ ਟਾਈਮਆਊਟ ਤੋਂ ਬਾਅਦ, ਜਾਂ ਦੁਬਾਰਾ ਕਨੈਕਟ ਹੋਣ ਦਾ ਸਮਾਂ ਖ਼ਤਮ ਹੋਣ ’ਤੇ, ਬੋਟ ਸੀਟ ਪੂਰੀ ਕਰਦਾ ਹੈ ਅਤੇ ਐਂਟਰੀ ਇਨਾਮ ਰਾਸ਼ੀ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ।',
  'Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.':
    'ਪਾਸੇ ਸਰਵਰ ਦੇ ਪਹਿਲਾਂ ਤੋਂ ਤੈਅ ਸੀਡ ਅਤੇ ਜਨਤਕ ਕਲਾਇੰਟ ਸੀਡ ਨਾਲ ਸੁੱਟੇ ਜਾਂਦੇ ਹਨ। ਤੁਸੀਂ ਹਰ ਪਿਛਲਾ ਪਾਸਾ ਪਾਸੇ ਦੀ ਨਿਰਪੱਖਤਾ ਵਿੱਚ ਜਾਂਚ ਸਕਦੇ ਹੋ। ਖੇਡ ਜਿਵੇਂ ਹੈ ਉਵੇਂ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ, ਬਿਨਾਂ ਕਿਸੇ ਰੁਕਾਵਟ ਰਹਿਤ ਸੇਵਾ ਜਾਂ ਕਿਸੇ ਖਾਸ ਨਤੀਜੇ ਦੀ ਗਾਰੰਟੀ ਦੇ।',
  'Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.':
    'ਭੁਗਤਾਨ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਚਿਪ ਪੈਕ ਦੀਆਂ ਕੀਮਤਾਂ ਅਤੇ ਭੁਗਤਾਨ ਦਾ ਤਰੀਕਾ ਦਿਖਾਇਆ ਜਾਂਦਾ ਹੈ। ਚਿਪਸ ਅਤੇ ਕੌਸਮੈਟਿਕਸ ਦੀਆਂ ਖਰੀਦਾਂ ਅੰਤਿਮ ਹਨ, ਸਿਵਾਏ ਉੱਥੇ ਜਿੱਥੇ ਕਾਨੂੰਨ ਰਿਫੰਡ ਦੀ ਮੰਗ ਕਰਦਾ ਹੈ। ਕੌਸਮੈਟਿਕਸ ਦੀ ਕੋਈ ਨਕਦ ਕੀਮਤ ਨਹੀਂ ਹੈ।',
  'We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to':
    'ਅਸੀਂ ਇਹਨਾਂ ਨਿਯਮਾਂ ਨੂੰ ਤੋੜਨ ਵਾਲੇ ਖਾਤਿਆਂ ਨੂੰ ਮੁਅੱਤਲ ਕਰ ਸਕਦੇ ਹਾਂ। ਮੁਅੱਤਲ ਖਿਡਾਰੀ ਨਾ ਟੇਬਲ ’ਤੇ ਜਾ ਸਕਦਾ ਹੈ ਨਾ ਚੈਟ ਵਰਤ ਸਕਦਾ ਹੈ। ਸਵਾਲ ਇੱਥੇ ਭੇਜੇ ਜਾ ਸਕਦੇ ਹਨ:',
  'Open the full Terms of Use': 'ਪੂਰੀਆਂ ਵਰਤੋਂ ਸ਼ਰਤਾਂ ਖੋਲ੍ਹੋ',

  'DELETE ACCOUNT': 'ਖਾਤਾ ਡਿਲੀਟ ਕਰੋ',
  'Delete this account?': 'ਇਹ ਖਾਤਾ ਡਿਲੀਟ ਕਰਨਾ ਹੈ?',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.':
    'ਇਹ ਤੁਹਾਡੀ ਪ੍ਰੋਫ਼ਾਈਲ, ਅੰਕੜੇ, ਚਿਪਸ, ਕੌਸਮੈਟਿਕਸ, ਦੋਸਤ, ਬਲਾਕ ਸੂਚੀ, ਸਾਈਨ-ਇਨ ਵੇਰਵੇ ਅਤੇ ਖਰੀਦ ਇਤਿਹਾਸ ਮਿਟਾ ਦਿੰਦਾ ਹੈ। ਇਸਨੂੰ ਵਾਪਸ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ। ਤੁਸੀਂ ਜਿਸ ਖੇਡ ਜਾਂ ਰੂਮ ਵਿੱਚ ਹੋ, ਉੱਥੇ ਤੁਹਾਡੀ ਸੀਟ ਬੋਟ ਨੂੰ ਮਿਲ ਜਾਵੇਗੀ।',
  'Keep account': 'ਖਾਤਾ ਰੱਖੋ',
  'Deleting…': 'ਡਿਲੀਟ ਹੋ ਰਿਹਾ ਹੈ…',
  'Delete for good': 'ਹਮੇਸ਼ਾ ਲਈ ਡਿਲੀਟ ਕਰੋ',
  'ACCOUNT RECOVERY': 'ਖਾਤਾ ਰਿਕਵਰੀ',
  'Back up this account': 'ਇਸ ਖਾਤੇ ਦਾ ਬੈਕਅੱਪ ਲਵੋ',
  'A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.':
    'ਰਿਕਵਰੀ ਕੋਡ ਤੁਹਾਨੂੰ ਇਹ ਪ੍ਰੋਫ਼ਾਈਲ ਕਿਸੇ ਹੋਰ ਡਿਵਾਈਸ ’ਤੇ ਖੋਲ੍ਹਣ ਦਿੰਦਾ ਹੈ। ਇਸਨੂੰ ਗੁਪਤ ਰੱਖੋ: ਕੋਡ ਵਾਲਾ ਕੋਈ ਵੀ ਵਿਅਕਤੀ ਇਹ ਖਾਤਾ ਲੈ ਸਕਦਾ ਹੈ। ਨਵਾਂ ਕੋਡ ਬਣਾਉਣ ਨਾਲ ਪੁਰਾਣਾ ਬਦਲ ਜਾਂਦਾ ਹੈ।',
  'Write this code down now. It is not shown again. Restoring the account signs out the old device.':
    'ਇਹ ਕੋਡ ਹੁਣੇ ਲਿਖ ਲਵੋ। ਇਹ ਦੁਬਾਰਾ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਵੇਗਾ। ਖਾਤਾ ਰੀਸਟੋਰ ਕਰਨ ਨਾਲ ਪੁਰਾਣੇ ਡਿਵਾਈਸ ’ਤੇ ਸਾਈਨ ਆਊਟ ਹੋ ਜਾਂਦਾ ਹੈ।',
  'Copy code': 'ਕੋਡ ਕਾਪੀ ਕਰੋ',
  'Creating…': 'ਬਣਾਇਆ ਜਾ ਰਿਹਾ ਹੈ…',
  'Replace code': 'ਕੋਡ ਬਦਲੋ',
  'Create code': 'ਕੋਡ ਬਣਾਓ',
  'RESTORE ACCOUNT': 'ਖਾਤਾ ਰੀਸਟੋਰ ਕਰੋ',
  'Move an account to this device': 'ਖਾਤਾ ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਲਿਆਓ',
  'Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.':
    'ਆਪਣੇ ਦੂਜੇ ਡਿਵਾਈਸ ਤੋਂ ਰਿਕਵਰੀ ਕੋਡ ਲਿਖੋ। ਇਹ ਡਿਵਾਈਸ ਉਸ ਪ੍ਰੋਫ਼ਾਈਲ ’ਤੇ ਚਲਾ ਜਾਵੇਗਾ, ਅਤੇ ਪੁਰਾਣੇ ਡਿਵਾਈਸ ’ਤੇ ਸਾਈਨ ਆਊਟ ਹੋ ਕੇ ਨਵਾਂ ਮਹਿਮਾਨ ਖਾਤਾ ਸ਼ੁਰੂ ਹੋ ਜਾਵੇਗਾ।',
  'Recovery code': 'ਰਿਕਵਰੀ ਕੋਡ',
  'Restoring…': 'ਰੀਸਟੋਰ ਹੋ ਰਿਹਾ ਹੈ…',

  'Create your account': 'ਆਪਣਾ ਖਾਤਾ ਬਣਾਓ',
  'Welcome back': 'ਜੀ ਆਇਆਂ ਨੂੰ',
  'Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.':
    'ਕਿਸੇ ਵੀ ਡਿਵਾਈਸ ’ਤੇ ਆਪਣੇ ਚਿਪਸ, ਲੈਵਲ ਅਤੇ ਦੋਸਤ ਰੱਖਣ ਲਈ ਕੋਈ ਵੀ ਈਮੇਲ ਪਤਾ ਅਤੇ ਪਾਸਵਰਡ ਵਰਤੋ। ਤੁਹਾਡੀ ਮਹਿਮਾਨ ਤਰੱਕੀ ਤੁਹਾਡੇ ਨਾਲ ਚਲੀ ਆਉਂਦੀ ਹੈ।',
  'Sign in with your email and password to open your account on this device.':
    'ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਆਪਣਾ ਖਾਤਾ ਖੋਲ੍ਹਣ ਲਈ ਈਮੇਲ ਅਤੇ ਪਾਸਵਰਡ ਨਾਲ ਸਾਈਨ ਇਨ ਕਰੋ।',
  'Account option': 'ਖਾਤਾ ਵਿਕਲਪ',
  'Create account': 'ਖਾਤਾ ਬਣਾਓ',
  'Sign in': 'ਸਾਈਨ ਇਨ',
  'Continue with Google': 'Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ',
  'Google sign-in is not available on this server yet.':
    'ਇਸ ਸਰਵਰ ’ਤੇ Google ਸਾਈਨ-ਇਨ ਅਜੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।',
  'Continue with Microsoft': 'Microsoft ਨਾਲ ਜਾਰੀ ਰੱਖੋ',
  'Microsoft sign-in is not available on this server yet. Email works with every provider.':
    'ਇਸ ਸਰਵਰ ’ਤੇ Microsoft ਸਾਈਨ-ਇਨ ਅਜੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। ਈਮੇਲ ਹਰ ਪ੍ਰਦਾਤਾ ਨਾਲ ਕੰਮ ਕਰਦੀ ਹੈ।',
  'or use any email address': 'ਜਾਂ ਕੋਈ ਵੀ ਈਮੇਲ ਪਤਾ ਵਰਤੋ',
  'Email address': 'ਈਮੇਲ ਪਤਾ',
  Password: 'ਪਾਸਵਰਡ',
  'At least 8 characters': 'ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰ',
  'Your password': 'ਤੁਹਾਡਾ ਪਾਸਵਰਡ',
  'Hide password': 'ਪਾਸਵਰਡ ਲੁਕਾਓ',
  'Show password': 'ਪਾਸਵਰਡ ਦਿਖਾਓ',
  'Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.':
    'ਹਰ ਈਮੇਲ ਪ੍ਰਦਾਤਾ ਨਾਲ ਕੰਮ ਕਰਦਾ ਹੈ। ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰ ਅਤੇ ਅਜਿਹਾ ਪਾਸਵਰਡ ਵਰਤੋ ਜੋ ਹੋਰ ਕਿਤੇ ਨਹੀਂ ਵਰਤਦੇ।',
  'Please wait…': 'ਕਿਰਪਾ ਕਰਕੇ ਉਡੀਕੋ…',
  'Not now': 'ਹੁਣ ਨਹੀਂ',
  'By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.':
    'ਜਾਰੀ ਰੱਖਣ ਨਾਲ ਤੁਸੀਂ ਪ੍ਰੋਫ਼ਾਈਲ ਵਿੱਚ ਦਿੱਤੀਆਂ ਵਰਤੋਂ ਦੀਆਂ ਸ਼ਰਤਾਂ ਅਤੇ ਪ੍ਰਾਈਵੇਸੀ ਨੀਤੀ ਨਾਲ ਸਹਿਮਤ ਹੁੰਦੇ ਹੋ। ਅਸੀਂ ਤੁਹਾਡੀ ਈਮੇਲ ਸਿਰਫ਼ ਸਾਈਨ-ਇਨ ਅਤੇ ਖਾਤਾ ਸਹਾਇਤਾ ਲਈ ਵਰਤਦੇ ਹਾਂ।',
  'DISPLAY NAME': 'ਡਿਸਪਲੇ ਨਾਮ',
  'What should the table call you?': 'ਟੇਬਲ ਤੁਹਾਨੂੰ ਕੀ ਕਹੇ?',
  'Display name': 'ਡਿਸਪਲੇ ਨਾਮ',
  'Your name': 'ਤੁਹਾਡਾ ਨਾਮ',
  '2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.':
    '2–16 ਅੱਖਰ। ਅੱਖਰ, ਨੰਬਰ, ਸਪੇਸ ਅਤੇ ਸਧਾਰਨ ਵਿਰਾਮ ਚਿੰਨ੍ਹ। ਕੋਈ ਅਸ਼ਲੀਲ ਸ਼ਬਦ ਜਾਂ ਸੰਪਰਕ ਜਾਣਕਾਰੀ ਨਹੀਂ।',
  'Saving…': 'ਸੇਵ ਹੋ ਰਿਹਾ ਹੈ…',
  'Save name': 'ਨਾਮ ਸੇਵ ਕਰੋ',

  // Pass and play, bots and notifications
  'Notifications are off.': 'ਨੋਟੀਫਿਕੇਸ਼ਨ ਬੰਦ ਹਨ।',
  'Notifications are on for this device.': 'ਇਸ ਡਿਵਾਈਸ ਲਈ ਨੋਟੀਫਿਕੇਸ਼ਨ ਚਾਲੂ ਹਨ।',
  'Notifications': 'ਨੋਟੀਫਿਕੇਸ਼ਨ',
  'This browser cannot show notifications. On iPhone, add the app to your Home Screen first.': 'ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਨੋਟੀਫਿਕੇਸ਼ਨ ਨਹੀਂ ਦਿਖਾ ਸਕਦਾ। iPhone ’ਤੇ ਪਹਿਲਾਂ ਐਪ ਨੂੰ Home Screen ’ਤੇ ਸ਼ਾਮਲ ਕਰੋ।',
  'Notifications are blocked. Allow them in your browser settings for this site.': 'ਨੋਟੀਫਿਕੇਸ਼ਨ ਬਲੌਕ ਹਨ। ਇਸ ਸਾਈਟ ਲਈ ਬ੍ਰਾਊਜ਼ਰ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਹਨਾਂ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ।',
  'On for this device: your turn, friend requests and friends online.': 'ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਚਾਲੂ: ਤੁਹਾਡੀ ਵਾਰੀ, ਦੋਸਤੀ ਦੀਆਂ ਬੇਨਤੀਆਂ ਅਤੇ ਦੋਸਤ ਆਨਲਾਈਨ ਹੋਣ ’ਤੇ।',
  'Get alerts for your turn, friend requests and when friends come online.': 'ਤੁਹਾਡੀ ਵਾਰੀ, ਦੋਸਤੀ ਦੀਆਂ ਬੇਨਤੀਆਂ ਅਤੇ ਦੋਸਤਾਂ ਦੇ ਆਨਲਾਈਨ ਆਉਣ ਦੀ ਸੂਚਨਾ ਲਓ।',
  'This browser cannot show notifications.': 'ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਨੋਟੀਫਿਕੇਸ਼ਨ ਨਹੀਂ ਦਿਖਾ ਸਕਦਾ।',
  'Notifications are blocked in your browser settings.': 'ਤੁਹਾਡੀ ਬ੍ਰਾਊਜ਼ਰ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਨੋਟੀਫਿਕੇਸ਼ਨ ਬਲੌਕ ਹਨ।',
  'Notifications were not allowed.': 'ਨੋਟੀਫਿਕੇਸ਼ਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਦਿੱਤੀ ਗਈ।',
  'Notifications are not available right now.': 'ਨੋਟੀਫਿਕੇਸ਼ਨ ਹੁਣ ਉਪਲਬਧ ਨਹੀਂ ਹਨ।',
  'Notifications are not ready yet. Reload the app and try again.': 'ਨੋਟੀਫਿਕੇਸ਼ਨ ਅਜੇ ਤਿਆਰ ਨਹੀਂ ਹਨ। ਐਪ ਦੁਬਾਰਾ ਲੋਡ ਕਰੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'Could not turn on notifications.': 'ਨੋਟੀਫਿਕੇਸ਼ਨ ਚਾਲੂ ਨਹੀਂ ਹੋ ਸਕੇ।',
  'Send test notification': 'ਟੈਸਟ ਨੋਟੀਫਿਕੇਸ਼ਨ ਭੇਜੋ',
  'Test notification sent. Check your device.': 'ਟੈਸਟ ਨੋਟੀਫਿਕੇਸ਼ਨ ਭੇਜ ਦਿੱਤੀ ਗਈ। ਆਪਣਾ ਡਿਵਾਈਸ ਵੇਖੋ।',
  'Turn on notifications on this device first.': 'ਪਹਿਲਾਂ ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਨੋਟੀਫਿਕੇਸ਼ਨ ਚਾਲੂ ਕਰੋ।',
  'Could not send the test notification.': 'ਟੈਸਟ ਨੋਟੀਫਿਕੇਸ਼ਨ ਭੇਜੀ ਨਹੀਂ ਜਾ ਸਕੀ।',
};

export default dict;
