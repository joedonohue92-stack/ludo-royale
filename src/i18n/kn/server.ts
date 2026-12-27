import type { Dict } from '../types';

/** Common server messages shown to players (Kannada). Keys match the server text exactly. */
const server: Dict = {
  'Finish a paid game to earn an ad credit.': 'ಜಾಹೀರಾತು ಕ್ರೆಡಿಟ್ ಪಡೆಯಲು ಒಂದು ಪೇಡ್ ಗೇಮ್ ಮುಗಿಸಿ.',
  'Your session has expired.': 'ನಿಮ್ಮ ಸೆಷನ್ ಅವಧಿ ಮುಗಿದಿದೆ.',
  'Your session has expired. Please reload the app.': 'ನಿಮ್ಮ ಸೆಷನ್ ಅವಧಿ ಮುಗಿದಿದೆ. ದಯವಿಟ್ಟು ಆ್ಯಪ್ ಮರುಲೋಡ್ ಮಾಡಿ.',
  'Too many requests. Please wait a moment.': 'ತುಂಬಾ ಹೆಚ್ಚು ವಿನಂತಿಗಳು. ದಯವಿಟ್ಟು ಒಂದು ಕ್ಷಣ ಕಾಯಿರಿ.',
  'Too many actions. Please slow down.': 'ತುಂಬಾ ಹೆಚ್ಚು ಕ್ರಿಯೆಗಳು. ದಯವಿಟ್ಟು ನಿಧಾನಿಸಿ.',
  'Finish your current game first.': 'ಮೊದಲು ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಆಟವನ್ನು ಮುಗಿಸಿ.',
  'No active game.': 'ಯಾವುದೇ ಸಕ್ರಿಯ ಆಟ ಇಲ್ಲ.',
  'That table does not exist.': 'ಆ ಟೇಬಲ್ ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲ.',
  'That table no longer exists.': 'ಆ ಟೇಬಲ್ ಇನ್ನು ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲ.',
  'That table is filling. Try again in a moment.': 'ಆ ಟೇಬಲ್ ತುಂಬುತ್ತಿದೆ. ಒಂದು ಕ್ಷಣದಲ್ಲಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'You are not seated at this table.': 'ನೀವು ಈ ಟೇಬಲ್‌ನಲ್ಲಿ ಕುಳಿತಿಲ್ಲ.',
  'It is not your turn.': 'ಈಗ ನಿಮ್ಮ ಸರದಿ ಅಲ್ಲ.',
  'Not enough chips for this table. Top up in the Coin Shop.':
    'ಈ ಟೇಬಲ್‌ಗೆ ಸಾಕಷ್ಟು ಚಿಪ್ಸ್ ಇಲ್ಲ. ಕಾಯಿನ್ ಶಾಪ್‌ನಲ್ಲಿ ಟಾಪ್ ಅಪ್ ಮಾಡಿ.',
  'Not enough chips. Visit the Coin Shop to top up.':
    'ಸಾಕಷ್ಟು ಚಿಪ್ಸ್ ಇಲ್ಲ. ಟಾಪ್ ಅಪ್ ಮಾಡಲು ಕಾಯಿನ್ ಶಾಪ್‌ಗೆ ಭೇಟಿ ನೀಡಿ.',
  'One message at a time.': 'ಒಂದು ಸಮಯಕ್ಕೆ ಒಂದು ಸಂದೇಶ.',
  'Profile not found.': 'ಪ್ರೊಫೈಲ್ ಕಂಡುಬಂದಿಲ್ಲ.',
  'That account could not be found.': 'ಆ ಖಾತೆ ಕಂಡುಬಂದಿಲ್ಲ.',
  'The adverts were not watched in full. Please watch both to the end.':
    'ಜಾಹೀರಾತುಗಳನ್ನು ಪೂರ್ಣವಾಗಿ ನೋಡಿಲ್ಲ. ದಯವಿಟ್ಟು ಎರಡನ್ನೂ ಕೊನೆಯವರೆಗೆ ನೋಡಿ.',
  'This ad session has ended. Please start again.': 'ಈ ಜಾಹೀರಾತು ಸೆಷನ್ ಮುಗಿದಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ.',
  'Too many ad sessions. Please wait a moment.': 'ತುಂಬಾ ಹೆಚ್ಚು ಜಾಹೀರಾತು ಸೆಷನ್‌ಗಳು. ದಯವಿಟ್ಟು ಒಂದು ಕ್ಷಣ ಕಾಯಿರಿ.',
  'This room is full.': 'ಈ ರೂಮ್ ತುಂಬಿದೆ.',
  'The room is already full.': 'ರೂಮ್ ಈಗಾಗಲೇ ತುಂಬಿದೆ.',
  'Too many open rooms right now. Try again shortly.': 'ಈಗ ತುಂಬಾ ಹೆಚ್ಚು ರೂಮ್‌ಗಳು ತೆರೆದಿವೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'Too many rooms created. Please wait a few minutes.': 'ತುಂಬಾ ಹೆಚ್ಚು ರೂಮ್‌ಗಳು ರಚನೆಯಾಗಿವೆ. ದಯವಿಟ್ಟು ಕೆಲವು ನಿಮಿಷ ಕಾಯಿರಿ.',
  'You are not in a room.': 'ನೀವು ಯಾವುದೇ ರೂಮ್‌ನಲ್ಲಿಲ್ಲ.',
  'You already earned today’s extra spin. Come back tomorrow.':
    'ನೀವು ಇಂದಿನ ಹೆಚ್ಚುವರಿ ಸ್ಪಿನ್ ಈಗಾಗಲೇ ಗಳಿಸಿದ್ದೀರಿ. ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ.',
  "You already spun today's wheel. Come back tomorrow.":
    'ನೀವು ಇಂದಿನ ಚಕ್ರವನ್ನು ಈಗಾಗಲೇ ಸ್ಪಿನ್ ಮಾಡಿದ್ದೀರಿ. ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ.',
  'You reached today’s ad reward limit. Come back tomorrow.':
    'ನೀವು ಇಂದಿನ ಜಾಹೀರಾತು ರಿವಾರ್ಡ್ ಮಿತಿ ತಲುಪಿದ್ದೀರಿ. ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ.',
  'Today’s login reward is already claimed. Come back tomorrow.':
    'ಇಂದಿನ ಲಾಗಿನ್ ರಿವಾರ್ಡ್ ಈಗಾಗಲೇ ಪಡೆಯಲಾಗಿದೆ. ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ.',
  'Add a friend or a bot before you start.': 'ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು ಸ್ನೇಹಿತರನ್ನು ಅಥವಾ ಬಾಟ್ ಸೇರಿಸಿ.',
  'Bots cannot be added as friends.': 'ಬಾಟ್‌ಗಳನ್ನು ಸ್ನೇಹಿತರಾಗಿ ಸೇರಿಸಲಾಗದು.',
  'Bots cannot be blocked.': 'ಬಾಟ್‌ಗಳನ್ನು ಬ್ಲಾಕ್ ಮಾಡಲಾಗದು.',
  'Choose to accept or decline.': 'ಸ್ವೀಕರಿಸಲು ಅಥವಾ ತಿರಸ್ಕರಿಸಲು ಆಯ್ಕೆಮಾಡಿ.',
  'Could not set up the rematch. Try again.': 'ರೀಮ್ಯಾಚ್ ಸಿದ್ಧಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'Enter a room code.': 'ರೂಮ್ ಕೋಡ್ ನಮೂದಿಸಿ.',
  'Enter a valid 16-character recovery code.': '16 ಅಕ್ಷರಗಳ ಮಾನ್ಯ ರಿಕವರಿ ಕೋಡ್ ನಮೂದಿಸಿ.',
  'Enter a valid email address.': 'ಮಾನ್ಯ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ.',
  'Email or password is not correct.': 'ಇಮೇಲ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಸರಿಯಾಗಿಲ್ಲ.',
  'An account already exists for this email. Sign in instead.':
    'ಈ ಇಮೇಲ್‌ನಿಂದ ಖಾತೆ ಈಗಾಗಲೇ ಇದೆ. ಬದಲಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
  'No move is open right now.': 'ಈಗ ಯಾವುದೇ ನಡೆ ಲಭ್ಯವಿಲ್ಲ.',
  'Only the host can add bots.': 'ಹೋಸ್ಟ್ ಮಾತ್ರ ಬಾಟ್ ಸೇರಿಸಬಹುದು.',
  'Only the host can start the game.': 'ಹೋಸ್ಟ್ ಮಾತ್ರ ಆಟ ಪ್ರಾರಂಭಿಸಬಹುದು.',
  'Pick another player first.': 'ಮೊದಲು ಬೇರೆ ಆಟಗಾರನನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
  'Please wait a moment before your next purchase.': 'ನಿಮ್ಮ ಮುಂದಿನ ಖರೀದಿಗೆ ಮೊದಲು ಒಂದು ಕ್ಷಣ ಕಾಯಿರಿ.',
  'Reconnect before you move.': 'ನಡೆ ಮಾಡುವ ಮೊದಲು ಮತ್ತೆ ಸಂಪರ್ಕಿಸಿ.',
  'Reconnect before you roll.': 'ದಾಳ ಉರುಳಿಸುವ ಮೊದಲು ಮತ್ತೆ ಸಂಪರ್ಕಿಸಿ.',
  'Room not found. Check the code and try again.': 'ರೂಮ್ ಕಂಡುಬಂದಿಲ್ಲ. ಕೋಡ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'That chip pack does not exist.': 'ಆ ಚಿಪ್ ಪ್ಯಾಕ್ ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲ.',
  'That emoji is not available.': 'ಆ ಇಮೋಜಿ ಲಭ್ಯವಿಲ್ಲ.',
  'That friend request is no longer available.': 'ಆ ಫ್ರೆಂಡ್ ರಿಕ್ವೆಸ್ಟ್ ಇನ್ನು ಲಭ್ಯವಿಲ್ಲ.',
  'That game is not active.': 'ಆ ಆಟ ಸಕ್ರಿಯವಾಗಿಲ್ಲ.',
  'That player is not at your table.': 'ಆ ಆಟಗಾರ ನಿಮ್ಮ ಟೇಬಲ್‌ನಲ್ಲಿಲ್ಲ.',
  'That recovery code is not valid.': 'ಆ ರಿಕವರಿ ಕೋಡ್ ಮಾನ್ಯವಲ್ಲ.',
  'That token cannot move.': 'ಆ ಗೊಟ್ಟಿ ಚಲಿಸಲಾಗದು.',
  'This game has ended.': 'ಈ ಆಟ ಮುಗಿದಿದೆ.',
  'This player cannot receive friend requests right now.':
    'ಈ ಆಟಗಾರ ಈಗ ಫ್ರೆಂಡ್ ರಿಕ್ವೆಸ್ಟ್‌ಗಳನ್ನು ಸ್ವೀಕರಿಸಲಾಗದು.',
  'Too many account attempts. Please wait a few minutes and try again.':
    'ಖಾತೆಗೆ ತುಂಬಾ ಹೆಚ್ಚು ಪ್ರಯತ್ನಗಳು. ದಯವಿಟ್ಟು ಕೆಲವು ನಿಮಿಷ ಕಾಯಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'Too many new sessions from this connection. Please try again later.':
    'ಈ ಸಂಪರ್ಕದಿಂದ ತುಂಬಾ ಹೆಚ್ಚು ಹೊಸ ಸೆಷನ್‌ಗಳು. ದಯವಿಟ್ಟು ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'Too many purchases. Please wait before trying again.': 'ತುಂಬಾ ಹೆಚ್ಚು ಖರೀದಿಗಳು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುವ ಮೊದಲು ಕಾಯಿರಿ.',
  'Too many reports. Please wait before reporting again.': 'ತುಂಬಾ ಹೆಚ್ಚು ವರದಿಗಳು. ಮತ್ತೆ ವರದಿ ಮಾಡುವ ಮೊದಲು ಕಾಯಿರಿ.',
  'Too many sign-in attempts. Please wait a few minutes and try again.':
    'ತುಂಬಾ ಹೆಚ್ಚು ಸೈನ್-ಇನ್ ಪ್ರಯತ್ನಗಳು. ದಯವಿಟ್ಟು ಕೆಲವು ನಿಮಿಷ ಕಾಯಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'Too many sign-in attempts. Try again later.': 'ತುಂಬಾ ಹೆಚ್ಚು ಸೈನ್-ಇನ್ ಪ್ರಯತ್ನಗಳು. ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'Too many sign-in attempts for this email. Please wait a few minutes.':
    'ಈ ಇಮೇಲ್‌ಗೆ ತುಂಬಾ ಹೆಚ್ಚು ಸೈನ್-ಇನ್ ಪ್ರಯತ್ನಗಳು. ದಯವಿಟ್ಟು ಕೆಲವು ನಿಮಿಷ ಕಾಯಿರಿ.',
  'Too many recovery attempts. Please wait an hour.': 'ತುಂಬಾ ಹೆಚ್ಚು ರಿಕವರಿ ಪ್ರಯತ್ನಗಳು. ದಯವಿಟ್ಟು ಒಂದು ಗಂಟೆ ಕಾಯಿರಿ.',
  'Too many recovery codes created. Please wait an hour.':
    'ತುಂಬಾ ಹೆಚ್ಚು ರಿಕವರಿ ಕೋಡ್‌ಗಳು ರಚನೆಯಾಗಿವೆ. ದಯವಿಟ್ಟು ಒಂದು ಗಂಟೆ ಕಾಯಿರಿ.',
  'Too many Google sign-in attempts. Please wait a few minutes.':
    'Google ಸೈನ್-ಇನ್‌ಗೆ ತುಂಬಾ ಹೆಚ್ಚು ಪ್ರಯತ್ನಗಳು. ದಯವಿಟ್ಟು ಕೆಲವು ನಿಮಿಷ ಕಾಯಿರಿ.',
  'Too many Microsoft sign-in attempts. Please wait a few minutes.':
    'Microsoft ಸೈನ್-ಇನ್‌ಗೆ ತುಂಬಾ ಹೆಚ್ಚು ಪ್ರಯತ್ನಗಳು. ದಯವಿಟ್ಟು ಕೆಲವು ನಿಮಿಷ ಕಾಯಿರಿ.',
  'Google sign-in expired. Please try again.': 'Google ಸೈನ್-ಇನ್ ಅವಧಿ ಮುಗಿದಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'Microsoft sign-in expired. Please try again.': 'Microsoft ಸೈನ್-ಇನ್ ಅವಧಿ ಮುಗಿದಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'Unblock this player before adding them as a friend.': 'ಈ ಆಟಗಾರನನ್ನು ಸ್ನೇಹಿತರಾಗಿ ಸೇರಿಸುವ ಮೊದಲು ಅನ್‌ಬ್ಲಾಕ್ ಮಾಡಿ.',
  'You already have this item.': 'ಈ ಐಟಂ ಈಗಾಗಲೇ ನಿಮ್ಮ ಬಳಿ ಇದೆ.',
  'You can add players from your current table.': 'ನೀವು ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಟೇಬಲ್‌ನ ಆಟಗಾರರನ್ನು ಮಾತ್ರ ಸೇರಿಸಬಹುದು.',
  'You can only block players from your current table.':
    'ನೀವು ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಟೇಬಲ್‌ನ ಆಟಗಾರರನ್ನು ಮಾತ್ರ ಬ್ಲಾಕ್ ಮಾಡಬಹುದು.',
  'You can only report players from your current table.':
    'ನೀವು ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಟೇಬಲ್‌ನ ಆಟಗಾರರನ್ನು ಮಾತ್ರ ವರದಿ ಮಾಡಬಹುದು.',
  'You cannot add yourself.': 'ನೀವು ನಿಮ್ಮನ್ನು ಸೇರಿಸಲಾಗದು.',
  'You cannot block yourself.': 'ನೀವು ನಿಮ್ಮನ್ನು ಬ್ಲಾಕ್ ಮಾಡಲಾಗದು.',
  'You cannot roll right now.': 'ನೀವು ಈಗ ದಾಳ ಉರುಳಿಸಲಾಗದು.',
  'You have no Mega spins left. Get three more from the Mega Wheel offer.':
    'ನಿಮ್ಮ ಬಳಿ ಮೆಗಾ ಸ್ಪಿನ್‌ಗಳು ಉಳಿದಿಲ್ಲ. ಮೆಗಾ ವೀಲ್ ಆಫರ್‌ನಿಂದ ಇನ್ನೂ ಮೂರು ಪಡೆಯಿರಿ.',
  'Your account already has unlimited spins.': 'ನಿಮ್ಮ ಖಾತೆಗೆ ಈಗಾಗಲೇ ಅಪರಿಮಿತ ಸ್ಪಿನ್‌ಗಳಿವೆ.',
  'This account already has an email. Sign out first to use another email.':
    'ಈ ಖಾತೆಗೆ ಈಗಾಗಲೇ ಇಮೇಲ್ ಇದೆ. ಬೇರೆ ಇಮೇಲ್ ಬಳಸಲು ಮೊದಲು ಸೈನ್ ಔಟ್ ಮಾಡಿ.',
  'This is already a guest account.': 'ಇದು ಈಗಾಗಲೇ ಅತಿಥಿ ಖಾತೆ.',
  'This item is still locked.': 'ಈ ಐಟಂ ಇನ್ನೂ ಲಾಕ್ ಆಗಿದೆ.',
  'This item cannot be bought with chips.': 'ಈ ಐಟಂ ಅನ್ನು ಚಿಪ್ಸ್‌ನಿಂದ ಖರೀದಿಸಲಾಗದು.',
  'That item is not in the store.': 'ಆ ಐಟಂ ಅಂಗಡಿಯಲ್ಲಿಲ್ಲ.',
  'That item cannot go in this slot.': 'ಆ ಐಟಂ ಈ ಸ್ಲಾಟ್‌ಗೆ ಹೋಗುವುದಿಲ್ಲ.',
  'The Vault opens after any chip purchase. Buy a chip pack to unlock it.':
    'ಯಾವುದೇ ಚಿಪ್ ಖರೀದಿಯ ನಂತರ ವಾಲ್ಟ್ ತೆರೆಯುತ್ತದೆ. ಅನ್‌ಲಾಕ್ ಮಾಡಲು ಚಿಪ್ ಪ್ಯಾಕ್ ಖರೀದಿಸಿ.',
  'There are no free seats.': 'ಯಾವುದೇ ಖಾಲಿ ಸೀಟುಗಳಿಲ್ಲ.',
  'You were not in that private game.': 'ನೀವು ಆ ಪ್ರೈವೇಟ್ ಆಟದಲ್ಲಿರಲಿಲ್ಲ.',
  'That private game is no longer open for a rematch.':
    'ಆ ಪ್ರೈವೇಟ್ ಆಟ ಇನ್ನು ರೀಮ್ಯಾಚ್‌ಗೆ ತೆರೆದಿಲ್ಲ.',
  'This room has an unknown table.': 'ಈ ರೂಮ್‌ನಲ್ಲಿ ಅಪರಿಚಿತ ಟೇಬಲ್ ಇದೆ.',
  'Unknown item slot.': 'ಅಪರಿಚಿತ ಐಟಂ ಸ್ಲಾಟ್.',
  'Chip packs are not on sale right now.': 'ಚಿಪ್ ಪ್ಯಾಕ್‌ಗಳು ಈಗ ಮಾರಾಟಕ್ಕಿಲ್ಲ.',
  'That username is already taken.': 'ಆ ಬಳಕೆದಾರ ಹೆಸರು ಈಗಾಗಲೇ ಬಳಕೆಯಲ್ಲಿದೆ.',
  'Username or password is not valid.': 'ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಮಾನ್ಯವಲ್ಲ.',
  'Invalid purchase request id.': 'ಅಮಾನ್ಯ ಖರೀದಿ ವಿನಂತಿ ಐಡಿ.',
  'This purchase request was already used for another item.':
    'ಈ ಖರೀದಿ ವಿನಂತಿಯನ್ನು ಈಗಾಗಲೇ ಬೇರೆ ಐಟಂಗೆ ಬಳಸಲಾಗಿದೆ.',
  'Daily purchase limit reached. Come back tomorrow.': 'ದೈನಂದಿನ ಖರೀದಿ ಮಿತಿ ತಲುಪಿದೆ. ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ.',
  'Only the host can change bot seats.': 'ಹೋಸ್ಟ್ ಮಾತ್ರ ಬಾಟ್ ಸೀಟುಗಳನ್ನು ಬದಲಿಸಬಹುದು.',
  'Start a new pass and play game from the lobby.': 'ಲಾಬಿಯಿಂದ ಹೊಸ ಪಾಸ್ ಮತ್ತು ಪ್ಲೇ ಆಟ ಪ್ರಾರಂಭಿಸಿ.',
  'That notification subscription is not valid.': 'ಆ ಅಧಿಸೂಚನೆ ಸಬ್‌ಸ್ಕ್ರಿಪ್ಶನ್ ಮಾನ್ಯವಲ್ಲ.',
  'API route not found.': 'API ಮಾರ್ಗ ಕಂಡುಬಂದಿಲ್ಲ.',
  'Invalid JSON body.': 'ಅಮಾನ್ಯ JSON ಬಾಡಿ.',
  'Request body is too large.': 'ವಿನಂತಿಯ ಬಾಡಿ ತುಂಬಾ ದೊಡ್ಡದಾಗಿದೆ.',
  'Request origin is not allowed.': 'ವಿನಂತಿಯ ಮೂಲ ಅನುಮತಿಸಲಾಗಿಲ್ಲ.',
  'Client seed must be 32–64 hex characters.': 'ಕ್ಲೈಂಟ್ ಸೀಡ್‌ನಲ್ಲಿ 32–64 ಹೆಕ್ಸ್ ಅಕ್ಷರಗಳಿರಬೇಕು.',
  'Password must be 128 characters or fewer.': 'ಪಾಸ್‌ವರ್ಡ್‌ನಲ್ಲಿ 128 ಅಥವಾ ಅದಕ್ಕಿಂತ ಕಡಿಮೆ ಅಕ್ಷರಗಳಿರಬೇಕು.',
  'You are already in a game.': 'ನೀವು ಈಗಾಗಲೇ ಒಂದು ಆಟದಲ್ಲಿದ್ದೀರಿ.',
  'Could not join the table.': 'ಟೇಬಲ್‌ಗೆ ಸೇರಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
  'You left the game.': 'ನೀವು ಆಟವನ್ನು ಬಿಟ್ಟುಬಿಟ್ಟಿರಿ.',
  'The pass and play game was closed.': 'ಪಾಸ್ ಮತ್ತು ಪ್ಲೇ ಆಟ ಮುಚ್ಚಲಾಗಿದೆ.',
  'The room expired after 30 minutes of waiting.': '30 ನಿಮಿಷಗಳ ಕಾಯುವಿಕೆಯ ನಂತರ ರೂಮ್ ಅವಧಿ ಮುಗಿಯಿತು.',
  'You were offline too long and a bot took over your seat.': 'ನೀವು ತುಂಬಾ ಹೊತ್ತು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ ಮತ್ತು ಒಂದು ಬಾಟ್ ನಿಮ್ಮ ಸೀಟನ್ನು ವಹಿಸಿಕೊಂಡಿದೆ.',
  'You left the game. A bot took over your seat.': 'ನೀವು ಆಟವನ್ನು ಬಿಟ್ಟುಬಿಟ್ಟಿರಿ. ಒಂದು ಬಾಟ್ ನಿಮ್ಮ ಸೀಟನ್ನು ವಹಿಸಿಕೊಂಡಿದೆ.',
  'You timed out {count} times and a bot took over your seat.': 'ನಿಮ್ಮ ಟೈಮ್‌ಔಟ್ {count} ಬಾರಿ ಆಯಿತು ಮತ್ತು ಒಂದು ಬಾಟ್ ನಿಮ್ಮ ಸೀಟನ್ನು ವಹಿಸಿಕೊಂಡಿದೆ.',
  '{message} Your entry stayed in the pot.': '{message} ನಿಮ್ಮ ಎಂಟ್ರಿ ಪಾಟ್‌ನಲ್ಲೇ ಉಳಿಯಿತು.',
  'Reach level {level} to play at the {tier}.': '{tier} ನಲ್ಲಿ ಆಡಲು ಮಟ್ಟ {level} ತಲುಪಿ.',
  'Not enough chips. This emoji costs {cost} chips.': 'ಸಾಕಷ್ಟು ಚಿಪ್ಸ್ ಇಲ್ಲ. ಈ ಎಮೋಜಿಯ ಬೆಲೆ {cost} ಚಿಪ್ಸ್.',
  'This email uses {provider} sign-in. Continue with {provider} instead.': 'ಈ ಇಮೇಲ್ {provider} ಸೈನ್-ಇನ್ ಬಳಸುತ್ತದೆ. ಬದಲಿಗೆ {provider} ಜೊತೆ ಮುಂದುವರಿಸಿ.',
  '{name} is no longer available.': '{name} ಈಗ ಲಭ್ಯವಿಲ್ಲ.',
  '{name} is reconnecting. Wait for them or try again shortly.': '{name} ಮತ್ತೆ ಕನೆಕ್ಟ್ ಆಗುತ್ತಿದ್ದಾರೆ. ಅವರಿಗಾಗಿ ಕಾಯಿರಿ ಅಥವಾ ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  '{name} is already in another game.': '{name} ಈಗಾಗಲೇ ಇನ್ನೊಂದು ಆಟದಲ್ಲಿದ್ದಾರೆ.',
  '{name}: {message}': '{name}: {message}',
  'Your account is suspended until {until} UTC.': 'ನಿಮ್ಮ ಖಾತೆಯನ್ನು {until} UTC ವರೆಗೆ ಸ್ಥಗಿತಗೊಳಿಸಲಾಗಿದೆ.',
  'Your account is suspended until {until} UTC. Reason: {reason}': 'ನಿಮ್ಮ ಖಾತೆಯನ್ನು {until} UTC ವರೆಗೆ ಸ್ಥಗಿತಗೊಳಿಸಲಾಗಿದೆ. ಕಾರಣ: {reason}',
};

export default server;
