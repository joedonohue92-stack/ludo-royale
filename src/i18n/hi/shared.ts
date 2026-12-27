import type { Dict } from '../types';

/** Catalog names and descriptions, text safety messages and fair-dice errors (Hindi). */
const dict: Dict = {
  // Tables
  Flamingo: 'फ़्लेमिंगो',
  'Small bets. Quick games.': 'छोटा दाँव। झटपट खेल।',
  'Lucky 7': 'लकी 7',
  'Raise the stakes a little': 'दाँव थोड़ा बढ़ाएँ',
  Jackpot: 'Jackpot',
  'Bigger pots, brighter play': 'बड़ी इनाम राशि, और मज़ेदार खेल',
  'High Roller': 'हाई रोलर',
  'For bold players': 'हिम्मती खिलाड़ियों के लिए',
  'Royal Flush': 'रॉयल फ़्लश',
  'For seasoned players': 'अनुभवी खिलाड़ियों के लिए',
  'Vegas Legend': 'वेगास लेजेंड',
  'The top table in the house': 'घर की सबसे ऊँची टेबल',

  // Chip packs
  'Lucky Pair': 'लकी जोड़ी',
  'A quick top-up for the Flamingo table.': 'फ़्लेमिंगो टेबल के लिए झटपट रीचार्ज।',
  'Lucky Stack': 'लकी ढेर',
  'Room for a few big nights.': 'कुछ बड़ी रातों के लिए पर्याप्त।',
  'Velvet Hand': 'वेलवेट हैंड',
  'A warm seat at the Lucky 7 table.': 'लकी 7 टेबल पर एक आरामदायक जगह।',
  Popular: 'लोकप्रिय',
  'Gold Rush': 'गोल्ड रश',
  'Chips for Jackpot and above.': 'Jackpot और उससे ऊपर की टेबलों के लिए चिप्स।',
  'Royal Vault': 'रॉयल वॉल्ट',
  'Opens the Vault collection for good.': 'वॉल्ट कलेक्शन हमेशा के लिए खोलता है।',
  'High-Roller Chest': 'हाई रोलर संदूक',
  'Serious chips for serious style.': 'गंभीर स्टाइल के लिए गंभीर चिप्स।',
  'The biggest stack in the house.': 'घर का सबसे बड़ा ढेर।',
  'Best value': 'सबसे फ़ायदेमंद',
  '3 Mega Spins': '3 मेगा स्पिन',

  // Rarity
  Starter: 'शुरुआती',
  Classic: 'क्लासिक',
  Rare: 'दुर्लभ',
  Epic: 'एपिक',
  Vault: 'वॉल्ट',

  // Avatars
  'Lucky Ace': 'लकी एस',
  'The house table’s favourite host.': 'घर की टेबल का पसंदीदा मेज़बान।',
  'Golden Tycoon': 'गोल्डन टाइकून',
  'Old money. New tricks.': 'पुराना पैसा। नई तरकीबें।',
  'Never bluffs. Rarely loses.': 'कभी झाँसा नहीं देता। शायद ही हारता है।',
  'Velvet VIP': 'वेलवेट VIP',
  'A level 3 reward for the chosen few.': 'चुनिंदा कुछ लोगों के लिए स्तर 3 का इनाम।',
  'Mr. Lucky': 'मिस्टर लकी',
  'Tips his hat at level 5.': 'स्तर 5 पर हैट उतारकर सलाम करता है।',
  'Diamond Duchess': 'डायमंड डचेस',
  'A Vault-exclusive portrait in ivory and ice.': 'हाथीदाँत और बर्फ़ के रंगों में वॉल्ट-ख़ास पोर्ट्रेट।',
  'Roulette Rose': 'रूलेट रोज़',
  'A lucky rose from Paris.': 'पेरिस से आया एक भाग्यशाली गुलाब।',
  'Rani of Hearts': 'रानी ऑफ़ हार्ट्स',
  'A queen of hearts in silk and gold.': 'रेशम और सोने में सजी दिलों की रानी।',
  'Maharaja Gold': 'महाराजा गोल्ड',
  'A royal host in saffron and gold.': 'केसरिया और सुनहरे रंग में एक शाही मेज़बान।',
  'Jade Empress': 'जेड एंप्रेस',
  'Calm, clever and dressed in jade.': 'शांत, चतुर और जेड रंग के कपड़ों में।',
  'Golden Dragon': 'गोल्डन ड्रैगन',
  'Brings dragon luck to the table.': 'टेबल पर ड्रैगन की किस्मत लाता है।',
  'Queen Amara': 'क्वीन अमारा',
  'A radiant queen in gold and colour.': 'सोने और रंगों में दमकती एक रानी।',
  'Prince Kwame': 'प्रिंस क्वामे',
  'A crown prince with a golden smile.': 'सुनहरी मुस्कान वाला एक युवराज।',
  'Fiesta Rosa': 'फिएस्ता रोसा',
  'A dancer in red and gold.': 'लाल और सोने के रंग में एक नर्तकी।',
  'Don Fuego': 'डॉन फ़ुएगो',
  'A smiling charro in gold and red.': 'सोने और लाल रंग में मुस्कुराता एक घुड़सवार।',

  // Dice
  'Casino Ivory': 'कैसीनो आइवरी',
  'The classic die every table knows.': 'हर टेबल का जाना-पहचाना क्लासिक पासा।',
  'Ruby Pips': 'रूबी बिंदु',
  'Deep red lacquer with warm gold pips.': 'गहरा लाल रंग और गर्म सुनहरे बिंदु।',
  '24K Roller': '24K रोलर',
  'A solid-gold look for bold calls.': 'बोल्ड दाँव के लिए ठोस सोने जैसा लुक।',
  'Neon Nights': 'नियॉन नाइट्स',
  'Level 4 unlock. Electric cyan on midnight.': 'स्तर 4 पर खुलता है। आधी रात पर बिजली-सा सियान रंग।',
  'Celestial Roll': 'सेलेस्टियल रोल',
  'A Vault-exclusive die cut from the night sky.': 'रात के आसमान से तराशा वॉल्ट-ख़ास पासा।',

  // Boards
  'Emerald Classic': 'एमराल्ड क्लासिक',
  'The house table. Green felt, ivory squares, brass rail and classic pawns.':
    'घर की टेबल। हरे रंग का फ़ेल्ट, हाथीदाँत जैसे खाने, पीतल की रेलिंग और क्लासिक गोटियाँ।',
  'Royal Velvet': 'रॉयल वेलवेट',
  'Level 2 unlock. A burgundy velvet palace with pink damask squares and chess-style court pieces.':
    'स्तर 2 पर खुलता है। बरगंडी वेलवेट का महल, गुलाबी डमास्क खाने और शतरंज जैसी दरबारी गोटियाँ।',
  'Gilded Gala': 'गिल्डेड गाला',
  'A black and gold art-deco ballroom. Gold-leaf squares, fan-ray frame and deco gem pieces.':
    'काले और सुनहरे रंग का आर्ट-डेको बॉलरूम। सोने की पत्ती जैसे खाने, पंखे जैसी किरणों वाला फ़्रेम और डेको रत्न गोटियाँ।',
  'Midnight High': 'मिडनाइट हाई',
  'A neon nightclub table. Electric cyan grid, hot pink glow and glowing orb pieces.':
    'नियॉन नाइटक्लब जैसी टेबल। बिजली-सा सियान ग्रिड, चमकता गुलाबी रंग और चमकती गोल गोटियाँ।',
  'Diamond Empire': 'डायमंड एम्पायर',
  'Vault-exclusive. An icy crystal palace of glacier blue, pearl and amethyst with crystal shard pieces.':
    'वॉल्ट-ख़ास। ग्लेशियर नीले, मोती और बैंगनी रंग का बर्फ़ीला क्रिस्टल महल, क्रिस्टल के टुकड़ों जैसी गोटियाँ।',

  // Table emoji labels
  Laugh: 'हँसी',
  Cool: 'कूल',
  Shock: 'हैरानी',
  Angry: 'गुस्सा',
  Sad: 'उदास',
  Love: 'प्यार',
  Thinking: 'सोच',
  Sleepy: 'नींद',
  'Good game': 'अच्छा खेल',
  Lucky: 'लकी',
  'Roll it': 'पासा फेंकें',
  'Wild card': 'वाइल्ड कार्ड',
  'Big win': 'बड़ी जीत',
  'High roller': 'हाई रोलर',
  Diamond: 'हीरा',
  Cheers: 'चियर्स',
  Party: 'पार्टी',
  Desert: 'रेगिस्तान',
  Howdy: 'हाउडी',
  'Rock on': 'रॉक ऑन',

  // Display name and chat checks
  'Use 2–16 letters, numbers, spaces or simple punctuation.':
    '2–16 अक्षर, अंक, स्पेस या साधारण चिह्न इस्तेमाल करें।',
  'Choose a display name without offensive words.': 'गाली-गलौज के बिना कोई नाम चुनें।',
  'Do not use contact details or links in your display name.':
    'अपने नाम में संपर्क जानकारी या लिंक न रखें।',
  'Write a message first.': 'पहले कोई संदेश लिखें।',
  'Please keep chat friendly. Offensive words are not allowed.':
    'चैट को दोस्ताना रखें। गाली-गलौज मंज़ूर नहीं है।',
  'Do not share contact details in chat (email, phone, social handles or links).':
    'चैट में संपर्क जानकारी साझा न करें (ईमेल, फ़ोन, सोशल हैंडल या लिंक)।',

  // Fair-dice helpers
  'Seed must be valid hexadecimal.': 'सीड मान्य हेक्साडेसिमल होनी चाहिए।',
  'Game ID and client seed are required.': 'गेम ID और क्लाइंट सीड ज़रूरी हैं।',
  'Roll number must be 1 or higher.': 'रोल नंबर 1 या उससे बड़ा होना चाहिए।',
  'Could not derive a die from these seeds.': 'इन सीड से पासा नहीं निकाला जा सका।'
};

export default dict;
