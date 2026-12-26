import type { Dict } from '../types';

/** Common server messages shown to players (Tamil). Keys match the server text exactly. */
const server: Dict = {
  'Finish a paid game to earn an ad credit.': 'விளம்பர கிரெடிட் பெற ஒரு கட்டண விளையாட்டை முடிக்கவும்.',
  'Your session has expired.': 'உங்கள் அமர்வு காலாவதியானது.',
  'Your session has expired. Please reload the app.': 'உங்கள் அமர்வு காலாவதியானது. ஆப்பை மீளேற்றவும்.',
  'Too many requests. Please wait a moment.': 'அதிக கோரிக்கைகள். சிறிது காத்திருக்கவும்.',
  'Too many actions. Please slow down.': 'அதிக செயல்கள். சிறிது மெதுவாகவும்.',
  'Finish your current game first.': 'முதலில் உங்கள் தற்போதைய ஆட்டத்தை முடிக்கவும்.',
  'No active game.': 'செயலில் உள்ள ஆட்டம் இல்லை.',
  'That table does not exist.': 'அந்த டேபிள் இல்லை.',
  'That table no longer exists.': 'அந்த டேபிள் இப்போது இல்லை.',
  'That table is filling. Try again in a moment.': 'அந்த டேபிள் நிரம்பி வருகிறது. சிறிது நேரத்தில் மீண்டும் முயற்சிக்கவும்.',
  'You are not seated at this table.': 'நீங்கள் இந்த டேபிளில் அமரவில்லை.',
  'It is not your turn.': 'இப்போது உங்கள் முறை இல்லை.',
  'Not enough chips for this table. Top up in the Coin Shop.':
    'இந்த டேபிளுக்கு போதுமான சிப்ஸ் இல்லை. காயின் கடையில் டாப்-அப் செய்யவும்.',
  'Not enough chips. Visit the Coin Shop to top up.': 'போதுமான சிப்ஸ் இல்லை. டாப்-அப் செய்ய காயின் கடைக்குச் செல்லவும்.',
  'One message at a time.': 'ஒரு நேரத்தில் ஒரு செய்தி.',
  'Profile not found.': 'சுயவிவரம் கிடைக்கவில்லை.',
  'That account could not be found.': 'அந்தக் கணக்கைக் கண்டுபிடிக்க முடியவில்லை.',
  'The adverts were not watched in full. Please watch both to the end.':
    'விளம்பரங்கள் முழுமையாகப் பார்க்கப்படவில்லை. இரண்டையும் இறுதி வரை பார்க்கவும்.',
  'This ad session has ended. Please start again.': 'இந்த விளம்பர அமர்வு முடிந்தது. மீண்டும் தொடங்கவும்.',
  'Too many ad sessions. Please wait a moment.': 'அதிக விளம்பர அமர்வுகள். சிறிது காத்திருக்கவும்.',
  'This room is full.': 'இந்த அறை நிரம்பியுள்ளது.',
  'The room is already full.': 'அறை ஏற்கெனவே நிரம்பியுள்ளது.',
  'Too many open rooms right now. Try again shortly.': 'இப்போது அதிக அறைகள் திறந்துள்ளன. சிறிது நேரத்தில் மீண்டும் முயற்சிக்கவும்.',
  'Too many rooms created. Please wait a few minutes.': 'அதிக அறைகள் உருவாக்கப்பட்டன. சில நிமிடங்கள் காத்திருக்கவும்.',
  'You are not in a room.': 'நீங்கள் எந்த அறையிலும் இல்லை.',
  'You already earned today’s extra spin. Come back tomorrow.':
    'இன்றைய கூடுதல் சுற்றை ஏற்கெனவே பெற்றுவிட்டீர்கள். நாளை மீண்டும் வாருங்கள்.',
  "You already spun today's wheel. Come back tomorrow.":
    'இன்றைய சக்கரத்தை ஏற்கெனவே சுற்றிவிட்டீர்கள். நாளை மீண்டும் வாருங்கள்.',
  'You reached today’s ad reward limit. Come back tomorrow.':
    'இன்றைய விளம்பர வெகுமதி வரம்பை எட்டிவிட்டீர்கள். நாளை மீண்டும் வாருங்கள்.',
  'Today’s login reward is already claimed. Come back tomorrow.':
    'இன்றைய உள்நுழைவு வெகுமதி ஏற்கெனவே பெறப்பட்டது. நாளை மீண்டும் வாருங்கள்.',
  'Add a friend or a bot before you start.': 'தொடங்குவதற்கு முன் ஒரு நண்பரையோ பாட்டையோ சேர்க்கவும்.',
  'Bots cannot be added as friends.': 'பாட்களை நண்பர்களாகச் சேர்க்க முடியாது.',
  'Bots cannot be blocked.': 'பாட்களைத் தடுக்க முடியாது.',
  'Choose to accept or decline.': 'ஏற்பதா அல்லது நிராகரிப்பதா எனத் தேர்ந்தெடுக்கவும்.',
  'Could not set up the rematch. Try again.': 'மறு ஆட்டத்தை அமைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
  'Enter a room code.': 'அறை குறியீட்டை உள்ளிடவும்.',
  'Enter a valid 16-character recovery code.': 'செல்லுபடியாகும் 16 எழுத்து மீட்புக் குறியீட்டை உள்ளிடவும்.',
  'Enter a valid email address.': 'செல்லுபடியாகும் மின்னஞ்சலை உள்ளிடவும்.',
  'Email or password is not correct.': 'மின்னஞ்சல் அல்லது கடவுச்சொல் சரியில்லை.',
  'An account already exists for this email. Sign in instead.':
    'இந்த மின்னஞ்சலுக்கு ஏற்கெனவே கணக்கு உள்ளது. அதற்கு பதிலாக உள்நுழையவும்.',
  'No move is open right now.': 'இப்போது எந்த நடவடிக்கையும் கிடைக்கவில்லை.',
  'Only the host can add bots.': 'ஹோஸ்ட் மட்டுமே பாட்களைச் சேர்க்க முடியும்.',
  'Only the host can start the game.': 'ஹோஸ்ட் மட்டுமே ஆட்டத்தைத் தொடங்க முடியும்.',
  'Pick another player first.': 'முதலில் வேறொரு வீரரைத் தேர்ந்தெடுக்கவும்.',
  'Please wait a moment before your next purchase.': 'அடுத்த வாங்குதலுக்கு முன் சிறிது காத்திருக்கவும்.',
  'Reconnect before you move.': 'நகர்த்துவதற்கு முன் மீண்டும் இணைக்கவும்.',
  'Reconnect before you roll.': 'உருட்டுவதற்கு முன் மீண்டும் இணைக்கவும்.',
  'Room not found. Check the code and try again.': 'அறை கிடைக்கவில்லை. குறியீட்டைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
  'That chip pack does not exist.': 'அந்த சிப் பேக் இல்லை.',
  'That emoji is not available.': 'அந்த எமோஜி கிடைக்கவில்லை.',
  'That friend request is no longer available.': 'அந்த நண்பர் கோரிக்கை இப்போது கிடைக்கவில்லை.',
  'That game is not active.': 'அந்த ஆட்டம் செயலில் இல்லை.',
  'That player is not at your table.': 'அந்த வீரர் உங்கள் டேபிளில் இல்லை.',
  'That recovery code is not valid.': 'அந்த மீட்புக் குறியீடு செல்லுபடியாகாது.',
  'That token cannot move.': 'அந்தக் காயை நகர்த்த முடியாது.',
  'This game has ended.': 'இந்த ஆட்டம் முடிந்துவிட்டது.',
  'This player cannot receive friend requests right now.': 'இந்த வீரர் இப்போது நண்பர் கோரிக்கைகளைப் பெற முடியாது.',
  'Too many account attempts. Please wait a few minutes and try again.':
    'கணக்கில் அதிக முயற்சிகள். சில நிமிடங்கள் காத்திருந்து மீண்டும் முயற்சிக்கவும்.',
  'Too many new sessions from this connection. Please try again later.':
    'இந்த இணைப்பிலிருந்து அதிக புதிய அமர்வுகள். பிறகு மீண்டும் முயற்சிக்கவும்.',
  'Too many purchases. Please wait before trying again.': 'அதிக வாங்குதல்கள். மீண்டும் முயற்சிக்கும் முன் காத்திருக்கவும்.',
  'Too many reports. Please wait before reporting again.': 'அதிக புகார்கள். மீண்டும் புகார் அளிக்கும் முன் காத்திருக்கவும்.',
  'Too many sign-in attempts. Please wait a few minutes and try again.':
    'அதிக உள்நுழைவு முயற்சிகள். சில நிமிடங்கள் காத்திருந்து மீண்டும் முயற்சிக்கவும்.',
  'Too many sign-in attempts. Try again later.': 'அதிக உள்நுழைவு முயற்சிகள். பிறகு மீண்டும் முயற்சிக்கவும்.',
  'Too many sign-in attempts for this email. Please wait a few minutes.':
    'இந்த மின்னஞ்சலுக்கு அதிக உள்நுழைவு முயற்சிகள். சில நிமிடங்கள் காத்திருக்கவும்.',
  'Too many recovery attempts. Please wait an hour.': 'அதிக மீட்பு முயற்சிகள். ஒரு மணி நேரம் காத்திருக்கவும்.',
  'Too many recovery codes created. Please wait an hour.': 'அதிக மீட்புக் குறியீடுகள் உருவாக்கப்பட்டன. ஒரு மணி நேரம் காத்திருக்கவும்.',
  'Too many Google sign-in attempts. Please wait a few minutes.': 'அதிக Google உள்நுழைவு முயற்சிகள். சில நிமிடங்கள் காத்திருக்கவும்.',
  'Too many Microsoft sign-in attempts. Please wait a few minutes.': 'அதிக Microsoft உள்நுழைவு முயற்சிகள். சில நிமிடங்கள் காத்திருக்கவும்.',
  'Google sign-in expired. Please try again.': 'Google உள்நுழைவு காலாவதியானது. மீண்டும் முயற்சிக்கவும்.',
  'Microsoft sign-in expired. Please try again.': 'Microsoft உள்நுழைவு காலாவதியானது. மீண்டும் முயற்சிக்கவும்.',
  'Unblock this player before adding them as a friend.': 'நண்பராகச் சேர்ப்பதற்கு முன் இந்த வீரரின் தடையை நீக்கவும்.',
  'You already have this item.': 'இந்தப் பொருள் ஏற்கெனவே உங்களிடம் உள்ளது.',
  'You can add players from your current table.': 'உங்கள் தற்போதைய டேபிளின் வீரர்களை மட்டுமே சேர்க்க முடியும்.',
  'You can only block players from your current table.': 'உங்கள் தற்போதைய டேபிளின் வீரர்களை மட்டுமே தடுக்க முடியும்.',
  'You can only report players from your current table.': 'உங்கள் தற்போதைய டேபிளின் வீரர்களை மட்டுமே புகார் செய்ய முடியும்.',
  'You cannot add yourself.': 'உங்களை நீங்களே சேர்க்க முடியாது.',
  'You cannot block yourself.': 'உங்களை நீங்களே தடுக்க முடியாது.',
  'You cannot roll right now.': 'இப்போது உருட்ட முடியாது.',
  'You have no Mega spins left. Get three more from the Mega Wheel offer.':
    'உங்களிடம் மெகா ஸ்பின் மீதம் இல்லை. மெகா சக்கர சலுகையில் மேலும் மூன்று பெறுங்கள்.',
  'Your account already has unlimited spins.': 'உங்கள் கணக்கில் ஏற்கெனவே வரம்பற்ற சுற்றுகள் உள்ளன.',
  'This account already has an email. Sign out first to use another email.':
    'இந்தக் கணக்கில் ஏற்கெனவே மின்னஞ்சல் உள்ளது. வேறு மின்னஞ்சலைப் பயன்படுத்த முதலில் வெளியேறவும்.',
  'This is already a guest account.': 'இது ஏற்கெனவே விருந்தினர் கணக்கு.',
  'This item is still locked.': 'இந்தப் பொருள் இன்னும் பூட்டப்பட்டுள்ளது.',
  'This item cannot be bought with chips.': 'இந்தப் பொருளை சிப்ஸால் வாங்க முடியாது.',
  'That item is not in the store.': 'அந்தப் பொருள் கடையில் இல்லை.',
  'That item cannot go in this slot.': 'அந்தப் பொருள் இந்த இடத்தில் பொருந்தாது.',
  'The Vault opens after any chip purchase. Buy a chip pack to unlock it.':
    'எந்த சிப் வாங்கினாலும் வால்ட் திறக்கும். திறக்க ஒரு சிப் பேக் வாங்கவும்.',
  'There are no free seats.': 'காலி இடங்கள் இல்லை.',
  'You were not in that private game.': 'நீங்கள் அந்த தனிப்பட்ட ஆட்டத்தில் இல்லை.',
  'That private game is no longer open for a rematch.':
    'அந்த தனிப்பட்ட ஆட்டம் இப்போது மறு ஆட்டத்திற்குத் திறந்திருக்கவில்லை.',
  'This room has an unknown table.': 'இந்த அறையில் அறியப்படாத டேபிள் உள்ளது.',
  'Unknown item slot.': 'அறியப்படாத பொருள் இடம்.',
  'Chip packs are not on sale right now.': 'சிப் பேக்குகள் இப்போது விற்பனையில் இல்லை.',
  'That username is already taken.': 'அந்தப் பயனர்பெயர் ஏற்கெனவே பயன்பாட்டில் உள்ளது.',
  'Username or password is not valid.': 'பயனர்பெயர் அல்லது கடவுச்சொல் செல்லுபடியாகாது.',
  'Invalid purchase request id.': 'செல்லாத வாங்குதல் கோரிக்கை ஐடி.',
  'This purchase request was already used for another item.':
    'இந்த வாங்குதல் கோரிக்கை ஏற்கெனவே வேறொரு பொருளுக்குப் பயன்படுத்தப்பட்டது.',
  'Daily purchase limit reached. Come back tomorrow.': 'தினசரி வாங்குதல் வரம்பை எட்டிவிட்டீர்கள். நாளை மீண்டும் வாருங்கள்.',
  'Only the host can change bot seats.': 'பாட் இடங்களை ஹோஸ்ட் மட்டுமே மாற்ற முடியும்.',
  'Start a new pass and play game from the lobby.': 'லாபியிலிருந்து புதிய பாஸ் அண்ட் பிளே ஆட்டத்தைத் தொடங்குங்கள்.',
  'That notification subscription is not valid.': 'அந்த அறிவிப்புச் சந்தா செல்லுபடியாகாது.'
};

export default server;
