import type { Dict } from '../types';

/** Profile screen (Marathi). */
const dict: Dict = {
  'Each player starts with four tokens in their yard.':
    'प्रत्येक खेळाडूच्या बेसमध्ये चार गोट्या असतात.',
  'Roll a 6 to move a token onto your coloured start square.':
    'गोटी तुमच्या रंगाच्या सुरुवातीच्या चौकोनावर आणण्यासाठी 6 टाका.',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.':
    'फास्यावरील आकड्यानुसार घड्याळाच्या दिशेने चाला. गोट्या एकाच चौकोनावर राहू शकतात; कोणताही अडथळा नसतो.',
  'Land on an opponent on a normal square to send them back to their yard.':
    'साध्या चौकोनावर विरोधकाच्या गोटीवर पोहोचल्यास ती त्याच्या बेसवर परत जाते.',
  'Start squares and star squares are safe. No token can be captured there.':
    'सुरुवातीचे चौकोन आणि तारे असलेले चौकोन सुरक्षित असतात. तिथे कोणतीही गोटी कॅप्चर होत नाही.',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.':
    '6, कॅप्चर किंवा गोटी घरी पोहोचल्यास आणखी एक फेक मिळते. सलग तीन 6 आले तर वारी पुढे जाते.',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.':
    'तुम्हाला फासा टाकण्यासाठी 10 सेकंद आणि चाल निवडण्यासाठी 10 सेकंद मिळतात. वेळ संपल्यास खेळ तुमच्यावतीने चाल करतो. {max} टाइमआउटनंतर, पुढच्या टाइमआउटने तुम्ही खेळाबाहेर होता आणि बॉट तुमची जागा घेतो. पास अँड प्ले आणि जिथे एकच माणूस व बॉट असतात तिथे पाळीचा टाइमर नसतो.',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':
    'तुमचे कनेक्शन तुटल्यास, ऑटो-प्ले तुमच्या वाऱ्या खेळतो आणि तुम्ही परत सामील होण्यासाठी सुमारे 90 सेकंद तुमची जागा राखून ठेवली जाते. वेळेत परत न आल्यास, बॉट तुमची जागा घेतो आणि तुमची एंट्री बक्षीस निधीतच राहते.',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':
    'सर्व चार गोट्या पहिल्या घरी पोहोचवणारा खेळाडू पहिले स्थान आणि बक्षीस जिंकतो. दुसरा खेळाडू पूर्ण करेपर्यंत खेळ चालू राहतो; दुसऱ्या स्थानावरच्या खेळाडूला त्याची एंट्री फी परत मिळते.',

  '{name} removed from friends.': 'मित्रांमधून {name} ला काढले.',
  'Could not remove friend.': 'मित्र काढता आला नाही.',
  '{name} is now your friend.': '{name} आता तुमचा मित्र आहे.',
  'Request from {name} declined.': '{name} ची विनंती नाकारली.',
  'Could not answer the friend request.': 'मैत्रीच्या विनंतीला उत्तर देता आले नाही.',
  'Request to {name} cancelled.': '{name} ला पाठवलेली विनंती रद्द केली.',
  'Could not cancel the request.': 'विनंती रद्द करता आली नाही.',
  'Could not unblock player.': 'खेळाडू अनब्लॉक करता आला नाही.',
  '{name} unblocked.': '{name} अनब्लॉक केला.',
  'Could not create a recovery code.': 'रिकव्हरी कोड तयार करता आला नाही.',
  'Recovery code copied.': 'रिकव्हरी कोड कॉपी झाला.',
  'Select the code and copy it by hand.': 'कोड निवडा आणि हाताने कॉपी करा.',
  'Enter your recovery code.': 'तुमचा रिकव्हरी कोड टाका.',
  'Could not restore that account.': 'ते खाते पुनर्संचयित करता आले नाही.',
  'Your data file was downloaded.': 'तुमची डेटा फाइल डाउनलोड झाली.',
  'Could not export your data.': 'तुमचा डेटा एक्सपोर्ट करता आला नाही.',
  'Enter your email address.': 'तुमचा ईमेल पत्ता टाका.',
  'Use at least 8 characters for your password.': 'पासवर्डसाठी कमीत कमी 8 अक्षरे वापरा.',
  'Account created. Your progress is saved.': 'खाते तयार झाले. तुमची प्रगती जतन झाली आहे.',
  'Signed in.': 'साइन इन झाले.',
  'Could not continue.': 'पुढे जाता आले नाही.',
  'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.':
    'या सर्व्हरवर Google साइन-इन अजून सेट केलेले नाही. GOOGLE_CLIENT_ID आणि GOOGLE_CLIENT_SECRET जोडा.',
  'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.':
    'या सर्व्हरवर Microsoft साइन-इन अजून सेट केलेले नाही. MICROSOFT_CLIENT_ID आणि MICROSOFT_CLIENT_SECRET जोडा.',
  'Could not start {provider} sign-in.': '{provider} साइन-इन सुरू करता आले नाही.',
  'Signed out. You are now playing as a guest.': 'साइन आउट झाले. आता तुम्ही पाहुणे म्हणून खेळत आहात.',
  'Could not sign out.': 'साइन आउट करता आले नाही.',
  'Could not delete your account.': 'तुमचे खाते हटवता आले नाही.',
  'Display name updated.': 'दाखवण्याचे नाव अपडेट झाले.',
  'Could not update your name.': 'तुमचे नाव अपडेट करता आले नाही.',

  'Account suspended': 'खाते निलंबित',
  'You cannot join tables or use chat until': 'यापर्यंत तुम्ही टेबलमध्ये सामील होऊ शकत नाही किंवा चॅट वापरू शकत नाही:',
  'Reason: {reason}.': 'कारण: {reason}.',
  'MEMBER SINCE {date}': '{date} पासून सदस्य',
  'Change name': 'नाव बदला',
  'PLAYER LEVEL': 'खेळाडू स्तर',
  'Top level reached': 'सर्वोच्च स्तर गाठला',
  '{xp} XP to reach level {level}': 'स्तर {level} गाठण्यासाठी {xp} XP',
  'Next unlock: {name}': 'पुढील अनलॉक: {name}',
  'Keep rolling to climb the ranks.': 'रँक वर जाण्यासाठी फासा टाकत राहा.',
  'Reach level {level} to earn +{amount} chips.': 'स्तर {level} गाठून +{amount} चिप्स मिळवा.',
  'YOUR ACCOUNT': 'तुमचे खाते',
  'Signed in': 'साइन इन',
  'Playing as a guest': 'पाहुणे म्हणून खेळत आहात',
  'Google linked': 'Google जोडलेले',
  'Microsoft linked': 'Microsoft जोडलेले',
  'Email + password': 'ईमेल + पासवर्ड',
  'Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.':
    'तुमचे चिप्स, स्तर आणि मित्र कोणत्याही डिव्हाइसवर ठेवण्यासाठी कोणताही ईमेल पत्ता जोडा. Gmail, Outlook, Yahoo, iCloud आणि इतर सर्व प्रदाते चालतात. तुमची पाहुणे प्रगती तुमच्यासोबत राहते.',
  'Signing out…': 'साइन आउट होत आहे…',
  'Sign out': 'साइन आउट',
  'Create account or sign in': 'खाते तयार करा किंवा साइन इन करा',
  'Your stats': 'तुमची आकडेवारी',
  'Games played': 'खेळलेले खेळ',
  Wins: 'विजय',
  'Win rate': 'विजय दर',
  'Chips won': 'जिंकलेले चिप्स',
  'Best win streak': 'सर्वोत्तम विजय मालिका',
  'Tokens captured': 'कॅप्चर केलेल्या गोट्या',
  'YOUR CIRCLE': 'तुमचा मित्रपरिवार',
  Friends: 'मित्र',
  '{count} added': '{count} जोडले',
  'None yet': 'अजून कोणी नाही',
  'Friend requests': 'मैत्रीच्या विनंत्या',
  'Friend requests · {count} waiting': 'मैत्रीच्या विनंत्या · {count} प्रलंबित',
  'Level {level} · wants to be your friend': 'स्तर {level} · तुमचा मित्र होऊ इच्छितो',
  'Accept friend request from {name}': '{name} ची मैत्रीची विनंती स्वीकारा',
  Accept: 'स्वीकारा',
  'Decline friend request from {name}': '{name} ची मैत्रीची विनंती नाकारा',
  Decline: 'नकार द्या',
  'Remove {name} from friends': 'मित्रांमधून {name} ला काढा',
  'Removing…': 'काढत आहे…',
  Remove: 'काढा',
  'No friends yet. Tap a player’s picture at a table, then choose':
    'अजून मित्र नाहीत. टेबलवर खेळाडूच्या फोटोवर टॅप करा, मग निवडा',
  'Add friend': 'मित्र जोडा',
  'They get a request to accept or decline here.':
    'त्यांना येथे स्वीकारण्यासाठी किंवा नकार देण्यासाठी विनंती मिळेल.',
  'Sent friend requests': 'पाठवलेल्या मैत्रीच्या विनंत्या',
  'Waiting for an answer': 'उत्तराची वाट पाहत आहे',
  'Request sent': 'विनंती पाठवली',
  'Cancel friend request to {name}': '{name} ला पाठवलेली मैत्रीची विनंती रद्द करा',
  'Cancelling…': 'रद्द करत आहे…',
  MODERATION: 'मॉडरेशन',
  'Blocked players': 'ब्लॉक केलेले खेळाडू',
  '{count} blocked': '{count} ब्लॉक केलेले',
  'Chat hidden at your tables': 'तुमच्या टेबलांवर चॅट लपवलेले',
  'Unblock {name}': '{name} ला अनब्लॉक करा',
  'Unblocking…': 'अनब्लॉक करत आहे…',
  Unblock: 'अनब्लॉक करा',
  'YOUR LOOK': 'तुमचे रूप',
  'At the table': 'टेबलवर',
  Boutique: 'बुटीक',
  Board: 'बोर्ड',
  Dice: 'फासा',
  Avatar: 'अवतार',
  'Sound effects': 'ध्वनी प्रभाव',
  'Dice, captures and wins.': 'फासा, कॅप्चर आणि विजय.',
  'Back up account': 'खात्याचा बॅकअप घ्या',
  'Recovery code is set. Create a new one to replace it.':
    'रिकव्हरी कोड सेट आहे. तो बदलण्यासाठी नवीन कोड तयार करा.',
  'Create a recovery code to open this profile on another device.':
    'ही प्रोफाइल दुसऱ्या डिव्हाइसवर उघडण्यासाठी रिकव्हरी कोड तयार करा.',
  'Restore account': 'खाते पुनर्संचयित करा',
  'Have a recovery code? Move that account to this device.':
    'रिकव्हरी कोड आहे? ते खाते या डिव्हाइसवर आणा.',
  'Download my data': 'माझा डेटा डाउनलोड करा',
  'Preparing your file…': 'तुमची फाइल तयार होत आहे…',
  'Get a JSON copy of your profile and game history.':
    'तुमच्या प्रोफाइल आणि खेळ इतिहासाची JSON प्रत मिळवा.',
  'Dice fairness': 'फास्याची निष्पक्षता',
  'Reveal seeds and verify every roll from your past games.':
    'मागील खेळांमधील सीड उघड करा आणि प्रत्येक फेक पडताळा.',
  'Privacy Policy': 'गोपनीयता धोरण',
  'What we store, why we store it, and how to delete it.':
    'आम्ही काय साठवतो, का साठवतो आणि ते कसे हटवायचे.',
  'Terms of Use': 'वापरण्याच्या अटी',
  'Free-play rules, fair play and purchase terms.':
    'मोफत खेळाचे नियम, निष्पक्ष खेळ आणि खरेदीच्या अटी.',
  'Play chips only': 'फक्त खेळाचे चिप्स',
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'चिप्सना रोख मूल्य नाही आणि ते रोखीत बदलता येत नाहीत. बोनस ब्रेक खेळ कधीही अडवत नाहीत.',
  'Delete account': 'खाते हटवा',
  'Erase your profile, stats, friends, sign-in details and purchase history.':
    'तुमची प्रोफाइल, आकडेवारी, मित्र, साइन-इन तपशील आणि खरेदी इतिहास पुसून टाका.',
  'HOUSE RULES': 'खेळाचे नियम',
  'How to play': 'कसे खेळायचे',
  'PRIVACY POLICY': 'गोपनीयता धोरण',
  'TERMS OF USE': 'वापरण्याच्या अटी',

  'Free-play rules and fair play.': 'मोफत खेळाचे नियम आणि निष्पक्ष खेळ.',
  'Erase your profile, stats, friends and sign-in details.':
    'तुमची प्रोफाइल, आकडेवारी, मित्र आणि साइन-इन तपशील पुसून टाका.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.':
    'Ludo Lotus हे या डिव्हाइसवर साठवलेले पाहुणे खाते वापरते, किंवा तुम्ही जोडलेल्या ईमेल पत्त्यासह खाते वापरते. आम्ही यादृच्छिक खाते आयडी, तुमचे दाखवण्याचे नाव, खेळाची आकडेवारी, मित्र, ब्लॉक केलेले खेळाडू, चिप्स, कॉस्मेटिक वस्तू, दैनिक बक्षिसाची स्थिती आणि फास्याची निष्पक्षता इतिहास साठवतो.',
  'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus हा मोफत, फक्त खेळाच्या चिप्सचा खेळ आहे. चिप्स आणि कॉस्मेटिक वस्तूंना रोख मूल्य नाही आणि ते पैशात बदलता येत नाहीत. तुम्ही पाहुणे म्हणून खेळू शकता किंवा तुमची प्रगती ठेवण्यासाठी ईमेल, Google साइन-इन किंवा Microsoft साइन-इन जोडू शकता.',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.':
    'यामुळे तुमची प्रोफाइल, आकडेवारी, चिप्स, कॉस्मेटिक वस्तू, मित्र, ब्लॉक यादी आणि साइन-इन तपशील पुसला जाईल. हे पूर्ववत करता येणार नाही. तुम्ही सध्या असलेल्या कोणत्याही खेळातील तुमची जागा बॉटला मिळेल.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.':
    'Ludo Lotus हे या डिव्हाइसवर साठवलेले पाहुणे खाते वापरते, किंवा तुम्ही जोडलेल्या ईमेल पत्त्यासह खाते वापरते. आम्ही यादृच्छिक खाते आयडी, तुमचे दाखवण्याचे नाव, खेळाची आकडेवारी, मित्र, ब्लॉक केलेले खेळाडू, चिप्स, कॉस्मेटिक वस्तू, दैनिक बक्षिसाची स्थिती, फास्याची निष्पक्षता इतिहास आणि खरेदी नोंदी साठवतो.',
  'If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.':
    'तुम्ही ईमेल जोडल्यास किंवा Google किंवा Microsoft साइन-इन वापरल्यास, आम्ही तुमचा ईमेल पत्ता आणि तुमच्या पासवर्डचा एकतर्फी हॅश किंवा तुमचा Google किंवा Microsoft खाते आयडी सुद्धा साठवतो. खेळ सुरू असताना टेबल चॅट आणि सुरक्षिततेसाठी मॉडरेशन रिपोर्ट देखील साठवतो. आम्ही तुमचे खरे नाव, फोन नंबर किंवा कार्डचे तपशील गोळा करत नाही.',
  'Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.':
    'डेटा फक्त खेळ चालवण्यासाठी, खेळ निष्पक्ष ठेवण्यासाठी आणि गैरवर्तन हाताळण्यासाठी वापरला जातो. आम्ही वैयक्तिक डेटा विकत नाही. तुम्ही कधीही तुमच्या मित्र यादीतील लोकांना काढू शकता आणि याच स्क्रीनवरून तुमचे संपूर्ण खाते हटवू शकता.',
  'Questions about your data can be sent to': 'तुमच्या डेटाबद्दल प्रश्न येथे पाठवा:',
  'the support contact listed in the app': 'अ‍ॅपमध्ये दिलेला सपोर्ट संपर्क',
  'This is a play-chips-only game.':
    'हे फक्त खेळाच्या चिप्सचा खेळ आहे.',
  'Open the full Privacy Policy': 'संपूर्ण गोपनीयता धोरण उघडा',
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus हा मोफत, फक्त खेळाच्या चिप्सचा खेळ आहे. चिप्स, कॉस्मेटिक वस्तू आणि कमळवाटिका आयटम यांना रोख मूल्य नाही आणि ते पैशात बदलता येत नाहीत. तुम्ही पाहुणे म्हणून खेळू शकता किंवा तुमची प्रगती ठेवण्यासाठी ईमेल, Google साइन-इन किंवा Microsoft साइन-इन जोडू शकता.',
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':
    'निष्पक्ष खेळा. बॉट, स्क्रिप्ट, टेबलचा गैरफायदा घेण्यासाठी एकापेक्षा जास्त खाती किंवा अपमानकारक चॅट वापरू नका. नियम मोडणाऱ्या खेळाडूंना आम्ही काढून टाकू शकतो. टाइमआउट आणि कनेक्शन तुटणे खेळाच्या नियमांतर्गत येते: वारंवार टाइमआउट झाल्यावर किंवा पुन्हा कनेक्ट होण्याची मुदत संपल्यावर, बॉट जागा पूर्ण करतो आणि एंट्री बक्षीस निधीतच राहते.',
  'Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.':
    'फास्याच्या फेकी साठवलेल्या सर्व्हर सीड आणि सार्वजनिक क्लायंट सीडवर आधारित असतात. तुम्ही मागील प्रत्येक फेक फास्याची निष्पक्षता मध्ये पडताळू शकता. हा खेळ जसाच्या तसा दिला आहे; अखंड सेवा किंवा कोणत्याही विशिष्ट निकालाची हमी नाही.',
  'Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.':
    'चिप पॅकच्या किंमती आणि पेमेंट पद्धत तुम्ही पैसे भरण्यापूर्वी दाखवली जाते. कायद्याने परतावा आवश्यक असल्याखेरीज चिप्स आणि कॉस्मेटिक वस्तूंच्या खरेदी अंतिम असतात. कॉस्मेटिक वस्तूंना रोख मूल्य नाही.',
  'We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to':
    'हे नियम मोडणारी खाती आम्ही निलंबित करू शकतो. निलंबित खेळाडू टेबलमध्ये सामील होऊ शकत नाही किंवा चॅट वापरू शकत नाही. प्रश्न येथे पाठवा:',
  'Open the full Terms of Use': 'संपूर्ण वापर अटी उघडा',

  'DELETE ACCOUNT': 'खाते हटवा',
  'Delete this account?': 'हे खाते हटवायचे?',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.':
    'यामुळे तुमची प्रोफाइल, आकडेवारी, चिप्स, कॉस्मेटिक वस्तू, मित्र, ब्लॉक यादी, साइन-इन तपशील आणि खरेदी इतिहास पुसला जाईल. हे पूर्ववत करता येणार नाही. तुम्ही सध्या असलेल्या कोणत्याही खेळातील किंवा रूममधील तुमची जागा बॉटला मिळेल.',
  'Keep account': 'खाते ठेवा',
  'Deleting…': 'हटवत आहे…',
  'Delete for good': 'कायमचे हटवा',
  'ACCOUNT RECOVERY': 'खाते रिकव्हरी',
  'Back up this account': 'या खात्याचा बॅकअप घ्या',
  'A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.':
    'रिकव्हरी कोडने तुम्ही ही प्रोफाइल दुसऱ्या डिव्हाइसवर उघडू शकता. तो गुप्त ठेवा: कोड असलेले कोणीही हे खाते ताब्यात घेऊ शकते. नवीन कोड तयार केल्यास जुना कोड बदलला जातो.',
  'Write this code down now. It is not shown again. Restoring the account signs out the old device.':
    'हा कोड आता लिहून घ्या. तो पुन्हा दाखवला जाणार नाही. खाते पुनर्संचयित केल्यास जुन्या डिव्हाइसवरून साइन आउट होते.',
  'Copy code': 'कोड कॉपी करा',
  'Creating…': 'तयार करत आहे…',
  'Replace code': 'कोड बदला',
  'Create code': 'कोड तयार करा',
  'RESTORE ACCOUNT': 'खाते पुनर्संचयित करा',
  'Move an account to this device': 'खाते या डिव्हाइसवर आणा',
  'Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.':
    'तुमच्या दुसऱ्या डिव्हाइसवरील रिकव्हरी कोड टाका. हे डिव्हाइस त्या प्रोफाइलवर जाईल, आणि जुन्या डिव्हाइसवरून साइन आउट होऊन नवीन पाहुणे खाते सुरू होईल.',
  'Recovery code': 'रिकव्हरी कोड',
  'Restoring…': 'पुनर्संचयित करत आहे…',

  'Create your account': 'तुमचे खाते तयार करा',
  'Welcome back': 'पुन्हा स्वागत आहे',
  'Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.':
    'तुमचे चिप्स, स्तर आणि मित्र कोणत्याही डिव्हाइसवर ठेवण्यासाठी कोणताही ईमेल पत्ता आणि पासवर्ड वापरा. तुमची पाहुणे प्रगती तुमच्यासोबत जाते.',
  'Sign in with your email and password to open your account on this device.':
    'हे खाते या डिव्हाइसवर उघडण्यासाठी तुमचा ईमेल आणि पासवर्ड टाकून साइन इन करा.',
  'Account option': 'खाते पर्याय',
  'Create account': 'खाते तयार करा',
  'Sign in': 'साइन इन',
  'Continue with Google': 'Google सह सुरू ठेवा',
  'Google sign-in is not available on this server yet.':
    'या सर्व्हरवर Google साइन-इन अजून उपलब्ध नाही.',
  'Continue with Microsoft': 'Microsoft सह सुरू ठेवा',
  'Microsoft sign-in is not available on this server yet. Email works with every provider.':
    'या सर्व्हरवर Microsoft साइन-इन अजून उपलब्ध नाही. ईमेल सर्व प्रदात्यांसोबत चालतो.',
  'or use any email address': 'किंवा कोणताही ईमेल पत्ता वापरा',
  'Email address': 'ईमेल पत्ता',
  Password: 'पासवर्ड',
  'At least 8 characters': 'कमीत कमी 8 अक्षरे',
  'Your password': 'तुमचा पासवर्ड',
  'Hide password': 'पासवर्ड लपवा',
  'Show password': 'पासवर्ड दाखवा',
  'Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.':
    'कोणत्याही ईमेल प्रदात्यासह चालते. कमीत कमी 8 अक्षरे आणि अन्यत्र न वापरलेला पासवर्ड वापरा.',
  'Please wait…': 'कृपया थांबा…',
  'Not now': 'आता नको',
  'By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.':
    'पुढे जाताना तुम्ही प्रोफाइलमधील वापर अटी आणि गोपनीयता धोरण मान्य करता. आम्ही तुमचा ईमेल फक्त साइन-इन आणि खाते सपोर्टसाठी वापरतो.',
  'DISPLAY NAME': 'दाखवण्याचे नाव',
  'What should the table call you?': 'टेबलवर तुम्हाला काय म्हणावे?',
  'Display name': 'दाखवण्याचे नाव',
  'Your name': 'तुमचे नाव',
  '2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.':
    '2–16 अक्षरे. अक्षरे, संख्या, रिक्त जागा आणि साधी विरामचिन्हे. अपमानकारक शब्द किंवा संपर्क तपशील नकोत.',
  'Saving…': 'जतन करत आहे…',
  'Save name': 'नाव जतन करा',
  'Notifications are off.': 'सूचना बंद आहेत.',
  'Notifications are on for this device.': 'या डिव्हाइसवर सूचना सुरू आहेत.',
  Notifications: 'सूचना',
  'This browser cannot show notifications. On iPhone, add the app to your Home Screen first.':
    'हा ब्राउझर सूचना दाखवू शकत नाही. iPhone वर आधी अॅप होम स्क्रीनवर जोडा.',
  'Notifications are blocked. Allow them in your browser settings for this site.':
    'सूचना ब्लॉक आहेत. या साइटसाठी ब्राउझर सेटिंग्जमध्ये परवानगी द्या.',
  'On for this device: your turn, friend requests and friends online.':
    'या डिव्हाइसवर सुरू: तुमची पाळी, मैत्रीच्या विनंत्या आणि मित्र ऑनलाइन आल्यावर.',
  'Get alerts for your turn, friend requests and when friends come online.':
    'तुमची पाळी, मैत्रीच्या विनंत्या आणि मित्र ऑनलाइन आल्यावर सूचना मिळवा.',
  'This browser cannot show notifications.': 'हा ब्राउझर सूचना दाखवू शकत नाही.',
  'Notifications are blocked in your browser settings.': 'तुमच्या ब्राउझर सेटिंग्जमध्ये सूचना ब्लॉक आहेत.',
  'Notifications were not allowed.': 'सूचनांना परवानगी दिली गेली नाही.',
  'Notifications are not available right now.': 'सध्या सूचना उपलब्ध नाहीत.',
  'Notifications are not ready yet. Reload the app and try again.':
    'सूचना अजून तयार नाहीत. अॅप रीलोड करा आणि पुन्हा प्रयत्न करा.',
  'Could not turn on notifications.': 'सूचना सुरू करता आल्या नाहीत.',
  'Send test notification': 'चाचणी सूचना पाठवा',
  'Test notification sent. Check your device.': 'चाचणी सूचना पाठवली. तुमचे डिव्हाइस तपासा.',
  'Turn on notifications on this device first.': 'आधी या डिव्हाइसवर सूचना सुरू करा.',
  'Could not send the test notification.': 'चाचणी सूचना पाठवता आली नाही.'
};

export default dict;
