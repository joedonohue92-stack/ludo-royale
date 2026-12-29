import type { Dict } from '../types';

/** Profile screen (Tamil). */
const dict: Dict = {
  'Each player starts with four tokens in their yard.':
    'ஒவ்வொரு வீரரும் தங்கள் தளத்தில் நான்கு காய்களுடன் தொடங்குவார்கள்.',
  'Roll a 6 to move a token onto your coloured start square.':
    'உங்கள் நிறத் தொடக்கக் கட்டத்தில் ஒரு காயை நகர்த்த பகடையில் 6 உருட்டுங்கள்.',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.':
    'பகடையில் விழுந்த எண்ணிக்கையே கடிகாரச் சுற்றுப் படி நகரவும். காய்கள் ஒரே கட்டத்தைப் பகிரலாம்; தடுப்புகள் கிடையாது.',
  'Land on an opponent on a normal square to send them back to their yard.':
    'சாதாரண கட்டத்தில் எதிராளி மேல் விழுந்தால் அவரை அவரது தளத்துக்குத் திருப்பி அனுப்புங்கள்.',
  'Start squares and star squares are safe. No token can be captured there.':
    'தொடக்கக் கட்டங்களும் நட்சத்திரக் கட்டங்களும் பாதுகாப்பானவை. அங்கே எந்தக் காயையும் கேப்சர் செய்ய முடியாது.',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.':
    '6, ஒரு கேப்சர் அல்லது ஒரு காய் வீட்டை அடைவது ஆகியவை மேலும் ஒரு உருட்டலைத் தரும். தொடர்ச்சியாக மூன்று 6கள் வந்தால் முறை மாறும்.',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.':
    'உருட்ட 10 விநாடிகளும் நகர்வைத் தேர்ந்தெடுக்க 10 விநாடிகளும் உண்டு. நேரம் முடிந்தால் ஆட்டம் உங்களுக்காகச் செயல்படும். {max} முறை நேரம் முடிந்த பிறகு, அடுத்த முறை நீங்கள் ஆட்டத்திலிருந்து வெளியேற்றப்பட்டு ஒரு பாட் பொறுப்பேற்கும். பாஸ் அண்ட் பிளே மற்றும் ஒரே ஒரு மனிதர் மட்டுமே உள்ள பாட் மேசைகளில் முறை நேரக் கணக்கு இல்லை.',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':
    'இணைப்பு துண்டிக்கப்பட்டால், ஆட்டோ-பிளே உங்கள் முறைகளை நடத்தும், மீண்டும் இணைய சுமார் 90 விநாடிகள் உங்கள் இடம் காத்திருக்கும். நேரத்திற்கு திரும்பவில்லை என்றால் ஒரு பாட் உங்கள் இடத்தைப் பொறுப்பேற்கும், உங்கள் நுழைவுக் கட்டணம் பரிசுத் தொகையில் இருக்கும்.',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':
    'தன் நான்கு காய்களையும் முதலில் வீட்டுக்குக் கொண்டு வரும் வீரர் முதல் இடத்தையும் பரிசையும் பெறுவார். இரண்டாவது வீரர் முடிக்கும் வரை ஆட்டம் தொடரும்; இரண்டாம் இடம் நுழைவுக் கட்டணத்தைத் திரும்பப் பெறும்.',

  '{name} removed from friends.': '{name} நண்பர்களிலிருந்து நீக்கப்பட்டார்.',
  'Could not remove friend.': 'நண்பரை நீக்க முடியவில்லை.',
  '{name} is now your friend.': '{name} இப்போது உங்கள் நண்பர்.',
  'Request from {name} declined.': '{name} அனுப்பிய கோரிக்கை நிராகரிக்கப்பட்டது.',
  'Could not answer the friend request.': 'நண்பர் கோரிக்கைக்குப் பதிலளிக்க முடியவில்லை.',
  'Request to {name} cancelled.': '{name}க்கு அனுப்பிய கோரிக்கை ரத்து செய்யப்பட்டது.',
  'Could not cancel the request.': 'கோரிக்கையை ரத்து செய்ய முடியவில்லை.',
  'Could not unblock player.': 'வீரரை அன்பிளாக் செய்ய முடியவில்லை.',
  '{name} unblocked.': '{name} அன்பிளாக் செய்யப்பட்டார்.',
  'Could not create a recovery code.': 'மீட்புக் கோடை உருவாக்க முடியவில்லை.',
  'Recovery code copied.': 'மீட்புக் கோடு நகலெடுக்கப்பட்டது.',
  'Select the code and copy it by hand.': 'கோடைத் தேர்ந்தெடுத்து கையால் நகலெடுக்கவும்.',
  'Enter your recovery code.': 'உங்கள் மீட்புக் கோடை உள்ளிடவும்.',
  'Could not restore that account.': 'அந்தக் கணக்கை மீட்டெடுக்க முடியவில்லை.',
  'Your data file was downloaded.': 'உங்கள் தரவு கோப்பு பதிவிறக்கப்பட்டது.',
  'Could not export your data.': 'உங்கள் தரவை ஏற்றுமதி செய்ய முடியவில்லை.',
  'Enter your email address.': 'உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
  'Use at least 8 characters for your password.': 'கடவுச்சொல்லில் குறைந்தது 8 எழுத்துகளைப் பயன்படுத்தவும்.',
  'Account created. Your progress is saved.': 'கணக்கு உருவாக்கப்பட்டது. உங்கள் முன்னேற்றம் சேமிக்கப்பட்டது.',
  'Signed in.': 'உள்நுழைந்துவிட்டீர்கள்.',
  'Could not continue.': 'தொடர முடியவில்லை.',
  'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.':
    'இந்த சர்வரில் Google உள்நுழைவு இன்னும் அமைக்கப்படவில்லை. GOOGLE_CLIENT_ID மற்றும் GOOGLE_CLIENT_SECRET ஐச் சேர்க்கவும்.',
  'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.':
    'இந்த சர்வரில் Microsoft உள்நுழைவு இன்னும் அமைக்கப்படவில்லை. MICROSOFT_CLIENT_ID மற்றும் MICROSOFT_CLIENT_SECRET ஐச் சேர்க்கவும்.',
  'Could not start {provider} sign-in.': '{provider} உள்நுழைவைத் தொடங்க முடியவில்லை.',
  'Signed out. You are now playing as a guest.': 'வெளியேறிவிட்டீர்கள். இப்போது விருந்தினராக விளையாடுகிறீர்கள்.',
  'Could not sign out.': 'வெளியேற முடியவில்லை.',
  'Could not delete your account.': 'உங்கள் கணக்கை நீக்க முடியவில்லை.',
  'Display name updated.': 'காட்சிப் பெயர் புதுப்பிக்கப்பட்டது.',
  'Could not update your name.': 'உங்கள் பெயரைப் புதுப்பிக்க முடியவில்லை.',

  'Account suspended': 'கணக்கு இடைநிறுத்தப்பட்டது',
  'You cannot join tables or use chat until': 'இதுவரை டேபிள்களில் சேரவோ அரட்டையைப் பயன்படுத்தவோ முடியாது:',
  'Reason: {reason}.': 'காரணம்: {reason}.',
  'MEMBER SINCE {date}': 'உறுப்பினரான நாள் {date}',
  'Change name': 'பெயரை மாற்று',
  'PLAYER LEVEL': 'வீரர் நிலை',
  'Top level reached': 'உயர்ந்த நிலையை அடைந்துவிட்டீர்கள்',
  '{xp} XP to reach level {level}': 'லெவல் {level}ஐ அடைய {xp} XP',
  'Next unlock: {name}': 'அடுத்த அன்லாக்: {name}',
  'Keep rolling to climb the ranks.': 'தரவரிசையில் ஏற பகடையை உருட்டிக்கொண்டே இருங்கள்.',
  'Reach level {level} to earn +{amount} chips.': '+{amount} சிப்ஸ் பெற லெவல் {level}ஐ அடையுங்கள்.',
  'YOUR ACCOUNT': 'உங்கள் கணக்கு',
  'Signed in': 'உள்நுழைந்துள்ளது',
  'Playing as a guest': 'விருந்தினராக விளையாடுகிறீர்கள்',
  'Google linked': 'Google இணைக்கப்பட்டது',
  'Microsoft linked': 'Microsoft இணைக்கப்பட்டது',
  'Email + password': 'மின்னஞ்சல் + கடவுச்சொல்',
  'Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.':
    'உங்கள் சிப்ஸ், லெவல் மற்றும் நண்பர்களை எந்த சாதனத்திலும் வைத்திருக்க எந்த மின்னஞ்சல் முகவரியையும் சேர்க்கவும். Gmail, Outlook, Yahoo, iCloud மற்றும் பிற வழங்குநர்கள் அனைத்தும் வேலை செய்யும். உங்கள் விருந்தினர் முன்னேற்றம் உங்களுடனேயே இருக்கும்.',
  'Signing out…': 'வெளியேறுகிறது…',
  'Sign out': 'வெளியேறு',
  'Create account or sign in': 'கணக்கை உருவாக்கு அல்லது உள்நுழை',
  'Your stats': 'உங்கள் புள்ளிவிவரங்கள்',
  'Games played': 'விளையாடிய ஆட்டங்கள்',
  Wins: 'வெற்றிகள்',
  'Win rate': 'வெற்றி விகிதம்',
  'Chips won': 'வென்ற சிப்ஸ்',
  'Best win streak': 'சிறந்த வெற்றித் தொடர்',
  'Tokens captured': 'கேப்சர் செய்த காய்கள்',
  'YOUR CIRCLE': 'உங்கள் வட்டம்',
  Friends: 'நண்பர்கள்',
  '{count} added': '{count} சேர்க்கப்பட்டனர்',
  'None yet': 'இன்னும் யாரும் இல்லை',
  'Friend requests': 'நண்பர் கோரிக்கைகள்',
  'Friend requests · {count} waiting': 'நண்பர் கோரிக்கைகள் · {count} காத்திருக்கின்றன',
  'Level {level} · wants to be your friend': 'லெவல் {level} · உங்கள் நண்பராக விரும்புகிறார்',
  'Accept friend request from {name}': '{name} அனுப்பிய நண்பர் கோரிக்கையை ஏற்றுக்கொள்',
  Accept: 'ஏற்றுக்கொள்',
  'Decline friend request from {name}': '{name} அனுப்பிய நண்பர் கோரிக்கையை நிராகரி',
  Decline: 'நிராகரி',
  'Remove {name} from friends': '{name} ஐ நண்பர்களிலிருந்து நீக்கு',
  'Removing…': 'நீக்குகிறது…',
  Remove: 'நீக்கு',
  'No friends yet. Tap a player’s picture at a table, then choose':
    'இன்னும் நண்பர்கள் இல்லை. டேபிளில் ஒரு வீரரின் படத்தைத் தட்டி, பிறகு தேர்ந்தெடுங்கள்:',
  'Add friend': 'நண்பராகச் சேர்',
  'They get a request to accept or decline here.':
    'இங்கே ஏற்றுக்கொள்ள அல்லது நிராகரிக்க அவர்களுக்கு ஒரு கோரிக்கை செல்லும்.',
  'Sent friend requests': 'அனுப்பிய நண்பர் கோரிக்கைகள்',
  'Waiting for an answer': 'பதிலுக்குக் காத்திருக்கிறது',
  'Request sent': 'கோரிக்கை அனுப்பப்பட்டது',
  'Cancel friend request to {name}': '{name}க்கான நண்பர் கோரிக்கையை ரத்து செய்',
  'Cancelling…': 'ரத்து செய்கிறது…',
  MODERATION: 'மேற்பார்வை',
  'Blocked players': 'பிளாக் செய்யப்பட்ட வீரர்கள்',
  '{count} blocked': '{count} பிளாக் செய்யப்பட்டனர்',
  'Chat hidden at your tables': 'உங்கள் டேபிள்களில் அரட்டை மறைக்கப்படும்',
  'Unblock {name}': '{name} ஐ அன்பிளாக் செய்',
  'Unblocking…': 'அன்பிளாக் செய்கிறது…',
  Unblock: 'அன்பிளாக்',
  'YOUR LOOK': 'உங்கள் தோற்றம்',
  'At the table': 'டேபிளில்',
  Boutique: 'புட்டீக்',
  Board: 'பலகை',
  Dice: 'பகடை',
  Avatar: 'அவதாரம்',
  'Sound effects': 'ஒலி விளைவுகள்',
  'Dice, captures and wins.': 'பகடை, கேப்சர்கள் மற்றும் வெற்றிகள்.',
  'Back up account': 'கணக்கைக் காப்புப் பிரதி எடு',
  'Recovery code is set. Create a new one to replace it.':
    'மீட்புக் கோடு அமைக்கப்பட்டுள்ளது. மாற்ற புதியதை உருவாக்கவும்.',
  'Create a recovery code to open this profile on another device.':
    'இந்த சுயவிவரத்தை வேறு சாதனத்தில் திறக்க ஒரு மீட்புக் கோடை உருவாக்கவும்.',
  'Restore account': 'கணக்கை மீட்டெடு',
  'Have a recovery code? Move that account to this device.':
    'மீட்புக் கோடு உள்ளதா? அந்தக் கணக்கை இந்தச் சாதனத்திற்கு மாற்றவும்.',
  'Download my data': 'என் தரவைப் பதிவிறக்கு',
  'Preparing your file…': 'உங்கள் கோப்பு தயாராகிறது…',
  'Get a JSON copy of your profile and game history.':
    'உங்கள் சுயவிவரம் மற்றும் ஆட்ட வரலாற்றின் JSON நகலைப் பெறுங்கள்.',
  'Dice fairness': 'பகடை நேர்மை',
  'Reveal seeds and verify every roll from your past games.':
    'சீட்களை வெளிப்படுத்தி உங்கள் கடந்த ஆட்டங்களின் ஒவ்வொரு உருட்டலையும் சரிபார்க்கவும்.',
  'Privacy Policy': 'தனியுரிமைக் கொள்கை',
  'What we store, why we store it, and how to delete it.':
    'நாங்கள் எதைச் சேமிக்கிறோம், ஏன் சேமிக்கிறோம், எப்படி நீக்குவது.',
  'Terms of Use': 'பயன்பாட்டு விதிமுறைகள்',
  'Free-play rules, fair play and purchase terms.':
    'இலவச விளையாட்டு விதிகள், நேர்மையான விளையாட்டு மற்றும் கொள்முதல் விதிமுறைகள்.',
  'Play chips only': 'விளையாட்டு சிப்ஸ் மட்டும்',
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'சிப்ஸுக்கு பண மதிப்பு இல்லை, பணமாக மாற்ற முடியாது. போனஸ் பிரேக்குகள் விளையாட்டைத் தடுக்காது.',
  'Delete account': 'கணக்கை நீக்கு',
  'Erase your profile, stats, friends, sign-in details and purchase history.':
    'உங்கள் சுயவிவரம், புள்ளிவிவரங்கள், நண்பர்கள், உள்நுழைவு விவரங்கள் மற்றும் கொள்முதல் வரலாற்றை அழிக்கும்.',
  'HOUSE RULES': 'வீட்டு விதிகள்',
  'How to play': 'எப்படி விளையாடுவது',
  'PRIVACY POLICY': 'தனியுரிமைக் கொள்கை',
  'TERMS OF USE': 'பயன்பாட்டு விதிமுறைகள்',

  'Free-play rules and fair play.': 'இலவச விளையாட்டு விதிகள் மற்றும் நேர்மையான விளையாட்டு.',
  'Erase your profile, stats, friends and sign-in details.':
    'உங்கள் சுயவிவரம், புள்ளிவிவரங்கள், நண்பர்கள் மற்றும் உள்நுழைவு விவரங்களை அழிக்கும்.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.':
    'Ludo Lotus இந்தச் சாதனத்தில் சேமிக்கப்படும் விருந்தினர் கணக்கைப் பயன்படுத்துகிறது, அல்லது நீங்கள் சேர்க்க விரும்பும் மின்னஞ்சல் முகவரியுடன் கூடிய கணக்கைப் பயன்படுத்துகிறது. சீரற்ற கணக்கு ஐடி, உங்கள் காட்சிப் பெயர், ஆட்டப் புள்ளிவிவரங்கள், நண்பர்கள், பிளாக் செய்யப்பட்ட வீரர்கள், சிப்ஸ், அலங்காரப் பொருட்கள், தினசரி பரிசு நிலை மற்றும் பகடை நேர்மை வரலாற்றை நாங்கள் வைத்திருக்கிறோம்.',
  'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus என்பது இலவச, விளையாட்டு சிப்ஸ் மட்டும் கொண்ட ஆட்டம். சிப்ஸ் மற்றும் அலங்காரப் பொருட்களுக்கு பண மதிப்பு இல்லை, பணத்துக்கு மாற்ற முடியாது. விருந்தினராக விளையாடலாம் அல்லது உங்கள் முன்னேற்றத்தைப் பாதுகாக்க மின்னஞ்சல், Google உள்நுழைவு அல்லது Microsoft உள்நுழைவைச் சேர்க்கலாம்.',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.':
    'இது உங்கள் சுயவிவரம், புள்ளிவிவரங்கள், சிப்ஸ், அலங்காரப் பொருட்கள், நண்பர்கள், பிளாக் பட்டியல் மற்றும் உள்நுழைவு விவரங்களை அழிக்கும். இதைத் திரும்பப் பெற முடியாது. நீங்கள் இருக்கும் எந்த ஆட்டமும் உங்கள் இடத்தை ஒரு பாட்டுக்குக் கொடுக்கும்.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.':
    'Ludo Lotus இந்தச் சாதனத்தில் சேமிக்கப்படும் விருந்தினர் கணக்கைப் பயன்படுத்துகிறது, அல்லது நீங்கள் சேர்க்க விரும்பும் மின்னஞ்சல் முகவரியுடன் கூடிய கணக்கைப் பயன்படுத்துகிறது. சீரற்ற கணக்கு ஐடி, உங்கள் காட்சிப் பெயர், ஆட்டப் புள்ளிவிவரங்கள், நண்பர்கள், பிளாக் செய்யப்பட்ட வீரர்கள், சிப்ஸ், அலங்காரப் பொருட்கள், தினசரி பரிசு நிலை, பகடை நேர்மை வரலாறு மற்றும் கொள்முதல் பதிவுகளை நாங்கள் வைத்திருக்கிறோம்.',
  'If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.':
    'நீங்கள் மின்னஞ்சல் சேர்த்தால் அல்லது Google அல்லது Microsoft உள்நுழைவைப் பயன்படுத்தினால், உங்கள் மின்னஞ்சல் முகவரியையும், உங்கள் கடவுச்சொல்லின் ஒருவழி ஹாஷையோ அல்லது உங்கள் Google அல்லது Microsoft கணக்கு ஐடியையோ நாங்கள் வைத்திருக்கிறோம். ஆட்டம் நடக்கும்போது டேபிள் அரட்டையையும், பாதுகாப்புக்காக மேற்பார்வைப் புகார்களையும் வைத்திருக்கிறோம். உங்கள் உண்மையான பெயர், தொலைபேசி எண் அல்லது கார்டு விவரங்களை நாங்கள் சேகரிக்கவில்லை.',
  'Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.':
    'தரவு ஆட்டத்தை நடத்த, விளையாட்டை நேர்மையாக வைக்க மற்றும் துஷ்பிரயோகத்தைக் கையாள மட்டுமே பயன்படுத்தப்படுகிறது. தனிப்பட்ட தரவை நாங்கள் விற்கவில்லை. உங்கள் நண்பர் பட்டியலில் உள்ளவர்களை எப்போது வேண்டுமானாலும் நீக்கலாம், இந்தத் திரையிலிருந்து உங்கள் முழுக் கணக்கையும் நீக்கலாம்.',
  'Questions about your data can be sent to': 'உங்கள் தரவு பற்றிய கேள்விகளை இவர்களுக்கு அனுப்பலாம்:',
  'the support contact listed in the app': 'ஆப்பில் உள்ள ஆதரவுத் தொடர்பு',
  'This is a play-chips-only game.': 'இது விளையாட்டு சிப்ஸ் மட்டும் கொண்ட ஆட்டம்.',
  'Open the full Privacy Policy': 'முழு தனியுரிமைக் கொள்கையைத் திற',
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus என்பது இலவச, விளையாட்டு சிப்ஸ் மட்டும் கொண்ட ஆட்டம். சிப்ஸ், அலங்காரப் பொருட்கள் மற்றும் தாமரைத் தோட்டப் பொருட்களுக்கு பண மதிப்பு இல்லை, பணத்துக்கு மாற்ற முடியாது. விருந்தினராக விளையாடலாம் அல்லது உங்கள் முன்னேற்றத்தைப் பாதுகாக்க மின்னஞ்சல், Google உள்நுழைவு அல்லது Microsoft உள்நுழைவைச் சேர்க்கலாம்.',
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':
    'நேர்மையாக விளையாடுங்கள். பாட்கள், ஸ்கிரிப்ட்கள், டேபிள்களைச் சுரண்ட பல கணக்குகள் அல்லது துஷ்பிரயோக அரட்டையைப் பயன்படுத்த வேண்டாம். விதிகளை உடைக்கும் வீரர்களை விலக்கலாம். நேரம் முடிவதும் இணைப்பு துண்டிப்பதும் ஆட்ட விதிகளின்படி: தொடர்ச்சியாக பல முறை நேரம் முடிந்த பிறகு அல்லது மீண்டும் இணையும் காலம் முடிந்த பிறகு, ஒரு பாட் இடத்தை முடிக்கும், நுழைவுக் கட்டணம் பரிசுத் தொகையில் இருக்கும்.',
  'Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.':
    'பகடை உருட்டல்கள் முன்பே ஒப்புக்கொள்ளப்பட்ட சர்வர் சீட் மற்றும் பொதுவான கிளையண்ட் சீட்டைப் பயன்படுத்துகின்றன. கடந்த ஒவ்வொரு உருட்டலையும் பகடை நேர்மையில் சரிபார்க்கலாம். ஆட்டம் அப்படியே வழங்கப்படுகிறது; இடையறாத சேவை அல்லது குறிப்பிட்ட முடிவுக்கு எந்த உத்தரவாதமும் இல்லை.',
  'Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.':
    'சிப் பேக் விலைகளும் கட்டண முறையும் நீங்கள் செலுத்துவதற்கு முன் காட்டப்படும். சட்டம் திருப்பிச் செலுத்தக் கோரும் சந்தர்ப்பங்களைத் தவிர, சிப்ஸ் மற்றும் அலங்காரப் பொருட்களின் கொள்முதல்கள் இறுதியானவை. அலங்காரப் பொருட்களுக்கு பண மதிப்பு இல்லை.',
  'We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to':
    'இந்த விதிகளை உடைக்கும் கணக்குகளை இடைநிறுத்தலாம். இடைநிறுத்தப்பட்ட வீரர் டேபிள்களில் சேரவோ அரட்டையைப் பயன்படுத்தவோ முடியாது. கேள்விகளை இவர்களுக்கு அனுப்பலாம்:',
  'Open the full Terms of Use': 'முழு பயன்பாட்டு விதிமுறைகளைத் திற',

  'DELETE ACCOUNT': 'கணக்கை நீக்கு',
  'Delete this account?': 'இந்தக் கணக்கை நீக்கவா?',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.':
    'இது உங்கள் சுயவிவரம், புள்ளிவிவரங்கள், சிப்ஸ், அலங்காரப் பொருட்கள், நண்பர்கள், பிளாக் பட்டியல், உள்நுழைவு விவரங்கள் மற்றும் கொள்முதல் வரலாற்றை அழிக்கும். இதைத் திரும்பப் பெற முடியாது. நீங்கள் இருக்கும் எந்த ஆட்டமும் ரூமும் உங்கள் இடத்தை ஒரு பாட்டுக்குக் கொடுக்கும்.',
  'Keep account': 'கணக்கை வைத்திரு',
  'Deleting…': 'நீக்குகிறது…',
  'Delete for good': 'நிரந்தரமாக நீக்கு',
  'ACCOUNT RECOVERY': 'கணக்கு மீட்பு',
  'Back up this account': 'இந்தக் கணக்கைக் காப்புப் பிரதி எடு',
  'A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.':
    'மீட்புக் கோடு இந்த சுயவிவரத்தை வேறு சாதனத்தில் திறக்க உதவும். இதை ரகசியமாக வைத்திருங்கள்: கோடு உள்ள யாரும் இந்தக் கணக்கைக் கைப்பற்றலாம். புதிய கோடை உருவாக்கினால் பழையது மாற்றப்படும்.',
  'Write this code down now. It is not shown again. Restoring the account signs out the old device.':
    'இந்தக் கோடை இப்போதே எழுதி வைத்துக்கொள்ளுங்கள். இது மீண்டும் காட்டப்படாது. கணக்கை மீட்டெடுத்தால் பழைய சாதனம் வெளியேற்றப்படும்.',
  'Copy code': 'கோடை நகலெடு',
  'Creating…': 'உருவாக்குகிறது…',
  'Replace code': 'கோடை மாற்று',
  'Create code': 'கோடை உருவாக்கு',
  'RESTORE ACCOUNT': 'கணக்கை மீட்டெடு',
  'Move an account to this device': 'ஒரு கணக்கை இந்தச் சாதனத்திற்கு மாற்று',
  'Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.':
    'உங்கள் மற்ற சாதனத்திலிருந்து மீட்புக் கோடை உள்ளிடவும். இந்தச் சாதனம் அந்த சுயவிவரத்திற்கு மாறும், பழைய சாதனம் வெளியேற்றப்பட்டு புதிய விருந்தினராகத் தொடங்கும்.',
  'Recovery code': 'மீட்புக் கோடு',
  'Restoring…': 'மீட்டெடுக்கிறது…',

  'Create your account': 'உங்கள் கணக்கை உருவாக்குங்கள்',
  'Welcome back': 'மீண்டும் வருக',
  'Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.':
    'உங்கள் சிப்ஸ், லெவல் மற்றும் நண்பர்களை எந்த சாதனத்திலும் வைத்திருக்க எந்த மின்னஞ்சல் முகவரியையும் கடவுச்சொல்லையும் பயன்படுத்தவும். உங்கள் விருந்தினர் முன்னேற்றம் உங்களுடனேயே வரும்.',
  'Sign in with your email and password to open your account on this device.':
    'இந்தச் சாதனத்தில் உங்கள் கணக்கைத் திறக்க மின்னஞ்சல் மற்றும் கடவுச்சொல்லுடன் உள்நுழையவும்.',
  'Account option': 'கணக்கு விருப்பம்',
  'Create account': 'கணக்கை உருவாக்கு',
  'Sign in': 'உள்நுழை',
  'Continue with Google': 'Google மூலம் தொடரவும்',
  'Google sign-in is not available on this server yet.':
    'இந்த சர்வரில் Google உள்நுழைவு இன்னும் கிடைக்கவில்லை.',
  'Continue with Microsoft': 'Microsoft மூலம் தொடரவும்',
  'Microsoft sign-in is not available on this server yet. Email works with every provider.':
    'இந்த சர்வரில் Microsoft உள்நுழைவு இன்னும் கிடைக்கவில்லை. மின்னஞ்சல் எல்லா வழங்குநர்களிலும் வேலை செய்யும்.',
  'or use any email address': 'அல்லது எந்த மின்னஞ்சல் முகவரியையும் பயன்படுத்தவும்',
  'Email address': 'மின்னஞ்சல் முகவரி',
  Password: 'கடவுச்சொல்',
  'At least 8 characters': 'குறைந்தது 8 எழுத்துகள்',
  'Your password': 'உங்கள் கடவுச்சொல்',
  'Hide password': 'கடவுச்சொல்லை மறை',
  'Show password': 'கடவுச்சொல்லைக் காட்டு',
  'Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.':
    'எந்த மின்னஞ்சல் வழங்குநரிலும் வேலை செய்யும். குறைந்தது 8 எழுத்துகளும், வேறு எங்கும் பயன்படுத்தாத கடவுச்சொல்லும் பயன்படுத்தவும்.',
  'Please wait…': 'காத்திருங்கள்…',
  'Not now': 'இப்போது வேண்டாம்',
  'By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.':
    'தொடர்வதன் மூலம் சுயவிவரத்தில் உள்ள பயன்பாட்டு விதிமுறைகளுக்கும் தனியுரிமைக் கொள்கைக்கும் ஒப்புக்கொள்கிறீர்கள். உங்கள் மின்னஞ்சலை உள்நுழைவு மற்றும் கணக்கு ஆதரவுக்கு மட்டுமே பயன்படுத்துகிறோம்.',
  'DISPLAY NAME': 'காட்சிப் பெயர்',
  'What should the table call you?': 'டேபில் உங்களை எப்படி அழைக்க வேண்டும்?',
  'Display name': 'காட்சிப் பெயர்',
  'Your name': 'உங்கள் பெயர்',
  '2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.':
    '2–16 எழுத்துகள். எழுத்துகள், எண்கள், இடைவெளிகள் மற்றும் எளிய நிறுத்தற்குறிகள். அவமானகரமான வார்த்தைகள் அல்லது தொடர்பு விவரங்கள் வேண்டாம்.',
  'Saving…': 'சேமிக்கிறது…',
  'Save name': 'பெயரைச் சேமி',
  'Notifications are off.': 'அறிவிப்புகள் அணைக்கப்பட்டுள்ளன.',
  'Notifications are on for this device.': 'இந்தச் சாதனத்தில் அறிவிப்புகள் இயக்கப்பட்டுள்ளன.',
  Notifications: 'அறிவிப்புகள்',
  'This browser cannot show notifications. On iPhone, add the app to your Home Screen first.':
    'இந்த உலாவியால் அறிவிப்புகளைக் காட்ட முடியாது. iPhone இல் முதலில் ஆப்பை உங்கள் Home Screen இல் சேர்க்கவும்.',
  'Notifications are blocked. Allow them in your browser settings for this site.':
    'அறிவிப்புகள் தடுக்கப்பட்டுள்ளன. இந்தத் தளத்திற்காக உங்கள் உலாவி அமைப்புகளில் அவற்றை அனுமதிக்கவும்.',
  'On for this device: your turn, friend requests and friends online.':
    'இந்தச் சாதனத்தில் இயக்கத்தில்: உங்கள் முறை, நண்பர் கோரிக்கைகள், நண்பர்கள் ஆன்லைனில் வருவது.',
  'Get alerts for your turn, friend requests and when friends come online.':
    'உங்கள் முறை, நண்பர் கோரிக்கைகள், நண்பர்கள் ஆன்லைனில் வரும்போது அறிவிப்புகள் பெறுங்கள்.',
  'This browser cannot show notifications.': 'இந்த உலாவியால் அறிவிப்புகளைக் காட்ட முடியாது.',
  'Notifications are blocked in your browser settings.': 'உங்கள் உலாவி அமைப்புகளில் அறிவிப்புகள் தடுக்கப்பட்டுள்ளன.',
  'Notifications were not allowed.': 'அறிவிப்புகளுக்கு அனுமதி வழங்கப்படவில்லை.',
  'Notifications are not available right now.': 'அறிவிப்புகள் இப்போது கிடைக்கவில்லை.',
  'Notifications are not ready yet. Reload the app and try again.':
    'அறிவிப்புகள் இன்னும் தயாராக இல்லை. ஆப்பை மீண்டும் ஏற்றி மீண்டும் முயற்சிக்கவும்.',
  'Could not turn on notifications.': 'அறிவிப்புகளை இயக்க முடியவில்லை.',
  'Send test notification': 'சோதனை அறிவிப்பை அனுப்பு',
  'Test notification sent. Check your device.': 'சோதனை அறிவிப்பு அனுப்பப்பட்டது. உங்கள் சாதனத்தில் பார்க்கவும்.',
  'Turn on notifications on this device first.': 'முதலில் இந்தச் சாதனத்தில் அறிவிப்புகளை இயக்கவும்.',
  'Could not send the test notification.': 'சோதனை அறிவிப்பை அனுப்ப முடியவில்லை.'
};

export default dict;
