import type { Dict } from '../types';

/** Marathi strings for the private room and dice fairness screens. */
const dict: Dict = {
  'Invite link copied. Send it to a friend.': 'आमंत्रण लिंक कॉपी झाली. ती मित्राला पाठवा.',
  'Share this room code: {code}': 'हा रूम कोड शेअर करा: {code}',
  'Room code copied.': 'रूम कोड कॉपी झाला.',
  'Room code: {code}': 'रूम कोड: {code}',
  'Leave room': 'रूम सोडा',
  'PRIVATE TABLE': 'प्रायव्हेट टेबल',
  'Ludo Table': 'लुडो टेबल',
  'Copy invite link': 'आमंत्रण लिंक कॉपी करा',
  'ROOM CODE': 'रूम कोड',
  'Room code {code}': 'रूम कोड {code}',
  'Copy code': 'कोड कॉपी करा',
  'Friends who open the link join this free table. No entry fee, no XP and no chip rewards.':
    'लिंक उघडणारे मित्र या मोफत टेबलवर सामील होतात. एंट्री फी नाही, XP नाही आणि चिप्स इनाम नाही.',
  ENTRY: 'एंट्री',
  REWARDS: 'इनामे',
  None: 'काही नाही',
  SEATS: 'जागा',
  'THE TABLE': 'टेबल',
  Players: 'खेळाडू',
  '2–4 seats': '२–४ जागा',
  Host: 'होस्ट',
  Bot: 'बॉट',
  'Reconnecting…': 'पुन्हा जोडत आहोत…',
  Seated: 'बसलेले',
  'Open seat': 'रिक्त जागा',
  'Invite a friend or add a bot': 'मित्राला आमंत्रित करा किंवा बॉट जोडा',
  'Shuffling the deck…': 'टेबल तयार होत आहे…',
  'Start game': 'खेळ सुरू करा',
  'Seating the bot…': 'बॉटला बसवत आहोत…',
  'Add a bot': 'बॉट जोडा',
  'You need at least two seats to start. Add a bot or invite a friend.':
    'सुरू करण्यासाठी किमान दोन जागा लागतात. बॉट जोडा किंवा मित्राला आमंत्रित करा.',
  'Private games are just for fun. No entry fee, no XP and no chips are won or lost.':
    'प्रायव्हेट खेळ केवळ मजेसाठी आहेत. एंट्री फी नाही आणि XP किंवा चिप्स जिंकले वा हरले जात नाहीत.',
  'Waiting for {name}': '{name} ची वाट पाहत आहोत',
  'the host': 'होस्ट',
  'The game starts when the host deals you in.': 'होस्टने तुम्हाला खेळात घेतल्यावर खेळ सुरू होतो.',

  'Could not verify this proof.': 'हा पुरावा पडताळता आला नाही.',
  Latest: 'अलीकडील',
  'Ludo table': 'लुडो टेबल',
  'You won': 'तुम्ही जिंकले',
  '{players} players · {rolls} rolls · {seeds}': '{players} खेळाडू · {rolls} फासे · {seeds}',
  '{count} player seed mixed': '{count} खेळाडूचा सीड मिसळला',
  '{count} player seeds mixed': '{count} खेळाडूंचे सीड मिसळले',
  'server fallback client seed': 'सर्व्हरचा फॉलबॅक क्लायंट सीड',
  Verified: 'पडताळणी झाली',
  Failed: 'अपयशी',
  'Proof ready': 'पुरावा तयार',
  'Game ID': 'गेम आयडी',
  'Seed fingerprint (SHA-256, shown before roll 1)': 'सीडची फिंगरप्रिंट (SHA-256, पहिल्या फाश्यापूर्वी दाखवली)',
  'Server seed (revealed after the game)': 'सर्व्हर सीड (खेळानंतर उघड केला)',
  'Client seed (locked before roll 1)': 'क्लायंट सीड (पहिल्या फाश्यापूर्वी निश्चित)',
  'Show all {count} rolled numbers': 'सर्व {count} फास्यांचे आकडे दाखवा',
  'Roll {number}': 'फासा {number}',
  'Verified: the fingerprint matches the revealed seed, and all {count} rolls match the formula.':
    'पडताळले: फिंगरप्रिंट उघड केलेल्या सीडशी जुळते आणि सर्व {count} फासे सूत्रानुसार आहेत.',
  'This record did not match.': 'ही नोंद जुळली नाही.',
  'The fingerprint does not match the revealed server seed.':
    'फिंगरप्रिंट उघड केलेल्या सर्व्हर सीडशी जुळत नाही.',
  'Rolls {list} differed.': 'फासे {list} वेगळे होते.',
  'Checking…': 'तपासत आहोत…',
  'Verify again': 'पुन्हा पडताळा',
  'Verify all rolls': 'सर्व फासे पडताळा',
  'Proof copied': 'पुरावा कॉपी झाला',
  'Copy proof': 'पुरावा कॉपी करा',
  'Could not load your proofs.': 'तुमचे पुरावे लोड होऊ शकले नाहीत.',
  'Back to profile': 'प्रोफाइलवर परत',
  'PROVABLY FAIR': 'सिद्ध न्याय्य',
  'Dice fairness': 'फाशांची न्याय्यता',
  'HOW A ROLL IS MADE': 'फासा कसा ठरतो',
  'Open proof for every roll.': 'प्रत्येक फाश्यासाठी खुला पुरावा.',
  'Before roll 1, the server locks a secret seed and shows you its SHA-256 fingerprint. Player devices also add random seeds. When the game ends, the server reveals its secret seed.':
    'पहिल्या फाश्यापूर्वी, सर्व्हर एक गुप्त सीड निश्चित करतो आणि त्याची SHA-256 फिंगरप्रिंट दाखवतो. खेळाडूंची डिव्हाइसही यादृच्छिक सीड जोडतात. खेळ संपल्यावर सर्व्हर आपला गुप्त सीड उघड करतो.',
  'You can then recompute every roll from those seeds and compare it with what you saw. Board positions, players, turns and chip amounts are never used in the roll.':
    'मग तुम्ही त्या सीड्समधून प्रत्येक फासा पुन्हा काढू शकता आणि तुम्ही पाहिलेल्या निकालाशी तुलना करू शकता. बोर्डवरील जागा, खेळाडू, पाळ्या आणि चिप्सचे प्रमाण फाश्यासाठी कधीही वापरले जात नाही.',
  'This page lets you check the maths for yourself. It is not a third-party gaming licence or audit certificate.':
    'हे पान तुम्हाला गणित स्वतः तपासू देते. हे तृतीय-पक्षाचे गेमिंग परवाने किंवा ऑडिट प्रमाणपत्र नाही.',
  'THE FORMULA · {algorithm}': 'सूत्र · {algorithm}',
  'Key = the revealed server seed. Text =': 'की = उघड केलेला सर्व्हर सीड. मजकूर =',
  ', starting with attempt 0.': ', प्रयत्न ० पासून सुरू.',
  'Read the first 4 bytes of the result as a big-endian number from 0 to 4,294,967,295.':
    'निकालातील पहिले ४ बाइट ० ते 4,294,967,295 पर्यंतच्या big-endian आकड्यासारखे वाचा.',
  'If the number is under {limit}, the die is': 'आकडा {limit} पेक्षा कमी असल्यास, फासा आहे',
  'Otherwise add 1 to': 'अन्यथा १ मिळवा',
  'and try again.': 'आणि पुन्हा प्रयत्न करा.',
  'The fingerprint check uses SHA-256. It proves that the revealed server seed is the same seed that was committed before the first roll.':
    'फिंगरप्रिंट तपासणी SHA-256 वापरते. उघड केलेला सर्व्हर सीड पहिल्या फाश्यापूर्वी निश्चित केलेल्या सीडसारखाच आहे, हे ते सिद्ध करते.',
  'REVEALED GAMES': 'उघड केलेले खेळ',
  'Your last games': 'तुमचे शेवटचे खेळ',
  'Last 12': 'शेवटचे १२',
  'Loading your proofs…': 'तुमचे पुरावे लोड होत आहेत…',
  'No finished games yet.': 'अजून कोणताही खेळ पूर्ण झालेला नाही.',
  'Finish a game, then come back here. Its server seed will be revealed, and you can verify every roll.':
    'एक खेळ पूर्ण करा आणि मग येथे परत या. त्याचा सर्व्हर सीड उघड केला जाईल आणि तुम्ही प्रत्येक फासा पडताळू शकता.',
  'Play Ludo Royale with me! Room code {code}. Tap to join: {link}':
    'माझ्यासोबत लुडो रॉयल खेळा! रूम कोड {code}. सामील होण्यासाठी टॅप करा: {link}',
  'Copy this link and send it on WhatsApp: {link}': 'ही लिंक कॉपी करा आणि व्हॉट्सअॅपवर पाठवा: {link}',
  'Share on WhatsApp': 'व्हॉट्सअॅपवर शेअर करा',
  'A bot fills this seat at the start': 'सुरुवातीला ही जागा एक बॉट भरेल',
  'Open seats get a bot when you start. Start with 2, 3 or 4 players.':
    'खेळ सुरू केल्यावर रिक्त जागांवर बॉट बसतो. २, ३ किंवा ४ खेळाडूंसह सुरू करा.',
  'The host fills empty seats with bots when the game starts.':
    'खेळ सुरू झाल्यावर होस्ट रिक्त जागा बॉटने भरतो.',
  'You need at least two seats to start. Add a bot, invite a friend, or turn on bot fill.':
    'सुरू करण्यासाठी किमान दोन जागा लागतात. बॉट जोडा, मित्राला आमंत्रित करा, किंवा बॉट फिल सुरू करा.',
  'Invite at least one friend to start. Bots fill only the empty seats.':
    'सुरू करण्यासाठी किमान एका मित्राला आमंत्रित करा. बॉट फक्त रिक्त जागा भरतात.'
};

export default dict;
