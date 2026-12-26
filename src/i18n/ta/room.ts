import type { Dict } from '../types';

/** Tamil strings for the private room and dice fairness screens. */
const dict: Dict = {
  'Invite link copied. Send it to a friend.': 'அழைப்பு இணைப்பு நகலெடுக்கப்பட்டது. நண்பருக்கு அனுப்பவும்.',
  'Share this room code: {code}': 'இந்த அறை குறியீட்டைப் பகிருங்கள்: {code}',
  'Room code copied.': 'அறை குறியீடு நகலெடுக்கப்பட்டது.',
  'Room code: {code}': 'அறை குறியீடு: {code}',
  'Leave room': 'அறையை விட்டு வெளியேறு',
  'PRIVATE TABLE': 'தனிப்பட்ட டேபிள்',
  'Ludo Table': 'லுடோ டேபிள்',
  'Copy invite link': 'அழைப்பு இணைப்பை நகலெடு',
  'ROOM CODE': 'அறை குறியீடு',
  'Room code {code}': 'அறை குறியீடு {code}',
  'Copy code': 'குறியீட்டை நகலெடு',
  'Friends who open the link join this free table. No entry fee, no XP and no chip rewards.':
    'இணைப்பைத் திறக்கும் நண்பர்கள் இந்த இலவச டேபிளில் சேருவார்கள். நுழைவுக் கட்டணம் இல்லை, XP மற்றும் சிப் வெகுமதிகள் இல்லை.',
  ENTRY: 'நுழைவு',
  REWARDS: 'வெகுமதிகள்',
  None: 'இல்லை',
  SEATS: 'இடங்கள்',
  'THE TABLE': 'டேபிள்',
  Players: 'வீரர்கள்',
  '2–4 seats': '2–4 இடங்கள்',
  Host: 'ஹோஸ்ட்',
  Bot: 'பாட்',
  'Reconnecting…': 'மீண்டும் இணைக்கிறது…',
  Seated: 'அமர்ந்துள்ளார்',
  'Open seat': 'காலி இடம்',
  'Invite a friend or add a bot': 'நண்பரை அழைக்கவும் அல்லது பாட்டைச் சேர்க்கவும்',
  'Shuffling the deck…': 'டேபிளைத் தயார் செய்கிறது…',
  'Start game': 'ஆட்டத்தைத் தொடங்கு',
  'Seating the bot…': 'பாட்டை அமர்த்துகிறது…',
  'Add a bot': 'பாட்டைச் சேர்',
  'You need at least two seats to start. Add a bot or invite a friend.':
    'தொடங்க குறைந்தது இரண்டு இடங்கள் தேவை. பாட்டைச் சேர்க்கவும் அல்லது நண்பரை அழைக்கவும்.',
  'Private games are just for fun. No entry fee, no XP and no chips are won or lost.':
    'தனிப்பட்ட ஆட்டங்கள் வேடிக்கைக்கு மட்டுமே. நுழைவுக் கட்டணம் இல்லை; XP அல்லது சிப்ஸ் வெற்றியோ தோல்வியோ இல்லை.',
  'Waiting for {name}': '{name} விளையாடக் காத்திருக்கிறது',
  'the host': 'ஹோஸ்ட்',
  'The game starts when the host deals you in.': 'ஹோஸ்ட் உங்களைச் சேர்க்கும்போது ஆட்டம் தொடங்கும்.',

  'Could not verify this proof.': 'இந்தச் சான்றைச் சரிபார்க்க முடியவில்லை.',
  Latest: 'சமீபத்தியது',
  'Ludo table': 'லுடோ டேபிள்',
  'You won': 'நீங்கள் வென்றீர்கள்',
  '{players} players · {rolls} rolls · {seeds}': '{players} வீரர்கள் · {rolls} உருட்டல்கள் · {seeds}',
  '{count} player seed mixed': '{count} வீரர் சீட் கலக்கப்பட்டது',
  '{count} player seeds mixed': '{count} வீரர் சீட்கள் கலக்கப்பட்டன',
  'server fallback client seed': 'சர்வர் ஃபால்பேக் கிளையண்ட் சீட்',
  Verified: 'சரிபார்க்கப்பட்டது',
  Failed: 'தோல்வி',
  'Proof ready': 'சான்று தயார்',
  'Game ID': 'ஆட்ட ஐடி',
  'Seed fingerprint (SHA-256, shown before roll 1)':
    'சீட் கைரேகை (SHA-256, முதல் உருட்டலுக்கு முன் காட்டப்படும்)',
  'Server seed (revealed after the game)': 'சர்வர் சீட் (ஆட்டத்திற்குப் பிறகு வெளியிடப்படும்)',
  'Client seed (locked before roll 1)': 'கிளையண்ட் சீட் (முதல் உருட்டலுக்கு முன் பூட்டப்படும்)',
  'Show all {count} rolled numbers': 'உருட்டிய {count} எண்களையும் காட்டு',
  'Roll {number}': 'உருட்டல் {number}',
  'Verified: the fingerprint matches the revealed seed, and all {count} rolls match the formula.':
    'சரிபார்க்கப்பட்டது: கைரேகை வெளியிடப்பட்ட சீட்டுடன் பொருந்துகிறது, மேலும் {count} உருட்டல்களும் சூத்திரத்துடன் பொருந்துகின்றன.',
  'This record did not match.': 'இந்தப் பதிவு பொருந்தவில்லை.',
  'The fingerprint does not match the revealed server seed.':
    'கைரேகை வெளியிடப்பட்ட சர்வர் சீட்டுடன் பொருந்தவில்லை.',
  'Rolls {list} differed.': 'உருட்டல்கள் {list} வேறுபட்டன.',
  'Checking…': 'சரிபார்க்கிறது…',
  'Verify again': 'மீண்டும் சரிபார்',
  'Verify all rolls': 'அனைத்து உருட்டல்களையும் சரிபார்',
  'Proof copied': 'சான்று நகலெடுக்கப்பட்டது',
  'Copy proof': 'சான்றை நகலெடு',
  'Could not load your proofs.': 'உங்கள் சான்றுகளை ஏற்ற முடியவில்லை.',
  'Back to profile': 'சுயவிவரத்திற்குத் திரும்பு',
  'PROVABLY FAIR': 'நிரூபிக்கக்கூடிய நேர்மை',
  'Dice fairness': 'பகடை நேர்மை',
  'HOW A ROLL IS MADE': 'உருட்டல் எப்படி உருவாகிறது',
  'Open proof for every roll.': 'ஒவ்வொரு உருட்டலுக்கும் திறந்த சான்று.',
  'Before roll 1, the server locks a secret seed and shows you its SHA-256 fingerprint. Player devices also add random seeds. When the game ends, the server reveals its secret seed.':
    'முதல் உருட்டலுக்கு முன், சர்வர் ஒரு ரகசிய சீட்டைப் பூட்டி அதன் SHA-256 கைரேகையைக் காட்டும். வீரர்களின் சாதனங்களும் ரேண்டம் சீட்களைச் சேர்க்கின்றன. ஆட்டம் முடிந்ததும், சர்வர் தன் ரகசிய சீட்டை வெளியிடும்.',
  'You can then recompute every roll from those seeds and compare it with what you saw. Board positions, players, turns and chip amounts are never used in the roll.':
    'பிறகு அந்தச் சீட்களைக் கொண்டு ஒவ்வொரு உருட்டலையும் நீங்களே மீண்டும் கணக்கிட்டு, பார்த்ததுடன் ஒப்பிடலாம். போர்டு நிலைகள், வீரர்கள், முறைகள், சிப் அளவுகள் எதுவும் உருட்டலில் பயன்படுத்தப்படுவதில்லை.',
  'This page lets you check the maths for yourself. It is not a third-party gaming licence or audit certificate.':
    'இந்தப் பக்கம் கணக்கை நீங்களே சரிபார்க்க உதவுகிறது. இது மூன்றாம் தரப்பு சூதாட்ட உரிமமோ தணிக்கைச் சான்றிதழோ அல்ல.',
  'THE FORMULA · {algorithm}': 'சூத்திரம் · {algorithm}',
  'Key = the revealed server seed. Text =': 'விசை = வெளியிடப்பட்ட சர்வர் சீட். உரை =',
  ', starting with attempt 0.': ', முயற்சி 0 இல் தொடங்குகிறது.',
  'Read the first 4 bytes of the result as a big-endian number from 0 to 4,294,967,295.':
    'முடிவின் முதல் 4 பைட்டுகளை 0 முதல் 4,294,967,295 வரையிலான பெரிய-எண்டியன் எண்ணாகப் படிக்கவும்.',
  'If the number is under {limit}, the die is': 'எண் {limit}க்கு கீழ் இருந்தால், பகடை',
  'Otherwise add 1 to': 'இல்லையெனில் 1 ஐச் சேர்க்கவும்',
  'and try again.': 'பிறகு மீண்டும் முயற்சிக்கவும்.',
  'The fingerprint check uses SHA-256. It proves that the revealed server seed is the same seed that was committed before the first roll.':
    'கைரேகை சரிபார்ப்பு SHA-256 ஐப் பயன்படுத்துகிறது. வெளியிடப்பட்ட சர்வர் சீட், முதல் உருட்டலுக்கு முன் பதிவு செய்யப்பட்ட அதே சீட் என்பதை இது நிரூபிக்கிறது.',
  'REVEALED GAMES': 'வெளியிடப்பட்ட ஆட்டங்கள்',
  'Your last games': 'உங்கள் கடைசி ஆட்டங்கள்',
  'Last 12': 'கடைசி 12',
  'Loading your proofs…': 'உங்கள் சான்றுகள் ஏற்றப்படுகின்றன…',
  'No finished games yet.': 'இதுவரை முடிந்த ஆட்டங்கள் இல்லை.',
  'Finish a game, then come back here. Its server seed will be revealed, and you can verify every roll.':
    'ஒரு ஆட்டத்தை முடித்து, பிறகு இங்கே வாருங்கள். அதன் சர்வர் சீட் வெளியிடப்படும், ஒவ்வொரு உருட்டலையும் சரிபார்க்கலாம்.',
  'Play Ludo Royale with me! Room code {code}. Tap to join: {link}':
    'என்னுடன் லூடோ ரோயல் விளையாடுங்கள்! அறைக் குறியீடு {code}. சேர தட்டுங்கள்: {link}',
  'Copy this link and send it on WhatsApp: {link}': 'இந்த இணைப்பை நகலெடுத்து WhatsApp இல் அனுப்புங்கள்: {link}',
  'Share on WhatsApp': 'WhatsApp இல் பகிர்',
  'A bot fills this seat at the start': 'ஆட்டம் தொடங்கும்போது இந்த இடத்தை ஒரு பாட் நிரப்பும்',
  'Open seats get a bot when you start. Start with 2, 3 or 4 players.':
    'நீங்கள் தொடங்கும்போது காலி இடங்களுக்கு பாட் வரும். 2, 3 அல்லது 4 வீரர்களுடன் தொடங்குங்கள்.',
  'The host fills empty seats with bots when the game starts.':
    'ஆட்டம் தொடங்கும்போது ஹோஸ்ட் காலி இடங்களை பாட்களால் நிரப்புவார்.',
  'You need at least two seats to start. Add a bot, invite a friend, or turn on bot fill.':
    'தொடங்க குறைந்தது இரண்டு இடங்கள் தேவை. பாட்டைச் சேருங்கள், நண்பரை அழையுங்கள் அல்லது பாட் நிரப்பலை இயக்குங்கள்.',
  'Invite at least one friend to start. Bots fill only the empty seats.':
    'தொடங்க குறைந்தது ஒரு நண்பரை அழையுங்கள். பாட்கள் காலி இடங்களை மட்டுமே நிரப்பும்.'
};

export default dict;
