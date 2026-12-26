import type { Dict } from '../types';

/** Hindi strings for the private room and dice fairness screens. */
const dict: Dict = {
  'Invite link copied. Send it to a friend.': 'निमंत्रण लिंक कॉपी हो गया। इसे किसी दोस्त को भेजें।',
  'Share this room code: {code}': 'यह रूम कोड साझा करें: {code}',
  'Room code copied.': 'रूम कोड कॉपी हो गया।',
  'Room code: {code}': 'रूम कोड: {code}',
  'Leave room': 'रूम छोड़ें',
  'PRIVATE TABLE': 'निजी टेबल',
  'Ludo Table': 'लूडो टेबल',
  'Copy invite link': 'निमंत्रण लिंक कॉपी करें',
  'ROOM CODE': 'रूम कोड',
  'Room code {code}': 'रूम कोड {code}',
  'Copy code': 'कोड कॉपी करें',
  'Friends who open the link join this free table. No entry fee, no XP and no chip rewards.':
    'जो दोस्त लिंक खोलते हैं वे इस मुफ़्त टेबल में शामिल होते हैं। कोई प्रवेश शुल्क नहीं, कोई XP नहीं और चिप्स का कोई इनाम नहीं।',
  ENTRY: 'प्रवेश',
  REWARDS: 'इनाम',
  None: 'कोई नहीं',
  SEATS: 'सीटें',
  'THE TABLE': 'टेबल',
  Players: 'खिलाड़ी',
  '2–4 seats': '2–4 सीटें',
  Host: 'होस्ट',
  Bot: 'बॉट',
  'Reconnecting…': 'फिर से कनेक्ट हो रहा है…',
  Seated: 'बैठा हुआ',
  'Open seat': 'खाली सीट',
  'Invite a friend or add a bot': 'दोस्त को बुलाएँ या बॉट जोड़ें',
  'Shuffling the deck…': 'टेबल तैयार हो रही है…',
  'Start game': 'खेल शुरू करें',
  'Seating the bot…': 'बॉट को बैठाया जा रहा है…',
  'Add a bot': 'बॉट जोड़ें',
  'You need at least two seats to start. Add a bot or invite a friend.':
    'शुरू करने के लिए कम से कम दो सीटें चाहिए। बॉट जोड़ें या दोस्त को बुलाएँ।',
  'Private games are just for fun. No entry fee, no XP and no chips are won or lost.':
    'निजी खेल केवल मज़े के लिए हैं। कोई प्रवेश शुल्क नहीं, और न XP मिलता है न चिप्स हारते या पाते हैं।',
  'Waiting for {name}': '{name} का इंतज़ार',
  'the host': 'होस्ट',
  'The game starts when the host deals you in.':
    'खेल तब शुरू होता है जब होस्ट आपको शामिल करता है।',

  'Could not verify this proof.': 'यह प्रमाण सत्यापित नहीं हो सका।',
  Latest: 'नवीनतम',
  'Ludo table': 'लूडो टेबल',
  'You won': 'आप जीते',
  '{players} players · {rolls} rolls · {seeds}': '{players} खिलाड़ी · {rolls} पासे · {seeds}',
  '{count} player seed mixed': '{count} खिलाड़ी सीड शामिल',
  '{count} player seeds mixed': '{count} खिलाड़ी सीड शामिल',
  'server fallback client seed': 'सर्वर की क्लाइंट सीड',
  Verified: 'सत्यापित',
  Failed: 'विफल',
  'Proof ready': 'प्रमाण तैयार',
  'Game ID': 'गेम आईडी',
  'Seed fingerprint (SHA-256, shown before roll 1)':
    'सीड फिंगरप्रिंट (SHA-256, पहले रोल से पहले दिखाया गया)',
  'Server seed (revealed after the game)': 'सर्वर सीड (खेल के बाद बताई गई)',
  'Client seed (locked before roll 1)': 'क्लाइंट सीड (पहले रोल से पहले तय)',
  'Show all {count} rolled numbers': 'सभी {count} रोल किए गए नंबर दिखाएँ',
  'Roll {number}': 'रोल {number}',
  'Verified: the fingerprint matches the revealed seed, and all {count} rolls match the formula.':
    'सत्यापित: फिंगरप्रिंट बताई गई सीड से मेल खाता है, और सभी {count} रोल फ़ॉर्मूले से मेल खाते हैं।',
  'This record did not match.': 'यह रिकॉर्ड मेल नहीं खाता।',
  'The fingerprint does not match the revealed server seed.':
    'फिंगरप्रिंट बताई गई सर्वर सीड से मेल नहीं खाता।',
  'Rolls {list} differed.': 'रोल {list} अलग थे।',
  'Checking…': 'जाँच हो रही है…',
  'Verify again': 'फिर से सत्यापित करें',
  'Verify all rolls': 'सभी रोल सत्यापित करें',
  'Proof copied': 'प्रमाण कॉपी हो गया',
  'Copy proof': 'प्रमाण कॉपी करें',
  'Could not load your proofs.': 'आपके प्रमाण लोड नहीं हो सके।',
  'Back to profile': 'प्रोफ़ाइल पर वापस',
  'PROVABLY FAIR': 'प्रमाणित निष्पक्ष',
  'Dice fairness': 'पासे की निष्पक्षता',
  'HOW A ROLL IS MADE': 'रोल कैसे बनता है',
  'Open proof for every roll.': 'हर रोल का खुला प्रमाण।',
  'Before roll 1, the server locks a secret seed and shows you its SHA-256 fingerprint. Player devices also add random seeds. When the game ends, the server reveals its secret seed.':
    'पहले रोल से पहले, सर्वर एक गुप्त सीड तय करता है और आपको उसका SHA-256 फिंगरप्रिंट दिखाता है। खिलाड़ियों के डिवाइस भी यादृच्छिक सीड जोड़ते हैं। खेल खत्म होने पर सर्वर अपना गुप्त सीड बताता है।',
  'You can then recompute every roll from those seeds and compare it with what you saw. Board positions, players, turns and chip amounts are never used in the roll.':
    'फिर आप उन सीड से हर रोल दोबारा निकालकर उसकी तुलना कर सकते हैं जो आपने देखा। बोर्ड की स्थिति, खिलाड़ी, बारी और चिप्स की संख्या रोल में कभी नहीं लगते।',
  'This page lets you check the maths for yourself. It is not a third-party gaming licence or audit certificate.':
    'यह पेज आपको गणित खुद जाँचने देता है। यह किसी तीसरे पक्ष का गेमिंग लाइसेंस या ऑडिट प्रमाणपत्र नहीं है।',
  'THE FORMULA · {algorithm}': 'फ़ॉर्मूला · {algorithm}',
  'Key = the revealed server seed. Text =': 'कुंजी = सर्वर की बताई गई सीड। टेक्स्ट =',
  ', starting with attempt 0.': ', प्रयास 0 से शुरू।',
  'Read the first 4 bytes of the result as a big-endian number from 0 to 4,294,967,295.':
    'नतीजे के पहले 4 बाइट को 0 से 4,294,967,295 तक का बिग-एंडियन नंबर मानें।',
  'If the number is under {limit}, the die is': 'अगर नंबर {limit} से कम है, तो पासा है',
  'Otherwise add 1 to': 'वरना 1 जोड़ें',
  'and try again.': 'और फिर कोशिश करें।',
  'The fingerprint check uses SHA-256. It proves that the revealed server seed is the same seed that was committed before the first roll.':
    'फिंगरप्रिंट जाँच SHA-256 का उपयोग करती है। यह साबित करती है कि बताई गई सर्वर सीड वही है जो पहले रोल से पहले तय की गई थी।',
  'REVEALED GAMES': 'खुलासा किए गए खेल',
  'Your last games': 'आपके पिछले खेल',
  'Last 12': 'पिछले 12',
  'Loading your proofs…': 'आपके प्रमाण लोड हो रहे हैं…',
  'No finished games yet.': 'अभी तक कोई खेल खत्म नहीं हुआ।',
  'Finish a game, then come back here. Its server seed will be revealed, and you can verify every roll.':
    'एक खेल पूरा करें, फिर यहाँ आएँ। उसका सर्वर सीड बताया जाएगा, और आप हर रोल सत्यापित कर सकेंगे।'
};

export default dict;
