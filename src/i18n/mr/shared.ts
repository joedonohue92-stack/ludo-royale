import type { Dict } from '../types';

/** Catalog names and descriptions, text safety messages and fair-dice errors (Marathi). */
const dict: Dict = {
  // Tables
  Flamingo: 'फ्लेमिंगो',
  'Small bets. Quick games.': 'छोटे दाँव. झटपट खेळ.',
  'Lucky 7': 'लकी ७',
  'Raise the stakes a little': 'दाँव थोडे वाढवा',
  Jackpot: 'जॅकपॉट',
  'Bigger pots, brighter play': 'मोठे पॉट, अधिक रंगतदार खेळ',
  'High Roller': 'हाय रोलर',
  'For bold players': 'निर्भीड खेळाडूंसाठी',
  'Royal Flush': 'रॉयल फ्लश',
  'For seasoned players': 'अनुभवी खेळाडूंसाठी',
  'Vegas Legend': 'वेगास लेजेंड',
  'The top table in the house': 'हाऊसचे सर्वोच्च टेबल',

  // Chip packs
  'Lucky Pair': 'लकी जोडी',
  'A quick top-up for the Flamingo table.': 'फ्लेमिंगो टेबलसाठी झटपट टॉप-अप.',
  'Lucky Stack': 'लकी स्टॅक',
  'Room for a few big nights.': 'काही मोठ्या रात्रींसाठी भरपूर चिप्स.',
  'Velvet Hand': 'व्हेल्व्हेट हँड',
  'A warm seat at the Lucky 7 table.': 'लकी ७ टेबलवर एक उबदार जागा.',
  Popular: 'लोकप्रिय',
  'Gold Rush': 'गोल्ड रश',
  'Chips for Jackpot and above.': 'जॅकपॉट आणि त्यावरील टेबल्ससाठी चिप्स.',
  'Royal Vault': 'रॉयल व्हॉल्ट',
  'Opens the Vault collection for good.': 'व्हॉल्ट कलेक्शन कायमचे उघडते.',
  'High-Roller Chest': 'हाय-रोलर चेस्ट',
  'Serious chips for serious style.': 'खऱ्या स्टाइलसाठी भरपूर चिप्स.',
  'The biggest stack in the house.': 'हाऊसमधील सर्वात मोठा स्टॅक.',
  'Best value': 'सर्वोत्तम किंमत',
  '3 Mega Spins': '३ मेगा स्पिन',

  // Rarity
  Starter: 'स्टार्टर',
  Classic: 'क्लासिक',
  Rare: 'दुर्मीळ',
  Epic: 'एपिक',
  Vault: 'व्हॉल्ट',

  // Avatars
  'Lucky Ace': 'लकी एस',
  'The house table’s favourite host.': 'हाऊस टेबलचा आवडता होस्ट.',
  'Golden Tycoon': 'गोल्डन टायकून',
  'Old money. New tricks.': 'जुनी संपत्ती. नवीन युक्त्या.',
  'Never bluffs. Rarely loses.': 'कधी ब्लफ करत नाही. क्वचितच हरतो.',
  'Velvet VIP': 'व्हेल्व्हेट VIP',
  'A level 3 reward for the chosen few.': 'निवडक काहींसाठी स्तर ३ चे इनाम.',
  'Mr. Lucky': 'मिस्टर लकी',
  'Tips his hat at level 5.': 'स्तर ५ वर हॅट नमावतो.',
  'Diamond Duchess': 'डायमंड डचेस',
  'A Vault-exclusive portrait in ivory and ice.': 'हस्तिदंत आणि बर्फाच्या रंगातील व्हॉल्ट-एक्सक्लुझिव्ह व्यक्तिचित्र.',
  'Roulette Rose': 'रूलेट रोझ',
  'A lucky rose from Paris.': 'पॅरिसमधून आलेला भाग्यवान गुलाब.',
  'Rani of Hearts': 'राणी ऑफ हार्ट्स',
  'A queen of hearts in silk and gold.': 'रेशीम आणि सोन्यात सजलेली हृदयांची राणी.',
  'Maharaja Gold': 'महाराजा गोल्ड',
  'A royal host in saffron and gold.': 'केशरी आणि सुनहरी रंगातील राजेशाही यजमान.',
  'Jade Empress': 'जेड एम्प्रेस',
  'Calm, clever and dressed in jade.': 'शांत, हुशार आणि जेड रंगाच्या कपड्यांमध्ये.',
  'Golden Dragon': 'गोल्डन ड्रॅगन',
  'Brings dragon luck to the table.': 'टेबलवर ड्रॅगनचे भाग्य आणते.',
  'Queen Amara': 'क्वीन अमारा',
  'A radiant queen in gold and colour.': 'सोने आणि रंगांमध्ये तेजस्वी राणी.',
  'Prince Kwame': 'प्रिन्स क्वामे',
  'A crown prince with a golden smile.': 'सुनहऱ्या स्मिताचा युवराज.',
  'Fiesta Rosa': 'फिएस्ता रोसा',
  'A dancer in red and gold.': 'लाल आणि सोनेरी रंगातील नर्तिका.',
  'Don Fuego': 'डॉन फुएगो',
  'A smiling charro in gold and red.': 'सोने आणि लाल रंगात हसरा घोडेस्वार.',

  // Dice
  'Casino Ivory': 'कॅसिनो आयव्हरी',
  'The classic die every table knows.': 'प्रत्येक टेबलला माहीत असलेला क्लासिक फासा.',
  'Ruby Pips': 'रुबी पिप्स',
  'Deep red lacquer with warm gold pips.': 'उबदार सोनेरी ठिपक्यांसह गडद लाल लाक.',
  '24K Roller': '२४के रोलर',
  'A solid-gold look for bold calls.': 'निर्भीड निर्णयांसाठी ठोस सोन्याचा लूक.',
  'Neon Nights': 'निऑन नाइट्स',
  'Level 4 unlock. Electric cyan on midnight.': 'स्तर ४ वर अनलॉक. मध्यरात्रीच्या काळ्यावर विजेसारखा निळा.',
  'Celestial Roll': 'सेलेस्टियल रोल',
  'A Vault-exclusive die cut from the night sky.': 'रात्रीच्या आकाशातून कोरलेला व्हॉल्ट-एक्सक्लुझिव्ह फासा.',

  // Boards
  'Emerald Classic': 'एमराल्ड क्लासिक',
  'The house table. Green felt, ivory squares, brass rail and classic pawns.':
    'हाऊस टेबल. हिरवा फेल्ट, हस्तिदंती चौकोन, पितळी कडा आणि क्लासिक गोट्या.',
  'Royal Velvet': 'रॉयल व्हेल्व्हेट',
  'Level 2 unlock. A burgundy velvet palace with pink damask squares and chess-style court pieces.':
    'स्तर २ वर अनलॉक. गुलाबी डमास्क चौकोन आणि बुद्धिबळासारख्या दरबारी गोट्यांसह बरगंडी व्हेल्व्हेट महाल.',
  'Gilded Gala': 'गिल्डेड गाला',
  'A black and gold art-deco ballroom. Gold-leaf squares, fan-ray frame and deco gem pieces.':
    'काळ्या-सोनेरी आर्ट-डेको बॉलरूम. सोन्याच्या पानांचे चौकोन, पंख्यासारखी चौकट आणि डेको रत्न गोट्या.',
  'Midnight High': 'मिडनाइट हाय',
  'A neon nightclub table. Electric cyan grid, hot pink glow and glowing orb pieces.':
    'निऑन नाइटक्लब टेबल. विजेसारखा निळा ग्रिड, गडद गुलाबी प्रकाश आणि चमकणाऱ्या गोळ्यांसारख्या गोट्या.',
  'Diamond Empire': 'डायमंड एम्पायर',
  'Vault-exclusive. An icy crystal palace of glacier blue, pearl and amethyst with crystal shard pieces.':
    'व्हॉल्ट-एक्सक्लुझिव्ह. हिमनदीच्या निळ्या, मोत्याच्या आणि जांभळ्या रंगांचा बर्फाळ स्फटिक महाल, स्फटिकाच्या तुकड्यांसारख्या गोट्यांसह.',

  // Table emoji labels
  Laugh: 'हसू',
  Cool: 'कूल',
  Shock: 'धक्का',
  Angry: 'राग',
  Sad: 'दुःख',
  Love: 'प्रेम',
  Thinking: 'विचार करत आहे',
  Sleepy: 'झोप',
  'Good game': 'छान खेळ',
  Lucky: 'लकी',
  'Roll it': 'फासा टाक',
  'Wild card': 'वाइल्ड कार्ड',
  'Big win': 'मोठा विजय',
  'High roller': 'हाय रोलर',
  Diamond: 'हिरा',
  Cheers: 'चीअर्स',
  Party: 'पार्टी',
  Desert: 'वाळवंट',
  Howdy: 'हॅलो',
  'Rock on': 'रॉक ऑन',

  // Display name and chat checks
  'Use 2–16 letters, numbers, spaces or simple punctuation.':
    '२–१६ अक्षरे, अंक, स्पेस किंवा साधी विरामचिन्हे वापरा.',
  'Choose a display name without offensive words.': 'अपशब्द नसलेले प्रदर्शन नाव निवडा.',
  'Do not use contact details or links in your display name.':
    'प्रदर्शन नावात संपर्क तपशील किंवा लिंक वापरू नका.',
  'Write a message first.': 'आधी संदेश लिहा.',
  'Please keep chat friendly. Offensive words are not allowed.':
    'कृपया चॅट मैत्रीपूर्ण ठेवा. अपशब्दांना परवानगी नाही.',
  'Do not share contact details in chat (email, phone, social handles or links).':
    'चॅटमध्ये संपर्क तपशील शेअर करू नका (ईमेल, फोन, सोशल हँडल किंवा लिंक).',

  // Fair-dice helpers
  'Seed must be valid hexadecimal.': 'सीड वैध हेक्साडेसिमल असावा.',
  'Game ID and client seed are required.': 'गेम आयडी आणि क्लायंट सीड आवश्यक आहेत.',
  'Roll number must be 1 or higher.': 'फाश्याचा क्रमांक १ किंवा जास्त असावा.',
  'Could not derive a die from these seeds.': 'या सीड्समधून फासा काढता आला नाही.'
};

export default dict;
