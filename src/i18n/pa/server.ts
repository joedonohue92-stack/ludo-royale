import type { Dict } from '../types';

/** Common server messages shown to players (Punjabi). Keys match the server text exactly. */
const server: Dict = {
  'Finish a paid game to earn an ad credit.': 'ਇਸ਼ਤਿਹਾਰ ਕ੍ਰੈਡਿਟ ਲੈਣ ਲਈ ਇੱਕ ਪੇਡ ਗੇਮ ਪੂਰੀ ਕਰੋ।',
  'Your session has expired.': 'ਤੁਹਾਡਾ ਸੈਸ਼ਨ ਖਤਮ ਹੋ ਗਿਆ ਹੈ।',
  'Your session has expired. Please reload the app.': 'ਤੁਹਾਡਾ ਸੈਸ਼ਨ ਖਤਮ ਹੋ ਗਿਆ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਐਪ ਦੁਬਾਰਾ ਲੋਡ ਕਰੋ।',
  'Too many requests. Please wait a moment.': 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਬੇਨਤੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਪਲ ਰੁਕੋ।',
  'Too many actions. Please slow down.': 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਕਾਰਵਾਈਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਹੌਲੀ ਕਰੋ।',
  'Finish your current game first.': 'ਪਹਿਲਾਂ ਆਪਣੀ ਚਾਲੂ ਖੇਡ ਪੂਰੀ ਕਰੋ।',
  'No active game.': 'ਕੋਈ ਚਾਲੂ ਖੇਡ ਨਹੀਂ ਹੈ।',
  'That table does not exist.': 'ਉਹ ਟੇਬਲ ਮੌਜੂਦ ਨਹੀਂ ਹੈ।',
  'That table no longer exists.': 'ਉਹ ਟੇਬਲ ਹੁਣ ਮੌਜੂਦ ਨਹੀਂ ਹੈ।',
  'That table is filling. Try again in a moment.': 'ਉਹ ਟੇਬਲ ਭਰ ਰਿਹਾ ਹੈ। ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'You are not seated at this table.': 'ਤੁਸੀਂ ਇਸ ਟੇਬਲ ਤੇ ਨਹੀਂ ਬੈਠੇ ਹੋ।',
  'It is not your turn.': 'ਹੁਣ ਤੁਹਾਡੀ ਵਾਰੀ ਨਹੀਂ ਹੈ।',
  'Not enough chips for this table. Top up in the Coin Shop.':
    'ਇਸ ਟੇਬਲ ਲਈ ਲੋੜੀਂਦੇ ਚਿਪਸ ਨਹੀਂ ਹਨ। ਕੋਇਨ ਸ਼ੌਪ ਤੋਂ ਚਿਪਸ ਜੋੜੋ।',
  'Not enough chips. Visit the Coin Shop to top up.': 'ਲੋੜੀਂਦੇ ਚਿਪਸ ਨਹੀਂ ਹਨ। ਚਿਪਸ ਜੋੜਨ ਲਈ ਕੋਇਨ ਸ਼ੌਪ ਤੇ ਜਾਓ।',
  'One message at a time.': 'ਇੱਕ ਵਾਰ ਵਿੱਚ ਇੱਕ ਹੀ ਸੁਨੇਹਾ।',
  'Profile not found.': 'ਪ੍ਰੋਫ਼ਾਈਲ ਨਹੀਂ ਮਿਲੀ।',
  'That account could not be found.': 'ਉਹ ਖਾਤਾ ਨਹੀਂ ਮਿਲਿਆ।',
  'The adverts were not watched in full. Please watch both to the end.':
    'ਇਸ਼ਤਿਹਾਰ ਪੂਰੇ ਨਹੀਂ ਦੇਖੇ ਗਏ। ਕਿਰਪਾ ਕਰਕੇ ਦੋਵੇਂ ਅੰਤ ਤੱਕ ਦੇਖੋ।',
  'This ad session has ended. Please start again.': 'ਇਹ ਇਸ਼ਤਿਹਾਰ ਸੈਸ਼ਨ ਖਤਮ ਹੋ ਗਿਆ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ।',
  'Too many ad sessions. Please wait a moment.': 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਇਸ਼ਤਿਹਾਰ ਸੈਸ਼ਨ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਪਲ ਰੁਕੋ।',
  'This room is full.': 'ਇਹ ਰੂਮ ਭਰਿਆ ਹੋਇਆ ਹੈ।',
  'The room is already full.': 'ਰੂਮ ਪਹਿਲਾਂ ਹੀ ਭਰਿਆ ਹੋਇਆ ਹੈ।',
  'Too many open rooms right now. Try again shortly.': 'ਹੁਣ ਬਹੁਤ ਜ਼ਿਆਦਾ ਰੂਮ ਖੁੱਲ੍ਹੇ ਹਨ। ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'Too many rooms created. Please wait a few minutes.': 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਰੂਮ ਬਣ ਗਏ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਮਿੰਟ ਰੁਕੋ।',
  'You are not in a room.': 'ਤੁਸੀਂ ਕਿਸੇ ਰੂਮ ਵਿੱਚ ਨਹੀਂ ਹੋ।',
  'You already earned today’s extra spin. Come back tomorrow.':
    'ਤੁਸੀਂ ਅੱਜ ਦਾ ਵਾਧੂ ਸਪਿਨ ਕਮਾ ਚੁੱਕੇ ਹੋ। ਕੱਲ੍ਹ ਦੁਬਾਰਾ ਆਓ।',
  "You already spun today's wheel. Come back tomorrow.":
    'ਤੁਸੀਂ ਅੱਜ ਦਾ ਪਹੀਆ ਘੁਮਾ ਚੁੱਕੇ ਹੋ। ਕੱਲ੍ਹ ਦੁਬਾਰਾ ਆਓ।',
  'You reached today’s ad reward limit. Come back tomorrow.':
    'ਤੁਸੀਂ ਅੱਜ ਦੀ ਇਸ਼ਤਿਹਾਰ ਇਨਾਮ ਸੀਮਾ ਤੇ ਪਹੁੰਚ ਗਏ ਹੋ। ਕੱਲ੍ਹ ਦੁਬਾਰਾ ਆਓ।',
  'Today’s login reward is already claimed. Come back tomorrow.':
    'ਅੱਜ ਦਾ ਲੌਗਇਨ ਇਨਾਮ ਪਹਿਲਾਂ ਹੀ ਲਿਆ ਜਾ ਚੁੱਕਾ ਹੈ। ਕੱਲ੍ਹ ਦੁਬਾਰਾ ਆਓ।',
  'Add a friend or a bot before you start.': 'ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਕੋਈ ਦੋਸਤ ਜਾਂ ਬੌਟ ਜੋੜੋ।',
  'Bots cannot be added as friends.': 'ਬੌਟ ਨੂੰ ਦੋਸਤ ਵਜੋਂ ਨਹੀਂ ਜੋੜਿਆ ਜਾ ਸਕਦਾ।',
  'Bots cannot be blocked.': 'ਬੌਟ ਨੂੰ ਬਲੌਕ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ।',
  'Choose to accept or decline.': 'ਸਵੀਕਾਰ ਜਾਂ ਅਸਵੀਕਾਰ ਚੁਣੋ।',
  'Could not set up the rematch. Try again.': 'ਰੀਮੈਚ ਤਿਆਰ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'Enter a room code.': 'ਰੂਮ ਕੋਡ ਦਾਖਲ ਕਰੋ।',
  'Enter a valid 16-character recovery code.': '16 ਅੱਖਰਾਂ ਦਾ ਵੈਧ ਰਿਕਵਰੀ ਕੋਡ ਦਾਖਲ ਕਰੋ।',
  'Enter a valid email address.': 'ਵੈਧ ਈਮੇਲ ਪਤਾ ਦਾਖਲ ਕਰੋ।',
  'Email or password is not correct.': 'ਈਮੇਲ ਜਾਂ ਪਾਸਵਰਡ ਸਹੀ ਨਹੀਂ ਹੈ।',
  'An account already exists for this email. Sign in instead.':
    'ਇਸ ਈਮੇਲ ਨਾਲ ਖਾਤਾ ਪਹਿਲਾਂ ਹੀ ਮੌਜੂਦ ਹੈ। ਇਸਦੀ ਥਾਂ ਸਾਈਨ ਇਨ ਕਰੋ।',
  'No move is open right now.': 'ਹੁਣ ਕੋਈ ਚਾਲ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।',
  'Only the host can add bots.': 'ਸਿਰਫ਼ ਹੋਸਟ ਹੀ ਬੌਟ ਜੋੜ ਸਕਦਾ ਹੈ।',
  'Only the host can start the game.': 'ਸਿਰਫ਼ ਹੋਸਟ ਹੀ ਖੇਡ ਸ਼ੁਰੂ ਕਰ ਸਕਦਾ ਹੈ।',
  'Pick another player first.': 'ਪਹਿਲਾਂ ਕੋਈ ਹੋਰ ਖਿਡਾਰੀ ਚੁਣੋ।',
  'Please wait a moment before your next purchase.': 'ਅਗਲੀ ਖਰੀਦ ਤੋਂ ਪਹਿਲਾਂ ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਪਲ ਰੁਕੋ।',
  'Reconnect before you move.': 'ਚਾਲ ਚੱਲਣ ਤੋਂ ਪਹਿਲਾਂ ਦੁਬਾਰਾ ਕਨੈਕਟ ਹੋਵੋ।',
  'Reconnect before you roll.': 'ਪਾਸਾ ਸੁੱਟਣ ਤੋਂ ਪਹਿਲਾਂ ਦੁਬਾਰਾ ਕਨੈਕਟ ਹੋਵੋ।',
  'Room not found. Check the code and try again.': 'ਰੂਮ ਨਹੀਂ ਮਿਲਿਆ। ਕੋਡ ਜਾਂਚੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'That chip pack does not exist.': 'ਉਹ ਚਿਪ ਪੈਕ ਮੌਜੂਦ ਨਹੀਂ ਹੈ।',
  'That emoji is not available.': 'ਉਹ ਇਮੋਜੀ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।',
  'That friend request is no longer available.': 'ਉਹ ਦੋਸਤੀ ਬੇਨਤੀ ਹੁਣ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।',
  'That game is not active.': 'ਉਹ ਖੇਡ ਸਰਗਰਮ ਨਹੀਂ ਹੈ।',
  'That player is not at your table.': 'ਉਹ ਖਿਡਾਰੀ ਤੁਹਾਡੇ ਟੇਬਲ ਤੇ ਨਹੀਂ ਹੈ।',
  'That recovery code is not valid.': 'ਉਹ ਰਿਕਵਰੀ ਕੋਡ ਵੈਧ ਨਹੀਂ ਹੈ।',
  'That token cannot move.': 'ਉਹ ਗੋਟੀ ਨਹੀਂ ਚੱਲ ਸਕਦੀ।',
  'This game has ended.': 'ਇਹ ਖੇਡ ਖਤਮ ਹੋ ਗਈ ਹੈ।',
  'This player cannot receive friend requests right now.': 'ਇਹ ਖਿਡਾਰੀ ਹੁਣ ਦੋਸਤੀ ਬੇਨਤੀਆਂ ਨਹੀਂ ਲੈ ਸਕਦਾ।',
  'Too many account attempts. Please wait a few minutes and try again.':
    'ਖਾਤੇ ਨਾਲ ਬਹੁਤ ਜ਼ਿਆਦਾ ਕੋਸ਼ਿਸ਼ਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਮਿੰਟ ਰੁਕ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'Too many new sessions from this connection. Please try again later.':
    'ਇਸ ਕਨੈਕਸ਼ਨ ਤੋਂ ਬਹੁਤ ਜ਼ਿਆਦਾ ਨਵੇਂ ਸੈਸ਼ਨ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'Too many purchases. Please wait before trying again.': 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਖਰੀਦਾਂ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਕਿਰਪਾ ਕਰਕੇ ਰੁਕੋ।',
  'Too many reports. Please wait before reporting again.': 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਰਿਪੋਰਟਾਂ। ਦੁਬਾਰਾ ਰਿਪੋਰਟ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਕਿਰਪਾ ਕਰਕੇ ਰੁਕੋ।',
  'Too many sign-in attempts. Please wait a few minutes and try again.':
    'ਬਹੁਤ ਜ਼ਿਆਦਾ ਸਾਈਨ-ਇਨ ਕੋਸ਼ਿਸ਼ਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਮਿੰਟ ਰੁਕ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'Too many sign-in attempts. Try again later.': 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਸਾਈਨ-ਇਨ ਕੋਸ਼ਿਸ਼ਾਂ। ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'Too many sign-in attempts for this email. Please wait a few minutes.':
    'ਇਸ ਈਮੇਲ ਲਈ ਬਹੁਤ ਜ਼ਿਆਦਾ ਸਾਈਨ-ਇਨ ਕੋਸ਼ਿਸ਼ਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਮਿੰਟ ਰੁਕੋ।',
  'Too many recovery attempts. Please wait an hour.': 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਰਿਕਵਰੀ ਕੋਸ਼ਿਸ਼ਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਘੰਟਾ ਰੁਕੋ।',
  'Too many recovery codes created. Please wait an hour.': 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਰਿਕਵਰੀ ਕੋਡ ਬਣ ਗਏ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਘੰਟਾ ਰੁਕੋ।',
  'Too many Google sign-in attempts. Please wait a few minutes.':
    'Google ਸਾਈਨ-ਇਨ ਦੀਆਂ ਬਹੁਤ ਜ਼ਿਆਦਾ ਕੋਸ਼ਿਸ਼ਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਮਿੰਟ ਰੁਕੋ।',
  'Too many Microsoft sign-in attempts. Please wait a few minutes.':
    'Microsoft ਸਾਈਨ-ਇਨ ਦੀਆਂ ਬਹੁਤ ਜ਼ਿਆਦਾ ਕੋਸ਼ਿਸ਼ਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਮਿੰਟ ਰੁਕੋ।',
  'Google sign-in expired. Please try again.': 'Google ਸਾਈਨ-ਇਨ ਦੀ ਸਮਾਂ ਸੀਮਾ ਖਤਮ ਹੋ ਗਈ। ਕਿਰਪਾ ਕਰਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'Microsoft sign-in expired. Please try again.': 'Microsoft ਸਾਈਨ-ਇਨ ਦੀ ਸਮਾਂ ਸੀਮਾ ਖਤਮ ਹੋ ਗਈ। ਕਿਰਪਾ ਕਰਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'Unblock this player before adding them as a friend.': 'ਦੋਸਤ ਜੋੜਨ ਤੋਂ ਪਹਿਲਾਂ ਇਸ ਖਿਡਾਰੀ ਦਾ ਬਲੌਕ ਹਟਾਓ।',
  'You already have this item.': 'ਇਹ ਆਈਟਮ ਤੁਹਾਡੇ ਕੋਲ ਪਹਿਲਾਂ ਹੀ ਹੈ।',
  'You can add players from your current table.': 'ਤੁਸੀਂ ਸਿਰਫ਼ ਆਪਣੇ ਮੌਜੂਦਾ ਟੇਬਲ ਦੇ ਖਿਡਾਰੀਆਂ ਨੂੰ ਜੋੜ ਸਕਦੇ ਹੋ।',
  'You can only block players from your current table.':
    'ਤੁਸੀਂ ਸਿਰਫ਼ ਆਪਣੇ ਮੌਜੂਦਾ ਟੇਬਲ ਦੇ ਖਿਡਾਰੀਆਂ ਨੂੰ ਬਲੌਕ ਕਰ ਸਕਦੇ ਹੋ।',
  'You can only report players from your current table.':
    'ਤੁਸੀਂ ਸਿਰਫ਼ ਆਪਣੇ ਮੌਜੂਦਾ ਟੇਬਲ ਦੇ ਖਿਡਾਰੀਆਂ ਦੀ ਰਿਪੋਰਟ ਕਰ ਸਕਦੇ ਹੋ।',
  'You cannot add yourself.': 'ਤੁਸੀਂ ਖੁਦ ਨੂੰ ਨਹੀਂ ਜੋੜ ਸਕਦੇ।',
  'You cannot block yourself.': 'ਤੁਸੀਂ ਖੁਦ ਨੂੰ ਬਲੌਕ ਨਹੀਂ ਕਰ ਸਕਦੇ।',
  'You cannot roll right now.': 'ਤੁਸੀਂ ਹੁਣ ਪਾਸਾ ਨਹੀਂ ਸੁੱਟ ਸਕਦੇ।',
  'You have no Mega spins left. Get three more from the Mega Wheel offer.':
    'ਤੁਹਾਡੇ ਕੋਲ ਮੈਗਾ ਸਪਿਨ ਬਾਕੀ ਨਹੀਂ ਹਨ। ਮੈਗਾ ਵ੍ਹੀਲ ਆਫਰ ਤੋਂ ਤਿੰਨ ਹੋਰ ਲਓ।',
  'Your account already has unlimited spins.': 'ਤੁਹਾਡੇ ਖਾਤੇ ਵਿੱਚ ਪਹਿਲਾਂ ਹੀ ਅਸੀਮਤ ਸਪਿਨ ਹਨ।',
  'This account already has an email. Sign out first to use another email.':
    'ਇਸ ਖਾਤੇ ਵਿੱਚ ਪਹਿਲਾਂ ਹੀ ਈਮੇਲ ਹੈ। ਦੂਜੀ ਈਮੇਲ ਵਰਤਣ ਲਈ ਪਹਿਲਾਂ ਸਾਈਨ ਆਊਟ ਕਰੋ।',
  'This is already a guest account.': 'ਇਹ ਪਹਿਲਾਂ ਹੀ ਮਹਿਮਾਨ ਖਾਤਾ ਹੈ।',
  'This item is still locked.': 'ਇਹ ਆਈਟਮ ਅਜੇ ਬੰਦ ਹੈ।',
  'This item cannot be bought with chips.': 'ਇਹ ਆਈਟਮ ਚਿਪਸ ਨਾਲ ਨਹੀਂ ਖਰੀਦੀ ਜਾ ਸਕਦੀ।',
  'That item is not in the store.': 'ਉਹ ਆਈਟਮ ਦੁਕਾਨ ਵਿੱਚ ਨਹੀਂ ਹੈ।',
  'That item cannot go in this slot.': 'ਉਹ ਆਈਟਮ ਇਸ ਸਲੌਟ ਵਿੱਚ ਨਹੀਂ ਰੱਖੀ ਜਾ ਸਕਦੀ।',
  'The Vault opens after any chip purchase. Buy a chip pack to unlock it.':
    'ਕੋਈ ਵੀ ਚਿਪ ਖਰੀਦਣ ਤੋਂ ਬਾਅਦ ਵੌਲਟ ਖੁੱਲ੍ਹ ਜਾਂਦਾ ਹੈ। ਇਸਨੂੰ ਖੋਲ੍ਹਣ ਲਈ ਚਿਪ ਪੈਕ ਖਰੀਦੋ।',
  'There are no free seats.': 'ਕੋਈ ਖਾਲੀ ਸੀਟ ਨਹੀਂ ਹੈ।',
  'You were not in that private game.': 'ਤੁਸੀਂ ਉਸ ਪ੍ਰਾਈਵੇਟ ਖੇਡ ਵਿੱਚ ਨਹੀਂ ਸੀ।',
  'That private game is no longer open for a rematch.':
    'ਉਹ ਪ੍ਰਾਈਵੇਟ ਖੇਡ ਹੁਣ ਰੀਮੈਚ ਲਈ ਖੁੱਲ੍ਹੀ ਨਹੀਂ ਹੈ।',
  'This room has an unknown table.': 'ਇਸ ਰੂਮ ਵਿੱਚ ਇੱਕ ਅਣਜਾਣ ਟੇਬਲ ਹੈ।',
  'Unknown item slot.': 'ਅਣਜਾਣ ਆਈਟਮ ਸਲੌਟ।',
  'Chip packs are not on sale right now.': 'ਚਿਪ ਪੈਕ ਹੁਣ ਵਿਕਰੀ ਤੇ ਨਹੀਂ ਹਨ।',
  'That username is already taken.': 'ਉਹ ਯੂਜ਼ਰਨੇਮ ਪਹਿਲਾਂ ਹੀ ਲਿਆ ਜਾ ਚੁੱਕਾ ਹੈ।',
  'Username or password is not valid.': 'ਯੂਜ਼ਰਨੇਮ ਜਾਂ ਪਾਸਵਰਡ ਵੈਧ ਨਹੀਂ ਹੈ।',
  'Invalid purchase request id.': 'ਅਵੈਧ ਖਰੀਦ ਬੇਨਤੀ ID।',
  'This purchase request was already used for another item.':
    'ਇਹ ਖਰੀਦ ਬੇਨਤੀ ਪਹਿਲਾਂ ਹੀ ਕਿਸੇ ਹੋਰ ਆਈਟਮ ਲਈ ਵਰਤੀ ਜਾ ਚੁੱਕੀ ਹੈ।',
  'Daily purchase limit reached. Come back tomorrow.': 'ਅੱਜ ਦੀ ਖਰੀਦ ਸੀਮਾ ਪੂਰੀ ਹੋ ਗਈ ਹੈ। ਕੱਲ੍ਹ ਦੁਬਾਰਾ ਆਓ।',

  // Pass and play, bots and notifications
  'Only the host can change bot seats.': 'ਸਿਰਫ਼ ਹੋਸਟ ਹੀ ਬੌਟ ਸੀਟਾਂ ਬਦਲ ਸਕਦਾ ਹੈ।',
  'Start a new pass and play game from the lobby.': 'ਲਾਬੀ ਤੋਂ ਨਵੀਂ ਪਾਸ ਐਂਡ ਪਲੇ ਖੇਡ ਸ਼ੁਰੂ ਕਰੋ।',
  'That notification subscription is not valid.': 'ਉਹ ਨੋਟੀਫਿਕੇਸ਼ਨ ਸਬਸਕ੍ਰਿਪਸ਼ਨ ਜਾਇਜ਼ ਨਹੀਂ ਹੈ।',
};

export default server;
