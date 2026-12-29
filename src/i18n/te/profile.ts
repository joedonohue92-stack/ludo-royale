import type { Dict } from '../types';

/** Profile screen (Telugu). */
const dict: Dict = {
  'Each player starts with four tokens in their yard.':
    'ప్రతి ఆటగాడు తన బేస్‌లో నాలుగు గుట్లతో మొదలవుతారు.',
  'Roll a 6 to move a token onto your coloured start square.':
    'మీ రంగు స్టార్ట్ స్క్వేర్‌పై గుట్టను కదిలించడానికి 6 వేయండి.',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.':
    'పాచికపై వచ్చిన సంఖ్య ప్రకారం సవ్యదిశలో కదలండి. గుట్లు ఒకే స్క్వేర్‌లో ఉండవచ్చు; బ్లాకేడ్‌లు లేవు.',
  'Land on an opponent on a normal square to send them back to their yard.':
    'సాధారణ స్క్వేర్‌లో ప్రత్యర్థిపై పడితే వారిని వారి బేస్‌కు తిరిగి పంపుతారు.',
  'Start squares and star squares are safe. No token can be captured there.':
    'స్టార్ట్ స్క్వేర్‌లు మరియు స్టార్ స్క్వేర్‌లు సురక్షితం. అక్కడ ఏ గుట్టను క్యాప్చర్ చేయలేరు.',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.':
    '6, క్యాప్చర్ లేదా గుట్ట ఇంటికి చేరితే మరో రోల్ వస్తుంది. వరుసగా మూడు 6లు వస్తే వంతు తదుపరి ఆటగాడికి వెళ్తుంది.',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.':
    'పాచికలు వేయడానికి 10 సెకన్లు, కదలికను ఎంచుకోవడానికి 10 సెకన్లు ఉంటాయి. టైమ్ అయిపోతే ఆట మీ తరఫున ఆడుతుంది. {max} టైమౌట్‌ల తర్వాత, తర్వాతి టైమౌట్ మిమ్మల్ని ఆట నుండి తొలగిస్తుంది మరియు బాట్ స్థానంలోకి వస్తుంది. పాస్ అండ్ ప్లేలో, ఒకే మనిషి ఉన్న బాట్ టేబుల్‌లలో వంతు టైమర్ ఉండదు.',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':
    'మీరు డిస్‌కనెక్ట్ అయితే, ఆటో-ప్లే మీ వంతులు ఆడుతుంది మరియు మీరు తిరిగి చేరడానికి సుమారు 90 సెకన్లు మీ సీటు ఉంచబడుతుంది. సమయానికి తిరిగి రాకపోతే, బాట్ మీ సీటును తీసుకుంటుంది మరియు మీ ఎంట్రీ బహుమతి నిధిలో ఉండిపోతుంది.',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':
    'తన నాలుగు గుట్లను ఇంటికి చేర్చిన మొదటి ఆటగాడు మొదటి స్థానం మరియు బహుమతి తీసుకుంటారు. రెండో ఆటగాడు పూర్తి చేసే వరకు ఆట కొనసాగుతుంది; రెండో స్థానం వారికి ఎంట్రీ ఫీజు తిరిగి లభిస్తుంది.',

  '{name} removed from friends.': '{name} ను ఫ్రెండ్స్ నుండి తీసేశాం.',
  'Could not remove friend.': 'ఫ్రెండ్‌ను తీసివేయలేకపోయాం.',
  '{name} is now your friend.': '{name} ఇప్పుడు మీ ఫ్రెండ్.',
  'Request from {name} declined.': '{name} రిక్వెస్ట్‌ను తిరస్కరించారు.',
  'Could not answer the friend request.': 'ఫ్రెండ్ రిక్వెస్ట్‌కు సమాధానం ఇవ్వలేకపోయాం.',
  'Request to {name} cancelled.': '{name} కి పంపిన రిక్వెస్ట్ రద్దు చేశారు.',
  'Could not cancel the request.': 'రిక్వెస్ట్‌ను రద్దు చేయలేకపోయాం.',
  'Could not unblock player.': 'ఆటగాడిని అన్‌బ్లాక్ చేయలేకపోయాం.',
  '{name} unblocked.': '{name} అన్‌బ్లాక్ అయ్యారు.',
  'Could not create a recovery code.': 'రికవరీ కోడ్‌ను సృష్టించలేకపోయాం.',
  'Recovery code copied.': 'రికవరీ కోడ్ కాపీ అయింది.',
  'Select the code and copy it by hand.': 'కోడ్‌ను ఎంచుకుని చేతితో కాపీ చేయండి.',
  'Enter your recovery code.': 'మీ రికవరీ కోడ్‌ను నమోదు చేయండి.',
  'Could not restore that account.': 'ఆ ఖాతాను పునరుద్ధరించలేకపోయాం.',
  'Your data file was downloaded.': 'మీ డేటా ఫైల్ డౌన్‌లోడ్ అయింది.',
  'Could not export your data.': 'మీ డేటాను ఎగుమతి చేయలేకపోయాం.',
  'Enter your email address.': 'మీ ఇమెయిల్ చిరునామాను నమోదు చేయండి.',
  'Use at least 8 characters for your password.': 'పాస్‌వర్డ్ కోసం కనీసం 8 అక్షరాలు వాడండి.',
  'Account created. Your progress is saved.': 'ఖాతా సృష్టించబడింది. మీ ప్రగతి భద్రపరచబడింది.',
  'Signed in.': 'సైన్ ఇన్ అయ్యారు.',
  'Could not continue.': 'కొనసాగించలేకపోయాం.',
  'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.':
    'ఈ సర్వర్‌లో Google సైన్-ఇన్ ఇంకా సెటప్ కాలేదు. GOOGLE_CLIENT_ID మరియు GOOGLE_CLIENT_SECRET జోడించండి.',
  'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.':
    'ఈ సర్వర్‌లో Microsoft సైన్-ఇన్ ఇంకా సెటప్ కాలేదు. MICROSOFT_CLIENT_ID మరియు MICROSOFT_CLIENT_SECRET జోడించండి.',
  'Could not start {provider} sign-in.': '{provider} సైన్-ఇన్ ప్రారంభించలేకపోయాం.',
  'Signed out. You are now playing as a guest.': 'సైన్ అవుట్ అయ్యారు. ఇప్పుడు మీరు అతిథిగా ఆడుతున్నారు.',
  'Could not sign out.': 'సైన్ అవుట్ చేయలేకపోయాం.',
  'Could not delete your account.': 'మీ ఖాతాను తొలగించలేకపోయాం.',
  'Display name updated.': 'ప్రదర్శన పేరు అప్‌డేట్ అయింది.',
  'Could not update your name.': 'మీ పేరును అప్‌డేట్ చేయలేకపోయాం.',

  'Account suspended': 'ఖాతా సస్పెండ్ అయింది',
  'You cannot join tables or use chat until': 'ఇంత వరకు మీరు టేబుల్స్‌లో చేరలేరు లేదా చాట్ వాడలేరు:',
  'Reason: {reason}.': 'కారణం: {reason}.',
  'MEMBER SINCE {date}': '{date} నుండి సభ్యులు',
  'Change name': 'పేరు మార్చండి',
  'PLAYER LEVEL': 'ఆటగాడి లెవెల్',
  'Top level reached': 'అత్యున్నత లెవెల్ చేరారు',
  '{xp} XP to reach level {level}': 'లెవెల్ {level} కి చేరడానికి {xp} XP',
  'Next unlock: {name}': 'తర్వాతి అన్‌లాక్: {name}',
  'Keep rolling to climb the ranks.': 'ర్యాంకులు పెంచుకోవడానికి ఆడుతూ ఉండండి.',
  'Reach level {level} to earn +{amount} chips.': '+{amount} చిప్స్ సంపాదించడానికి లెవెల్ {level} కి చేరండి.',
  'YOUR ACCOUNT': 'మీ ఖాతా',
  'Signed in': 'సైన్ ఇన్ అయ్యారు',
  'Playing as a guest': 'అతిథిగా ఆడుతున్నారు',
  'Google linked': 'Google లింక్ అయింది',
  'Microsoft linked': 'Microsoft లింక్ అయింది',
  'Email + password': 'ఇమెయిల్ + పాస్‌వర్డ్',
  'Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.':
    'ఏదైనా ఇమెయిల్ చిరునామా జోడించి మీ చిప్స్, లెవెల్ మరియు ఫ్రెండ్స్‌ను ఏ పరికరంలోనైనా ఉంచుకోండి. Gmail, Outlook, Yahoo, iCloud మరియు ఇతర ప్రొవైడర్లు అన్నీ పనిచేస్తాయి. మీ అతిథి ప్రగతి మీతోనే ఉంటుంది.',
  'Signing out…': 'సైన్ అవుట్ అవుతోంది…',
  'Sign out': 'సైన్ అవుట్',
  'Create account or sign in': 'ఖాతా సృష్టించండి లేదా సైన్ ఇన్ చేయండి',
  'Your stats': 'మీ గణాంకాలు',
  'Games played': 'ఆడిన ఆటలు',
  Wins: 'గెలుపులు',
  'Win rate': 'గెలుపు శాతం',
  'Chips won': 'గెలిచిన చిప్స్',
  'Best win streak': 'ఉత్తమ విజయ వరుస',
  'Tokens captured': 'క్యాప్చర్ చేసిన గుట్లు',
  'YOUR CIRCLE': 'మీ సర్కిల్',
  Friends: 'ఫ్రెండ్స్',
  '{count} added': '{count} జోడించారు',
  'None yet': 'ఇంకా ఎవరూ లేరు',
  'Friend requests': 'ఫ్రెండ్ రిక్వెస్ట్‌లు',
  'Friend requests · {count} waiting': 'ఫ్రెండ్ రిక్వెస్ట్‌లు · {count} వేచి ఉన్నాయి',
  'Level {level} · wants to be your friend': 'లెవెల్ {level} · మీ ఫ్రెండ్ కావాలనుకుంటున్నారు',
  'Accept friend request from {name}': '{name} ఫ్రెండ్ రిక్వెస్ట్‌ను అంగీకరించండి',
  Accept: 'అంగీకరించండి',
  'Decline friend request from {name}': '{name} ఫ్రెండ్ రిక్వెస్ట్‌ను తిరస్కరించండి',
  Decline: 'తిరస్కరించండి',
  'Remove {name} from friends': '{name} ను ఫ్రెండ్స్ నుండి తీసివేయండి',
  'Removing…': 'తీసివేస్తోంది…',
  Remove: 'తీసివేయండి',
  'No friends yet. Tap a player’s picture at a table, then choose':
    'ఇంకా ఫ్రెండ్స్ లేరు. టేబుల్‌లో ఆటగాడి ఫోటోను తట్టి, తర్వాత ఎంచుకోండి',
  'Add friend': 'ఫ్రెండ్‌గా జోడించండి',
  'They get a request to accept or decline here.':
    'వారికి ఇక్కడ అంగీకరించడానికి లేదా తిరస్కరించడానికి రిక్వెస్ట్ వెళ్తుంది.',
  'Sent friend requests': 'పంపిన ఫ్రెండ్ రిక్వెస్ట్‌లు',
  'Waiting for an answer': 'సమాధానం కోసం వేచి ఉంది',
  'Request sent': 'రిక్వెస్ట్ పంపాం',
  'Cancel friend request to {name}': '{name} కి పంపిన ఫ్రెండ్ రిక్వెస్ట్ రద్దు చేయండి',
  'Cancelling…': 'రద్దు చేస్తోంది…',
  MODERATION: 'మోడరేషన్',
  'Blocked players': 'బ్లాక్ చేసిన ఆటగాళ్లు',
  '{count} blocked': '{count} బ్లాక్ చేశారు',
  'Chat hidden at your tables': 'మీ టేబుల్స్‌లో చాట్ కనిపించదు',
  'Unblock {name}': '{name} ను అన్‌బ్లాక్ చేయండి',
  'Unblocking…': 'అన్‌బ్లాక్ చేస్తోంది…',
  Unblock: 'అన్‌బ్లాక్',
  'YOUR LOOK': 'మీ లుక్',
  'At the table': 'టేబుల్ వద్ద',
  Boutique: 'బుటిక్',
  Board: 'బోర్డ్',
  Dice: 'పాచికలు',
  Avatar: 'అవతార్',
  'Sound effects': 'శబ్ద ప్రభావాలు',
  'Dice, captures and wins.': 'పాచికలు, క్యాప్చర్లు మరియు గెలుపులు.',
  'Back up account': 'ఖాతా బ్యాకప్',
  'Recovery code is set. Create a new one to replace it.':
    'రికవరీ కోడ్ సెట్ అయింది. దానిని భర్తీ చేయడానికి కొత్తది సృష్టించండి.',
  'Create a recovery code to open this profile on another device.':
    'ఈ ప్రొఫైల్‌ను మరో పరికరంలో తెరవడానికి రికవరీ కోడ్ సృష్టించండి.',
  'Restore account': 'ఖాతా పునరుద్ధరించండి',
  'Have a recovery code? Move that account to this device.':
    'రికవరీ కోడ్ ఉందా? ఆ ఖాతాను ఈ పరికరానికి తరలించండి.',
  'Download my data': 'నా డేటా డౌన్‌లోడ్ చేయండి',
  'Preparing your file…': 'మీ ఫైల్ సిద్ధమవుతోంది…',
  'Get a JSON copy of your profile and game history.':
    'మీ ప్రొఫైల్ మరియు గేమ్ చరిత్ర JSON కాపీని పొందండి.',
  'Dice fairness': 'పాచికల న్యాయత్వం',
  'Reveal seeds and verify every roll from your past games.':
    'మీ గత ఆటల సీడ్లను చూపించి ప్రతి రోల్‌ను సరిచూడండి.',
  'Privacy Policy': 'గోప్యతా విధానం',
  'What we store, why we store it, and how to delete it.':
    'మేము ఏమి ఉంచుతాము, ఎందుకు ఉంచుతాము, ఎలా తొలగించాలి.',
  'Terms of Use': 'వినియోగ నిబంధనలు',
  'Free-play rules, fair play and purchase terms.':
    'ఉచిత ఆట నియమాలు, న్యాయ ఆట మరియు కొనుగోలు నిబంధనలు.',
  'Play chips only': 'ప్లే చిప్స్ మాత్రమే',
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'చిప్స్‌కు నగదు విలువ లేదు, వాటిని డబ్బుగా మార్చలేరు. బోనస్ బ్రేక్‌లు ఆటను ఎప్పుడూ ఆపవు.',
  'Delete account': 'ఖాతా తొలగించండి',
  'Erase your profile, stats, friends, sign-in details and purchase history.':
    'మీ ప్రొఫైల్, గణాంకాలు, ఫ్రెండ్స్, సైన్-ఇన్ వివరాలు మరియు కొనుగోలు చరిత్రను తొలగించండి.',
  'HOUSE RULES': 'ఇంటి నియమాలు',
  'How to play': 'ఎలా ఆడాలి',
  'PRIVACY POLICY': 'గోప్యతా విధానం',
  'TERMS OF USE': 'వినియోగ నిబంధనలు',

  'Free-play rules and fair play.': 'ఉచిత ఆట నియమాలు మరియు న్యాయ ఆట.',
  'Erase your profile, stats, friends and sign-in details.':
    'మీ ప్రొఫైల్, గణాంకాలు, ఫ్రెండ్స్ మరియు సైన్-ఇన్ వివరాలను తొలగించండి.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.':
    'Ludo Lotus ఈ పరికరంలో నిల్వ ఉండే అతిథి ఖాతాను, లేదా మీరు జోడించాలనుకునే ఇమెయిల్ చిరునామాతో ఖాతాను వాడుతుంది. మేము యాదృచ్ఛిక ఖాతా ID, మీ ప్రదర్శన పేరు, గేమ్ గణాంకాలు, ఫ్రెండ్స్, బ్లాక్ చేసిన ఆటగాళ్లు, చిప్స్, కాస్మెటిక్స్, డైలీ రివార్డ్ స్థితి మరియు పాచికల న్యాయత్వ చరిత్రను ఉంచుతాము.',
  'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus అనేది ఉచితంగా ఆడే, ప్లే-చిప్స్ మాత్రమే ఉన్న ఆట. చిప్స్ మరియు కాస్మెటిక్స్‌కు నగదు విలువ లేదు, వాటిని డబ్బుకు మార్చలేరు. మీరు అతిథిగా ఆడవచ్చు లేదా మీ ప్రగతిని ఉంచుకోవడానికి ఇమెయిల్, Google సైన్-ఇన్ లేదా Microsoft సైన్-ఇన్ జోడించవచ్చు.',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.':
    'ఇది మీ ప్రొఫైల్, గణాంకాలు, చిప్స్, కాస్మెటిక్స్, ఫ్రెండ్స్, బ్లాక్ జాబితా మరియు సైన్-ఇన్ వివరాలను తొలగిస్తుంది. దీనిని తిరిగి మార్చలేరు. మీరు ఉన్న ఏ ఆటలోనైనా మీ సీటు బాట్‌కు వెళ్తుంది.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.':
    'Ludo Lotus ఈ పరికరంలో నిల్వ ఉండే అతిథి ఖాతాను, లేదా మీరు జోడించాలనుకునే ఇమెయిల్ చిరునామాతో ఖాతాను వాడుతుంది. మేము యాదృచ్ఛిక ఖాతా ID, మీ ప్రదర్శన పేరు, గేమ్ గణాంకాలు, ఫ్రెండ్స్, బ్లాక్ చేసిన ఆటగాళ్లు, చిప్స్, కాస్మెటిక్స్, డైలీ రివార్డ్ స్థితి, పాచికల న్యాయత్వ చరిత్ర మరియు కొనుగోలు రికార్డులను ఉంచుతాము.',
  'If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.':
    'మీరు ఇమెయిల్ జోడిస్తే లేదా Google లేదా Microsoft సైన్-ఇన్ వాడితే, మేము మీ ఇమెయిల్ చిరునామా మరియు మీ పాస్‌వర్డ్ యొక్క వన్-వే హాష్ లేదా మీ Google లేదా Microsoft ఖాతా ID కూడా ఉంచుతాము. ఆట సాగుతున్నప్పుడు టేబుల్ చాట్ మరియు భద్రత కోసం మోడరేషన్ రిపోర్ట్‌లను కూడా ఉంచుతాము. మేము మీ అసలు పేరు, ఫోన్ నంబర్ లేదా కార్డ్ వివరాలను సేకరించము.',
  'Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.':
    'డేటాను ఆటను నడపడానికి, ఆటను న్యాయంగా ఉంచడానికి మరియు దుర్వినియోగాన్ని నిర్వహించడానికి మాత్రమే వాడుతాము. మేము వ్యక్తిగత డేటాను అమ్మము. మీరు ఎప్పుడైనా మీ ఫ్రెండ్స్ జాబితా నుండి వ్యక్తులను తీసివేయవచ్చు, ఈ స్క్రీన్ నుండి మీ మొత్తం ఖాతాను తొలగించవచ్చు.',
  'Questions about your data can be sent to': 'మీ డేటా గురించిన ప్రశ్నలను ఇక్కడికి పంపవచ్చు:',
  'the support contact listed in the app': 'యాప్‌లో ఉన్న సపోర్ట్ సంప్రదింపు',
  'This is a play-chips-only game.': 'ఇది ప్లే-చిప్స్ మాత్రమే ఉన్న ఆట.',
  'Open the full Privacy Policy': 'పూర్తి గోప్యతా విధానం తెరవండి',
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus అనేది ఉచితంగా ఆడే, ప్లే-చిప్స్ మాత్రమే ఉన్న ఆట. చిప్స్, కాస్మెటిక్స్ మరియు కమలవనం వస్తువులకు నగదు విలువ లేదు, వాటిని డబ్బుకు మార్చలేరు. మీరు అతిథిగా ఆడవచ్చు లేదా మీ ప్రగతిని ఉంచుకోవడానికి ఇమెయిల్, Google సైన్-ఇన్ లేదా Microsoft సైన్-ఇన్ జోడించవచ్చు.',
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':
    'న్యాయంగా ఆడండి. బాట్‌లు, స్క్రిప్ట్‌లు, టేబుల్స్‌ను దోచుకోవడానికి పలు ఖాతాలు లేదా దుర్భాషల చాట్ వాడకండి. నియమాలు ఉల్లంఘించే ఆటగాళ్లను మేము తొలగించవచ్చు. టైమౌట్‌లు మరియు డిస్‌కనెక్ట్‌లు ఆట నియమాల ప్రకారం నిర్వహించబడతాయి: పదే పదే టైమౌట్‌ల తర్వాత లేదా రీకనెక్ట్ సమయం ముగిసిన తర్వాత, బాట్ ఆ సీటును పూర్తి చేస్తుంది మరియు ఎంట్రీ బహుమతి నిధిలో ఉండిపోతుంది.',
  'Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.':
    'పాచికల రోల్స్ కమిట్ చేసిన సర్వర్ సీడ్ మరియు పబ్లిక్ క్లయింట్ సీడ్‌ను వాడతాయి. మీరు గత ప్రతి రోల్‌ను పాచికల న్యాయత్వంలో సరిచూడవచ్చు. ఈ ఆట ఉన్నట్లే అందించబడుతుంది; అడ్డంకులు లేని సేవ లేదా ఏదైనా నిర్దిష్ట ఫలితానికి హామీ లేదు.',
  'Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.':
    'చిప్ ప్యాక్ ధరలు మరియు పేమెంట్ పద్ధతి చెల్లించే ముందు చూపబడతాయి. చిప్స్ మరియు కాస్మెటిక్స్ కొనుగోలు చివరివి, చట్టం రీఫండ్ కోరిన సందర్భాలు మినహా. కాస్మెటిక్స్‌కు నగదు విలువ లేదు.',
  'We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to':
    'ఈ నియమాలు ఉల్లంఘించే ఖాతాలను మేము సస్పెండ్ చేయవచ్చు. సస్పెండ్ అయిన ఆటగాడు టేబుల్స్‌లో చేరలేరు లేదా చాట్ వాడలేరు. ప్రశ్నలను ఇక్కడికి పంపవచ్చు:',
  'Open the full Terms of Use': 'పూర్తి వినియోగ నిబంధనలు తెరవండి',

  'DELETE ACCOUNT': 'ఖాతా తొలగించండి',
  'Delete this account?': 'ఈ ఖాతాను తొలగించాలా?',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.':
    'ఇది మీ ప్రొఫైల్, గణాంకాలు, చిప్స్, కాస్మెటిక్స్, ఫ్రెండ్స్, బ్లాక్ జాబితా, సైన్-ఇన్ వివరాలు మరియు కొనుగోలు చరిత్రను తొలగిస్తుంది. దీనిని తిరిగి మార్చలేరు. మీరు ఉన్న ఏ ఆట లేదా రూమ్‌లోనైనా మీ సీటు బాట్‌కు వెళ్తుంది.',
  'Keep account': 'ఖాతాను ఉంచండి',
  'Deleting…': 'తొలగిస్తోంది…',
  'Delete for good': 'శాశ్వతంగా తొలగించండి',
  'ACCOUNT RECOVERY': 'ఖాతా రికవరీ',
  'Back up this account': 'ఈ ఖాతాను బ్యాకప్ చేయండి',
  'A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.':
    'రికవరీ కోడ్ మీ ప్రొఫైల్‌ను మరో పరికరంలో తెరవడానికి సహాయపడుతుంది. దీనిని రహస్యంగా ఉంచండి: కోడ్ ఉన్న ఎవరైనా ఈ ఖాతాను స్వాధీనం చేసుకోవచ్చు. కొత్త కోడ్ సృష్టిస్తే పాతది భర్తీ అవుతుంది.',
  'Write this code down now. It is not shown again. Restoring the account signs out the old device.':
    'ఈ కోడ్‌ను ఇప్పుడే రాసుకోండి. ఇది మళ్లీ చూపబడదు. ఖాతాను పునరుద్ధరిస్తే పాత పరికరం సైన్ అవుట్ అవుతుంది.',
  'Copy code': 'కోడ్ కాపీ చేయండి',
  'Creating…': 'సృష్టిస్తోంది…',
  'Replace code': 'కోడ్ భర్తీ చేయండి',
  'Create code': 'కోడ్ సృష్టించండి',
  'RESTORE ACCOUNT': 'ఖాతా పునరుద్ధరించండి',
  'Move an account to this device': 'ఖాతాను ఈ పరికరానికి తరలించండి',
  'Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.':
    'మీ మరో పరికరం నుండి రికవరీ కోడ్‌ను నమోదు చేయండి. ఈ పరికరం ఆ ప్రొఫైల్‌కు మారుతుంది, పాత పరికరం సైన్ అవుట్ అయి కొత్త అతిథిగా మొదలవుతుంది.',
  'Recovery code': 'రికవరీ కోడ్',
  'Restoring…': 'పునరుద్ధరిస్తోంది…',

  'Create your account': 'మీ ఖాతా సృష్టించండి',
  'Welcome back': 'తిరిగి స్వాగతం',
  'Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.':
    'మీ చిప్స్, లెవెల్ మరియు ఫ్రెండ్స్‌ను ఏ పరికరంలోనైనా ఉంచుకోవడానికి ఏదైనా ఇమెయిల్ చిరునామా మరియు పాస్‌వర్డ్ వాడండి. మీ అతిథి ప్రగతి మీతో పాటు వెళ్తుంది.',
  'Sign in with your email and password to open your account on this device.':
    'ఈ పరికరంలో మీ ఖాతాను తెరవడానికి మీ ఇమెయిల్ మరియు పాస్‌వర్డ్‌తో సైన్ ఇన్ చేయండి.',
  'Account option': 'ఖాతా ఎంపిక',
  'Create account': 'ఖాతా సృష్టించండి',
  'Sign in': 'సైన్ ఇన్',
  'Continue with Google': 'Google తో కొనసాగించండి',
  'Google sign-in is not available on this server yet.':
    'ఈ సర్వర్‌లో Google సైన్-ఇన్ ఇంకా అందుబాటులో లేదు.',
  'Continue with Microsoft': 'Microsoft తో కొనసాగించండి',
  'Microsoft sign-in is not available on this server yet. Email works with every provider.':
    'ఈ సర్వర్‌లో Microsoft సైన్-ఇన్ ఇంకా అందుబాటులో లేదు. ఇమెయిల్ అన్ని ప్రొవైడర్లతో పనిచేస్తుంది.',
  'or use any email address': 'లేదా ఏదైనా ఇమెయిల్ చిరునామా వాడండి',
  'Email address': 'ఇమెయిల్ చిరునామా',
  Password: 'పాస్‌వర్డ్',
  'At least 8 characters': 'కనీసం 8 అక్షరాలు',
  'Your password': 'మీ పాస్‌వర్డ్',
  'Hide password': 'పాస్‌వర్డ్ దాచండి',
  'Show password': 'పాస్‌వర్డ్ చూపించండి',
  'Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.':
    'ఏ ఇమెయిల్ ప్రొవైడర్‌తోనైనా పనిచేస్తుంది. కనీసం 8 అక్షరాలు మరియు మరెక్కడా వాడని పాస్‌వర్డ్ వాడండి.',
  'Please wait…': 'దయచేసి ఆగండి…',
  'Not now': 'ఇప్పుడు కాదు',
  'By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.':
    'కొనసాగించడం ద్వారా మీరు ప్రొఫైల్‌లోని వినియోగ నిబంధనలు మరియు గోప్యతా విధానానికి అంగీకరిస్తున్నారు. మీ ఇమెయిల్‌ను సైన్-ఇన్ మరియు ఖాతా సపోర్ట్ కోసం మాత్రమే వాడుతాము.',
  'DISPLAY NAME': 'ప్రదర్శన పేరు',
  'What should the table call you?': 'టేబుల్ మిమ్మల్ని ఏమని పిలవాలి?',
  'Display name': 'ప్రదర్శన పేరు',
  'Your name': 'మీ పేరు',
  '2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.':
    '2–16 అక్షరాలు. అక్షరాలు, సంఖ్యలు, ఖాళీలు మరియు సాధారణ విరామ చిహ్నాలు. అసభ్య పదాలు లేదా సంప్రదింపు వివరాలు వద్దు.',
  'Saving…': 'సేవ్ అవుతోంది…',
  'Save name': 'పేరు సేవ్ చేయండి',
  'Notifications are off.': 'నోటిఫికేషన్లు ఆఫ్‌లో ఉన్నాయి.',
  'Notifications are on for this device.': 'ఈ పరికరంలో నోటిఫికేషన్లు ఆన్‌లో ఉన్నాయి.',
  Notifications: 'నోటిఫికేషన్లు',
  'This browser cannot show notifications. On iPhone, add the app to your Home Screen first.':
    'ఈ బ్రౌజర్ నోటిఫికేషన్లు చూపలేదు. iPhoneలో మొదట యాప్‌ను మీ Home Screenకు జోడించండి.',
  'Notifications are blocked. Allow them in your browser settings for this site.':
    'నోటిఫికేషన్లు బ్లాక్ అయ్యాయి. ఈ సైట్ కోసం మీ బ్రౌజర్ సెట్టింగ్స్‌లో వాటిని అనుమతించండి.',
  'On for this device: your turn, friend requests and friends online.':
    'ఈ పరికరంలో ఆన్: మీ వంతు, ఫ్రెండ్ రిక్వెస్ట్‌లు, స్నేహితులు ఆన్‌లైన్‌లోకి రావడం.',
  'Get alerts for your turn, friend requests and when friends come online.':
    'మీ వంతు, ఫ్రెండ్ రిక్వెస్ట్‌లు, స్నేహితులు ఆన్‌లైన్‌లోకి వచ్చినప్పుడు అలర్ట్‌లు పొందండి.',
  'This browser cannot show notifications.': 'ఈ బ్రౌజర్ నోటిఫికేషన్లు చూపలేదు.',
  'Notifications are blocked in your browser settings.': 'మీ బ్రౌజర్ సెట్టింగ్స్‌లో నోటిఫికేషన్లు బ్లాక్ అయ్యాయి.',
  'Notifications were not allowed.': 'నోటిఫికేషన్లకు అనుమతి ఇవ్వలేదు.',
  'Notifications are not available right now.': 'నోటిఫికేషన్లు ఇప్పుడు అందుబాటులో లేవు.',
  'Notifications are not ready yet. Reload the app and try again.':
    'నోటిఫికేషన్లు ఇంకా సిద్ధంగా లేవు. యాప్‌ను రీలోడ్ చేసి మళ్లీ ప్రయత్నించండి.',
  'Could not turn on notifications.': 'నోటిఫికేషన్లను ఆన్ చేయలేకపోయాం.',
  'Send test notification': 'పరీక్ష నోటిఫికేషన్ పంపండి',
  'Test notification sent. Check your device.': 'పరీక్ష నోటిఫికేషన్ పంపబడింది. మీ పరికరంలో చూడండి.',
  'Turn on notifications on this device first.': 'మొదట ఈ పరికరంలో నోటిఫికేషన్లను ఆన్ చేయండి.',
  'Could not send the test notification.': 'పరీక్ష నోటిఫికేషన్ పంపలేకపోయాం.'
};

export default dict;
