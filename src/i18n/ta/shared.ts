import type { Dict } from '../types';

/** Catalog names and descriptions, text safety messages and fair-dice errors (Tamil). */
const dict: Dict = {
  // Tables
  Flamingo: 'ஃபிளமிங்கோ',
  'Small bets. Quick games.': 'சிறிய பந்தயம். விரைவான ஆட்டம்.',
  'Lucky 7': 'லக்கி 7',
  'Raise the stakes a little': 'பந்தயத்தைச் சற்று உயர்த்துங்கள்',
  Jackpot: 'ஜாக்பாட்',
  'Bigger pots, brighter play': 'பெரிய பாட், சிறந்த ஆட்டம்',
  'High Roller': 'ஹை ரோலர்',
  'For bold players': 'துணிச்சலான வீரர்களுக்கு',
  'Royal Flush': 'ராயல் ஃப்ளஷ்',
  'For seasoned players': 'அனுபவம் மிக்க வீரர்களுக்கு',
  'Vegas Legend': 'வேகாஸ் லெஜண்ட்',
  'The top table in the house': 'அனைத்திலும் உயர்ந்த டேபிள்',

  // Chip packs
  'Lucky Pair': 'லக்கி பேர்',
  'A quick top-up for the Flamingo table.': 'ஃபிளமிங்கோ டேபிளுக்கு விரைவான டாப்-அப்.',
  'Lucky Stack': 'லக்கி ஸ்டேக்',
  'Room for a few big nights.': 'சில பெரிய இரவுகளுக்கான இடம்.',
  'Velvet Hand': 'வெல்வெட் ஹேண்ட்',
  'A warm seat at the Lucky 7 table.': 'லக்கி 7 டேபிளில் ஒரு வசதியான இடம்.',
  Popular: 'பிரபலம்',
  'Gold Rush': 'கோல்ட் ரஷ்',
  'Chips for Jackpot and above.': 'ஜாக்பாட் மற்றும் அதற்கு மேலான டேபிள்களுக்கான சிப்ஸ்.',
  'Royal Vault': 'ராயல் வால்ட்',
  'Opens the Vault collection for good.': 'வால்ட் தொகுப்பை நிரந்தரமாகத் திறக்கும்.',
  'High-Roller Chest': 'ஹை-ரோலர் செஸ்ட்',
  'Serious chips for serious style.': 'தீவிர பாணிக்கு தீவிர சிப்ஸ்.',
  'The biggest stack in the house.': 'இதில் மிகப்பெரிய ஸ்டேக்.',
  'Best value': 'சிறந்த மதிப்பு',
  '3 Mega Spins': '3 மெகா ஸ்பின்',

  // Rarity
  Starter: 'தொடக்கம்',
  Classic: 'கிளாசிக்',
  Rare: 'அரியது',
  Epic: 'எபிக்',
  Vault: 'வால்ட்',

  // Avatars
  'Lucky Ace': 'லக்கி ஏஸ்',
  'The house table’s favourite host.': 'ஹவுஸ் டேபிளின் பிடித்த ஹோஸ்ட்.',
  'Golden Tycoon': 'கோல்டன் டைகூன்',
  'Old money. New tricks.': 'பழைய பணம். புதிய தந்திரங்கள்.',
  'Never bluffs. Rarely loses.': 'ஒருபோதும் ஏமாற்றுவதில்லை. அரிதாகவே தோற்கிறார்.',
  'Velvet VIP': 'வெல்வெட் VIP',
  'A level 3 reward for the chosen few.': 'தேர்ந்த சிலருக்கான நிலை 3 வெகுமதி.',
  'Mr. Lucky': 'மிஸ்டர் லக்கி',
  'Tips his hat at level 5.': 'நிலை 5 இல் தொப்பியை வணங்குவார்.',
  'Diamond Duchess': 'டைமண்ட் டச்சஸ்',
  'A Vault-exclusive portrait in ivory and ice.': 'ஐவரி மற்றும் பனியில் வால்ட் பிரத்யேக படம்.',
  'Roulette Rose': 'ரூலெட் ரோஸ்',
  'A lucky rose from Paris.': 'பாரிஸிலிருந்து ஒரு அதிர்ஷ்ட ரோஜா.',
  'Rani of Hearts': 'ராணி ஆஃப் ஹார்ட்ஸ்',
  'A queen of hearts in silk and gold.': 'பட்டும் பொன்னும் அணிந்த இதயங்களின் ராணி.',
  'Maharaja Gold': 'மகாராஜா கோல்ட்',
  'A royal host in saffron and gold.': 'குங்குமப்பூ, பொன் நிறத்தில் அரச வரவேற்பாளர்.',
  'Jade Empress': 'ஜேட் எம்பிரஸ்',
  'Calm, clever and dressed in jade.': 'அமைதியாக, நுட்பமாக ஜேட் உடையில்.',
  'Golden Dragon': 'கோல்டன் டிராகன்',
  'Brings dragon luck to the table.': 'மேசைக்கு டிராகன் அதிர்ஷ்டத்தைத் தருகிறது.',
  'Queen Amara': 'குயின் அமாரா',
  'A radiant queen in gold and colour.': 'பொன்னும் வண்ணமும் சூழ்ந்த ஒளிரும் ராணி.',
  'Prince Kwame': 'பிரின்ஸ் க்வாமே',
  'A crown prince with a golden smile.': 'பொன்மயமான புன்னகையுடன் இளவரசர்.',
  'Fiesta Rosa': 'ஃபியஸ்டா ரோசா',
  'A dancer in red and gold.': 'சிவப்பும் பொன்னும் அணிந்த நடனக் கலைஞர்.',
  'Don Fuego': 'டான் ஃபியூகோ',
  'A smiling charro in gold and red.': 'பொன், சிவப்பு நிறத்தில் புன்னகைக்கும் குதிரை வீரர்.',

  // Dice
  'Casino Ivory': 'கேசினோ ஐவரி',
  'The classic die every table knows.': 'எல்லா டேபிள்களும் அறிந்த கிளாசிக் பகடை.',
  'Ruby Pips': 'ரூபி பிப்ஸ்',
  'Deep red lacquer with warm gold pips.': 'ஆழ்ந்த சிவப்பு லேக்கரில் வெதுவெதுப்பான தங்கப் புள்ளிகள்.',
  '24K Roller': '24K ரோலர்',
  'A solid-gold look for bold calls.': 'துணிச்சலான ஆட்டங்களுக்கு தங்கம் போன்ற தோற்றம்.',
  'Neon Nights': 'நியான் நைட்ஸ்',
  'Level 4 unlock. Electric cyan on midnight.': 'நிலை 4 இல் திறக்கும். நள்ளிரவில் மின்னும் சியான் நிறம்.',
  'Celestial Roll': 'செலஸ்டியல் ரோல்',
  'A Vault-exclusive die cut from the night sky.': 'இரவு வானத்திலிருந்து வால்ட் பிரத்யேகமாக வெட்டப்பட்ட பகடை.',

  // Boards
  'Emerald Classic': 'எமரால்டு கிளாசிக்',
  'The house table. Green felt, ivory squares, brass rail and classic pawns.':
    'ஹவுஸ் டேபிள். பச்சை ஃபெல்ட், ஐவரி கட்டங்கள், பித்தளை தண்டவாளம் மற்றும் கிளாசிக் காய்கள்.',
  'Royal Velvet': 'ராயல் வெல்வெட்',
  'Level 2 unlock. A burgundy velvet palace with pink damask squares and chess-style court pieces.':
    'நிலை 2 இல் திறக்கும். பர்கண்டி வெல்வெட் அரண்மனை, இளஞ்சிவப்பு டமாஸ்க் கட்டங்கள் மற்றும் செஸ் பாணி அரசவைக் காய்கள்.',
  'Gilded Gala': 'கில்டெட் காலா',
  'A black and gold art-deco ballroom. Gold-leaf squares, fan-ray frame and deco gem pieces.':
    'கருப்பு மற்றும் தங்க ஆர்ட்-டெகோ ஆடம்பர மண்டபம். தங்க இலைக் கட்டங்கள், விசிறி-கதிர் சட்டம் மற்றும் டெகோ ரத்தினக் காய்கள்.',
  'Midnight High': 'மிட்நைட் ஹை',
  'A neon nightclub table. Electric cyan grid, hot pink glow and glowing orb pieces.':
    'நியான் நைட்கிளப் டேபிள். மின்னும் சியான் கட்டம், ஹாட் பிங்க் ஒளி மற்றும் பிரகாசிக்கும் ஆர்ப் காய்கள்.',
  'Diamond Empire': 'டைமண்ட் எம்பயர்',
  'Vault-exclusive. An icy crystal palace of glacier blue, pearl and amethyst with crystal shard pieces.':
    'வால்ட் பிரத்யேகம். பனிக்கட்டி நீலம், முத்து மற்றும் அமேதிஸ்ட் நிறங்களில் பனி படிக அரண்மனை, படிகத் துண்டுக் காய்களுடன்.',

  // Table emoji labels
  Laugh: 'சிரிப்பு',
  Cool: 'கூல்',
  Shock: 'அதிர்ச்சி',
  Angry: 'கோபம்',
  Sad: 'வருத்தம்',
  Love: 'காதல்',
  Thinking: 'யோசனை',
  Sleepy: 'தூக்கம்',
  'Good game': 'நல்ல ஆட்டம்',
  Lucky: 'அதிர்ஷ்டம்',
  'Roll it': 'உருட்டு',
  'Wild card': 'வைல்ட் கார்டு',
  'Big win': 'பெரிய வெற்றி',
  'High roller': 'ஹை ரோலர்',
  Diamond: 'டைமண்ட்',
  Cheers: 'சியர்ஸ்',
  Party: 'விழா',
  Desert: 'பாலைவனம்',
  Howdy: 'வணக்கம்',
  'Rock on': 'ராக் ஆன்',

  // Display name and chat checks
  'Use 2–16 letters, numbers, spaces or simple punctuation.':
    '2–16 எழுத்துகள், எண்கள், இடைவெளிகள் அல்லது எளிய நிறுத்தற்குறிகளைப் பயன்படுத்தவும்.',
  'Choose a display name without offensive words.':
    'வருத்தப்படுத்தும் சொற்கள் இல்லாத காட்சிப் பெயரைத் தேர்ந்தெடுக்கவும்.',
  'Do not use contact details or links in your display name.':
    'உங்கள் காட்சிப் பெயரில் தொடர்பு விவரங்கள் அல்லது இணைப்புகளைப் பயன்படுத்த வேண்டாம்.',
  'Write a message first.': 'முதலில் ஒரு செய்தியை எழுதவும்.',
  'Please keep chat friendly. Offensive words are not allowed.':
    'அரட்டையை நட்பாக வைத்திருங்கள். வருத்தப்படுத்தும் சொற்கள் அனுமதிக்கப்படாது.',
  'Do not share contact details in chat (email, phone, social handles or links).':
    'அரட்டையில் தொடர்பு விவரங்களைப் பகிர வேண்டாம் (மின்னஞ்சல், தொலைபேசி, சமூக கணக்குகள் அல்லது இணைப்புகள்).',

  // Fair-dice helpers
  'Seed must be valid hexadecimal.': 'சீட் செல்லுபடியாகும் ஹெக்ஸாடெசிமலாக இருக்க வேண்டும்.',
  'Game ID and client seed are required.': 'ஆட்ட ஐடியும் கிளையண்ட் சீடும் அவசியம்.',
  'Roll number must be 1 or higher.': 'உருட்டல் எண் 1 அல்லது அதற்கு மேல் இருக்க வேண்டும்.',
  'Could not derive a die from these seeds.': 'இந்தச் சீட்களிலிருந்து பகடையை உருவாக்க முடியவில்லை.'
};

export default dict;
