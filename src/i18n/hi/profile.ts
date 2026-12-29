import type { Dict } from '../types';

/** Profile screen (Hindi). */
const dict: Dict = {
  'Each player starts with four tokens in their yard.':
    'हर खिलाड़ी के अपने बेस में चार गोटियाँ होती हैं।',
  'Roll a 6 to move a token onto your coloured start square.':
    'गोटी को अपने रंग वाले स्टार्ट खाने पर ले जाने के लिए 6 आना चाहिए।',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.':
    'पासे के नंबर के बराबर गोटी घड़ी की दिशा में आगे बढ़ाएँ। गोटियाँ एक ही खाने पर रह सकती हैं; कोई रुकावट नहीं होती।',
  'Land on an opponent on a normal square to send them back to their yard.':
    'सामान्य खाने पर प्रतिद्वंद्वी की गोटी पर पहुँचने से वह उसके बेस में वापस चली जाती है।',
  'Start squares and star squares are safe. No token can be captured there.':
    'स्टार्ट खाने और तारे वाले खाने सुरक्षित हैं। वहाँ कोई गोटी नहीं काटी जा सकती।',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.':
    '6, किसी गोटी को काटना, या घर पहुँचने पर एक और बारी मिलती है। लगातार तीन 6 आने पर बारी अगले खिलाड़ी को मिलती है।',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.':
    'आपको पासा फेंकने के लिए 10 सेकंड और चाल चुनने के लिए 10 सेकंड मिलते हैं। समय खत्म होने पर खेल आपके लिए कदम उठाता है। {max} बार समय खत्म होने के बाद, अगली बार आपको खेल से हटा दिया जाता है और एक बॉट आपकी जगह लेता है। पास एंड प्ले और जिन मेज़ों पर एक ही इंसान और बॉट हों, वहाँ बारी का कोई टाइमर नहीं होता।',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':
    'अगर आपका कनेक्शन टूट जाए, तो ऑटो-प्ले आपकी बारियाँ निभाता है और आपकी सीट लगभग 90 सेकंड तक सुरक्षित रहती है ताकि आप लौट सकें। समय पर वापस न आने पर एक बॉट आपकी सीट ले लेता है और आपकी एंट्री इनाम राशि में रहती है।',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':
    'जो खिलाड़ी सबसे पहले अपनी चारों गोटियाँ घर पहुँचाता है, वह पहला स्थान और इनाम जीतता है। खेल तब तक चलता है जब तक दूसरा खिलाड़ी भी पूरा न कर ले; दूसरे स्थान वाले को उसकी एंट्री फ़ीस वापस मिलती है।',

  '{name} removed from friends.': '{name} को दोस्तों से हटा दिया गया।',
  'Could not remove friend.': 'दोस्त को हटाया नहीं जा सका।',
  '{name} is now your friend.': '{name} अब आपका दोस्त है।',
  'Request from {name} declined.': '{name} का अनुरोध अस्वीकार कर दिया गया।',
  'Could not answer the friend request.': 'दोस्ती के अनुरोध का जवाब नहीं दिया जा सका।',
  'Request to {name} cancelled.': '{name} को भेजा गया अनुरोध रद्द कर दिया गया।',
  'Could not cancel the request.': 'अनुरोध रद्द नहीं किया जा सका।',
  'Could not unblock player.': 'खिलाड़ी को अनब्लॉक नहीं किया जा सका।',
  '{name} unblocked.': '{name} को अनब्लॉक कर दिया गया।',
  'Could not create a recovery code.': 'रिकवरी कोड नहीं बनाया जा सका।',
  'Recovery code copied.': 'रिकवरी कोड कॉपी हो गया।',
  'Select the code and copy it by hand.': 'कोड चुनें और उसे हाथ से कॉपी करें।',
  'Enter your recovery code.': 'अपना रिकवरी कोड डालें।',
  'Could not restore that account.': 'वह खाता रिस्टोर नहीं किया जा सका।',
  'Your data file was downloaded.': 'आपकी डेटा फ़ाइल डाउनलोड हो गई।',
  'Could not export your data.': 'आपका डेटा एक्सपोर्ट नहीं किया जा सका।',
  'Enter your email address.': 'अपना ईमेल पता डालें।',
  'Use at least 8 characters for your password.': 'पासवर्ड में कम से कम 8 अक्षर रखें।',
  'Account created. Your progress is saved.': 'खाता बन गया। आपकी प्रगति सेव है।',
  'Signed in.': 'साइन इन हो गया।',
  'Could not continue.': 'आगे नहीं बढ़ा जा सका।',
  'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.':
    'इस सर्वर पर Google से साइन-इन अभी सेट नहीं है। GOOGLE_CLIENT_ID और GOOGLE_CLIENT_SECRET जोड़ें।',
  'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.':
    'इस सर्वर पर Microsoft से साइन-इन अभी सेट नहीं है। MICROSOFT_CLIENT_ID और MICROSOFT_CLIENT_SECRET जोड़ें।',
  'Could not start {provider} sign-in.': '{provider} से साइन-इन शुरू नहीं हो सका।',
  'Signed out. You are now playing as a guest.': 'साइन आउट हो गया। अब आप मेहमान के रूप में खेल रहे हैं।',
  'Could not sign out.': 'साइन आउट नहीं हो सका।',
  'Could not delete your account.': 'आपका खाता हटाया नहीं जा सका।',
  'Display name updated.': 'डिस्प्ले नाम अपडेट हो गया।',
  'Could not update your name.': 'आपका नाम अपडेट नहीं हो सका।',

  'Account suspended': 'खाता निलंबित है',
  'You cannot join tables or use chat until': 'आप तब तक किसी टेबल में शामिल नहीं हो सकते और चैट नहीं कर सकते जब तक',
  'Reason: {reason}.': 'कारण: {reason}।',
  'MEMBER SINCE {date}': '{date} से सदस्य',
  'Change name': 'नाम बदलें',
  'PLAYER LEVEL': 'खिलाड़ी स्तर',
  'Top level reached': 'सबसे ऊँचा स्तर पा लिया',
  '{xp} XP to reach level {level}': 'स्तर {level} तक पहुँचने के लिए {xp} XP',
  'Next unlock: {name}': 'अगला अनलॉक: {name}',
  'Keep rolling to climb the ranks.': 'रैंक बढ़ाने के लिए पासा फेंकते रहें।',
  'Reach level {level} to earn +{amount} chips.': 'स्तर {level} पर पहुँचकर +{amount} चिप्स कमाएँ।',
  'YOUR ACCOUNT': 'आपका खाता',
  'Signed in': 'साइन इन है',
  'Playing as a guest': 'मेहमान के रूप में खेल रहे हैं',
  'Google linked': 'Google जुड़ा है',
  'Microsoft linked': 'Microsoft जुड़ा है',
  'Email + password': 'ईमेल + पासवर्ड',
  'Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.':
    'अपनी चिप्स, स्तर और दोस्तों को किसी भी डिवाइस पर रखने के लिए कोई भी ईमेल पता जोड़ें। Gmail, Outlook, Yahoo, iCloud और अन्य प्रदाता सभी काम करते हैं। आपकी मेहमान प्रगति आपके साथ रहती है।',
  'Signing out…': 'साइन आउट हो रहा है…',
  'Sign out': 'साइन आउट',
  'Create account or sign in': 'खाता बनाएँ या साइन इन करें',
  'Your stats': 'आपके आँकड़े',
  'Games played': 'खेले गए खेल',
  Wins: 'जीत',
  'Win rate': 'जीत दर',
  'Chips won': 'जीती गई चिप्स',
  'Best win streak': 'सबसे लंबी लगातार जीत',
  'Tokens captured': 'काटी गई गोटियाँ',
  'YOUR CIRCLE': 'आपका दायरा',
  Friends: 'दोस्त',
  '{count} added': '{count} जोड़े गए',
  'None yet': 'अभी कोई नहीं',
  'Friend requests': 'दोस्ती के अनुरोध',
  'Friend requests · {count} waiting': 'दोस्ती के अनुरोध · {count} बाकी',
  'Level {level} · wants to be your friend': 'स्तर {level} · आपका दोस्त बनना चाहता है',
  'Accept friend request from {name}': '{name} का दोस्ती अनुरोध स्वीकार करें',
  Accept: 'स्वीकारें',
  'Decline friend request from {name}': '{name} का दोस्ती अनुरोध अस्वीकार करें',
  Decline: 'अस्वीकारें',
  'Remove {name} from friends': '{name} को दोस्तों से हटाएँ',
  'Removing…': 'हटाया जा रहा है…',
  Remove: 'हटाएँ',
  'No friends yet. Tap a player’s picture at a table, then choose':
    'अभी कोई दोस्त नहीं। टेबल पर किसी खिलाड़ी की तस्वीर पर टैप करें, फिर चुनें',
  'Add friend': 'दोस्त जोड़ें',
  'They get a request to accept or decline here.':
    'उन्हें यहाँ स्वीकार या अस्वीकार करने का अनुरोध मिलेगा।',
  'Sent friend requests': 'भेजे गए अनुरोध',
  'Waiting for an answer': 'जवाब का इंतज़ार',
  'Request sent': 'अनुरोध भेजा गया',
  'Cancel friend request to {name}': '{name} को भेजा अनुरोध रद्द करें',
  'Cancelling…': 'रद्द हो रहा है…',
  MODERATION: 'मॉडरेशन',
  'Blocked players': 'ब्लॉक किए गए खिलाड़ी',
  '{count} blocked': '{count} ब्लॉक',
  'Chat hidden at your tables': 'आपकी टेबल पर चैट छिपी है',
  'Unblock {name}': '{name} को अनब्लॉक करें',
  'Unblocking…': 'अनब्लॉक हो रहा है…',
  Unblock: 'अनब्लॉक',
  'YOUR LOOK': 'आपका लुक',
  'At the table': 'टेबल पर',
  Boutique: 'बुटीक',
  Board: 'बोर्ड',
  Dice: 'पासा',
  Avatar: 'अवतार',
  'Sound effects': 'ध्वनि प्रभाव',
  'Dice, captures and wins.': 'पासा, गोटी काटना और जीत।',
  'Back up account': 'खाता बैकअप करें',
  'Recovery code is set. Create a new one to replace it.':
    'रिकवरी कोड सेट है। बदलने के लिए नया बनाएँ।',
  'Create a recovery code to open this profile on another device.':
    'दूसरे डिवाइस पर यह प्रोफ़ाइल खोलने के लिए रिकवरी कोड बनाएँ।',
  'Restore account': 'खाता रिस्टोर करें',
  'Have a recovery code? Move that account to this device.':
    'रिकवरी कोड है? उस खाते को इस डिवाइस पर लाएँ।',
  'Download my data': 'मेरा डेटा डाउनलोड करें',
  'Preparing your file…': 'आपकी फ़ाइल तैयार हो रही है…',
  'Get a JSON copy of your profile and game history.':
    'अपनी प्रोफ़ाइल और गेम इतिहास की JSON कॉपी पाएँ।',
  'Dice fairness': 'पासे की निष्पक्षता',
  'Reveal seeds and verify every roll from your past games.':
    'सीड देखें और अपने पिछले खेलों की हर रोल को जाँचें।',
  'Privacy Policy': 'गोपनीयता नीति',
  'What we store, why we store it, and how to delete it.':
    'हम क्या रखते हैं, क्यों रखते हैं और उसे कैसे हटाएँ।',
  'Terms of Use': 'उपयोग की शर्तें',
  'Free-play rules, fair play and purchase terms.':
    'मुफ़्त खेल के नियम, निष्पक्ष खेल और खरीद की शर्तें।',
  'Play chips only': 'केवल खेलने वाली चिप्स',
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'चिप्स का कोई नकद मूल्य नहीं है और उन्हें नकद नहीं किया जा सकता। बोनस ब्रेक खेल को कभी नहीं रोकते।',
  'Delete account': 'खाता हटाएँ',
  'Erase your profile, stats, friends, sign-in details and purchase history.':
    'आपकी प्रोफ़ाइल, आँकड़े, दोस्त, साइन-इन विवरण और खरीद इतिहास मिटाएँ।',
  'HOUSE RULES': 'घर के नियम',
  'How to play': 'कैसे खेलें',
  'PRIVACY POLICY': 'गोपनीयता नीति',
  'TERMS OF USE': 'उपयोग की शर्तें',

  'Free-play rules and fair play.': 'मुफ़्त खेल के नियम और निष्पक्ष खेल।',
  'Erase your profile, stats, friends and sign-in details.':
    'अपनी प्रोफ़ाइल, आँकड़े, दोस्त और साइन-इन विवरण मिटाएँ।',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.':
    'Ludo Lotus इस डिवाइस पर सेव मेहमान खाते का उपयोग करता है, या आपके द्वारा जोड़े गए ईमेल पते वाले खाते का। हम एक रैंडम खाता ID, आपका डिस्प्ले नाम, गेम आँकड़े, दोस्त, ब्लॉक किए गए खिलाड़ी, चिप्स, कॉस्मेटिक आइटम, दैनिक इनाम की स्थिति और पासे की निष्पक्षता का इतिहास रखते हैं।',
  'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus एक मुफ़्त, केवल चिप्स वाला खेल है। चिप्स और कॉस्मेटिक आइटम का कोई नकद मूल्य नहीं है और उन्हें पैसे में नहीं बदला जा सकता। आप मेहमान के रूप में खेल सकते हैं या ईमेल, Google साइन-इन या Microsoft साइन-इन जोड़कर अपनी प्रगति सुरक्षित रख सकते हैं।',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.':
    'इससे आपकी प्रोफ़ाइल, आँकड़े, चिप्स, कॉस्मेटिक आइटम, दोस्त, ब्लॉक सूची और साइन-इन विवरण मिट जाएँगे। इसे वापस नहीं लाया जा सकता। आप जिस भी गेम में हैं, वहाँ आपकी सीट एक बॉट को मिल जाएगी।',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.':
    'Ludo Lotus इस डिवाइस पर सेव मेहमान खाते का उपयोग करता है, या आपके द्वारा जोड़े गए ईमेल पते वाले खाते का। हम एक रैंडम खाता ID, आपका डिस्प्ले नाम, गेम आँकड़े, दोस्त, ब्लॉक किए गए खिलाड़ी, चिप्स, कॉस्मेटिक आइटम, दैनिक इनाम की स्थिति, पासे की निष्पक्षता का इतिहास और खरीद रिकॉर्ड रखते हैं।',
  'If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.':
    'अगर आप ईमेल जोड़ते हैं या Google या Microsoft से साइन-इन करते हैं, तो हम आपका ईमेल पता और आपके पासवर्ड का वन-वे हैश या आपकी Google/Microsoft खाता ID भी रखते हैं। खेल खुला रहने के दौरान हम टेबल चैट और सुरक्षा के लिए मॉडरेशन रिपोर्ट भी रखते हैं। हम आपका असली नाम, फ़ोन नंबर या कार्ड विवरण नहीं लेते।',
  'Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.':
    'डेटा का उपयोग केवल खेल चलाने, निष्पक्ष खेल बनाए रखने और दुरुपयोग संभालने के लिए होता है। हम व्यक्तिगत डेटा नहीं बेचते। आप कभी भी अपनी दोस्त सूची से लोगों को हटा सकते हैं, और इस स्क्रीन से अपना पूरा खाता हटा सकते हैं।',
  'Questions about your data can be sent to': 'अपने डेटा के बारे में सवाल यहाँ भेजें:',
  'the support contact listed in the app': 'ऐप में दिया गया सपोर्ट संपर्क',
  'This is a play-chips-only game.': 'यह केवल चिप्स वाला खेल है।',
  'Open the full Privacy Policy': 'पूरी गोपनीयता नीति खोलें',
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus एक मुफ़्त, केवल चिप्स वाला खेल है। चिप्स, कॉस्मेटिक आइटम और कमल उद्यान आइटम का कोई नकद मूल्य नहीं है और उन्हें पैसे में नहीं बदला जा सकता। आप मेहमान के रूप में खेल सकते हैं या ईमेल, Google साइन-इन या Microsoft साइन-इन जोड़कर अपनी प्रगति सुरक्षित रख सकते हैं।',
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':
    'निष्पक्ष खेलें। बॉट, स्क्रिप्ट, टेबल का फ़ायदा उठाने के लिए कई खाते, या गलत चैट का उपयोग न करें। नियम तोड़ने वाले खिलाड़ियों को हम हटा सकते हैं। समय खत्म होने और डिस्कनेक्ट पर खेल के नियम लागू होते हैं: बार-बार समय खत्म होने पर, या रीकनेक्ट समय खत्म होने पर, एक बॉट सीट पूरी करता है और एंट्री इनाम राशि में रहती है।',
  'Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.':
    'पासे की रोल में सर्वर का पहले से तय सीड और सार्वजनिक क्लाइंट सीड होता है। आप पिछली हर रोल को पासे की निष्पक्षता में जाँच सकते हैं। खेल जैसा है वैसा दिया गया है, बिना किसी रुकावट या किसी खास नतीजे की गारंटी के।',
  'Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.':
    'चिप पैक की कीमतें और भुगतान तरीका भुगतान से पहले दिखाए जाते हैं। चिप्स और कॉस्मेटिक आइटम की खरीद अंतिम होती है, सिवाय जहाँ कानून रिफ़ंड माँगता है। कॉस्मेटिक आइटम का कोई नकद मूल्य नहीं है।',
  'We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to':
    'इन नियमों को तोड़ने वाले खातों को हम निलंबित कर सकते हैं। निलंबित खिलाड़ी किसी टेबल में शामिल नहीं हो सकता और चैट नहीं कर सकता। सवाल यहाँ भेजें:',
  'Open the full Terms of Use': 'पूरी उपयोग शर्तें खोलें',

  'DELETE ACCOUNT': 'खाता हटाएँ',
  'Delete this account?': 'यह खाता हटाएँ?',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.':
    'इससे आपकी प्रोफ़ाइल, आँकड़े, चिप्स, कॉस्मेटिक आइटम, दोस्त, ब्लॉक सूची, साइन-इन विवरण और खरीद इतिहास मिट जाएँगे। इसे वापस नहीं लाया जा सकता। आप जिस भी गेम या रूम में हैं, वहाँ आपकी सीट एक बॉट को मिल जाएगी।',
  'Keep account': 'खाता रखें',
  'Deleting…': 'हटाया जा रहा है…',
  'Delete for good': 'हमेशा के लिए हटाएँ',
  'ACCOUNT RECOVERY': 'खाता रिकवरी',
  'Back up this account': 'इस खाते का बैकअप लें',
  'A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.':
    'रिकवरी कोड से आप यह प्रोफ़ाइल दूसरे डिवाइस पर खोल सकते हैं। इसे गुप्त रखें: कोड वाला कोई भी व्यक्ति यह खाता ले सकता है। नया कोड बनाने पर पुराना बदल जाता है।',
  'Write this code down now. It is not shown again. Restoring the account signs out the old device.':
    'इस कोड को अभी लिख लें। यह दोबारा नहीं दिखेगा। खाता रिस्टोर करने पर पुराने डिवाइस से साइन आउट हो जाएगा।',
  'Copy code': 'कोड कॉपी करें',
  'Creating…': 'बनाया जा रहा है…',
  'Replace code': 'कोड बदलें',
  'Create code': 'कोड बनाएँ',
  'RESTORE ACCOUNT': 'खाता रिस्टोर करें',
  'Move an account to this device': 'खाते को इस डिवाइस पर लाएँ',
  'Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.':
    'अपने दूसरे डिवाइस का रिकवरी कोड डालें। यह डिवाइस उस प्रोफ़ाइल पर चला जाएगा, और पुराने डिवाइस से साइन आउट होकर वह नए मेहमान के रूप में शुरू होगा।',
  'Recovery code': 'रिकवरी कोड',
  'Restoring…': 'रिस्टोर हो रहा है…',

  'Create your account': 'अपना खाता बनाएँ',
  'Welcome back': 'वापसी पर स्वागत है',
  'Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.':
    'किसी भी ईमेल पते और पासवर्ड से अपनी चिप्स, स्तर और दोस्तों को हर डिवाइस पर रखें। आपकी मेहमान प्रगति आपके साथ चलती है।',
  'Sign in with your email and password to open your account on this device.':
    'इस डिवाइस पर अपना खाता खोलने के लिए ईमेल और पासवर्ड से साइन इन करें।',
  'Account option': 'खाता विकल्प',
  'Create account': 'खाता बनाएँ',
  'Sign in': 'साइन इन',
  'Continue with Google': 'Google से जारी रखें',
  'Google sign-in is not available on this server yet.':
    'इस सर्वर पर Google साइन-इन अभी उपलब्ध नहीं है।',
  'Continue with Microsoft': 'Microsoft से जारी रखें',
  'Microsoft sign-in is not available on this server yet. Email works with every provider.':
    'इस सर्वर पर Microsoft साइन-इन अभी उपलब्ध नहीं है। ईमेल हर प्रदाता के साथ काम करता है।',
  'or use any email address': 'या कोई भी ईमेल पता उपयोग करें',
  'Email address': 'ईमेल पता',
  Password: 'पासवर्ड',
  'At least 8 characters': 'कम से कम 8 अक्षर',
  'Your password': 'आपका पासवर्ड',
  'Hide password': 'पासवर्ड छिपाएँ',
  'Show password': 'पासवर्ड दिखाएँ',
  'Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.':
    'किसी भी ईमेल प्रदाता के साथ काम करता है। कम से कम 8 अक्षर और ऐसा पासवर्ड रखें जो आप कहीं और उपयोग न करते हों।',
  'Please wait…': 'कृपया रुकें…',
  'Not now': 'अभी नहीं',
  'By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.':
    'जारी रखने पर आप प्रोफ़ाइल में दी गई उपयोग की शर्तों और गोपनीयता नीति से सहमत होते हैं। हम आपका ईमेल केवल साइन-इन और खाता सहायता के लिए उपयोग करते हैं।',
  'DISPLAY NAME': 'डिस्प्ले नाम',
  'What should the table call you?': 'टेबल पर आपको क्या नाम से बुलाया जाए?',
  'Display name': 'डिस्प्ले नाम',
  'Your name': 'आपका नाम',
  '2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.':
    '2–16 अक्षर। अक्षर, अंक, स्पेस और सरल विराम चिह्न। कोई अपमानजनक शब्द या संपर्क विवरण नहीं।',
  'Saving…': 'सेव हो रहा है…',
  'Save name': 'नाम सेव करें',
  'Notifications are off.': 'सूचनाएँ बंद हैं।',
  'Notifications are on for this device.': 'इस डिवाइस पर सूचनाएँ चालू हैं।',
  Notifications: 'सूचनाएँ',
  'This browser cannot show notifications. On iPhone, add the app to your Home Screen first.': 'यह ब्राउज़र सूचनाएँ नहीं दिखा सकता। iPhone पर पहले ऐप को होम स्क्रीन में जोड़ें।',
  'Notifications are blocked. Allow them in your browser settings for this site.': 'सूचनाएँ ब्लॉक हैं। इस साइट के लिए ब्राउज़र की सेटिंग में इन्हें अनुमति दें।',
  'On for this device: your turn, friend requests and friends online.': 'इस डिवाइस पर चालू: आपकी बारी, दोस्ती के अनुरोध और दोस्तों के ऑनलाइन आने पर।',
  'Get alerts for your turn, friend requests and when friends come online.': 'अपनी बारी, दोस्ती के अनुरोध और दोस्तों के ऑनलाइन आने पर सूचना पाएँ।',
  'This browser cannot show notifications.': 'यह ब्राउज़र सूचनाएँ नहीं दिखा सकता।',
  'Notifications are blocked in your browser settings.': 'ब्राउज़र की सेटिंग में सूचनाएँ ब्लॉक हैं।',
  'Notifications were not allowed.': 'सूचनाओं की अनुमति नहीं दी गई।',
  'Notifications are not available right now.': 'सूचनाएँ अभी उपलब्ध नहीं हैं।',
  'Notifications are not ready yet. Reload the app and try again.': 'सूचनाएँ अभी तैयार नहीं हैं। ऐप रीलोड करें और फिर कोशिश करें।',
  'Could not turn on notifications.': 'सूचनाएँ चालू नहीं हो सकीं।',
  'Send test notification': 'टेस्ट सूचना भेजें',
  'Test notification sent. Check your device.': 'टेस्ट सूचना भेज दी गई। अपने डिवाइस पर देखें।',
  'Turn on notifications on this device first.': 'पहले इस डिवाइस पर सूचनाएँ चालू करें।',
  'Could not send the test notification.': 'टेस्ट सूचना नहीं भेजी जा सकी।',
};

export default dict;
