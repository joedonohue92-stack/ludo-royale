import type { Dict } from '../types';

/** Profile screen (Gujarati). */
const dict: Dict = {
  'Each player starts with four tokens in their yard.':
    'દરેક ખિલાડી પોતાના બેસમાં ચાર ગોટીઓથી શરૂ કરે છે.',
  'Roll a 6 to move a token onto your coloured start square.':
    'ગોટીને તમારા રંગના સ્ટાર્ટ ચોકડા પર લાવવા 6 નાખો.',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.':
    'પાસા પરના નંબર જેટલું ઘડિયાળની દિશામાં ચાલો. ગોટીઓ એક જ ચોકડા પર રહી શકે છે; કોઈ બ્લોકેડ નથી.',
  'Land on an opponent on a normal square to send them back to their yard.':
    'સામાન્ય ચોકડા પર વિરોધી પર ઉતરો તો તેને તેના બેસ પર પાછો મોકલો.',
  'Start squares and star squares are safe. No token can be captured there.':
    'સ્ટાર્ટ ચોકડા અને તારા ચોકડા સુરક્ષિત છે. ત્યાં કોઈ ગોટી પકડી શકાતી નથી.',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.':
    '6, કૅપ્ચર કે ગોટી ઘરે પહોંચવાથી બીજો રોલ મળે છે. સળંગ ત્રણ 6 થાય તો વારી પાસ થાય છે.',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.':
    'તમને પાસા નાખવા 10 સેકન્ડ અને ચાલ પસંદ કરવા 10 સેકન્ડ મળે છે. સમય પૂરો થાય તો રમત તમારા વતી ચાલ કરે છે. {max} ટાઇમઆઉટ પછી, આગલા ટાઇમઆઉટ પર તમે રમતમાંથી બહાર થશો અને બોટ સંભાળશે. પાસ એન્ડ પ્લે અને જ્યાં ફક્ત એક જ માણસ અને બોટ હોય ત્યાં વારીનો ટાઇમર નથી.',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':'તમારું કનેક્શન તૂટે તો ઓટો-પ્લે તમારી વારીઓ ચલાવે છે અને ફરી જોડાવા માટે તમારી સીટ લગભગ 90 સેકન્ડ સુધી રાખવામાં આવે છે. સમય પહેલાં પાછા ન આવો તો બોટ તમારી સીટ સંભાળે છે અને તમારી એન્ટ્રી ઇનામ ભંડોળમાં રહે છે.',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':'ચારેય ગોટીઓ ઘરે પહોંચાડનાર પહેલો ખિલાડી પહેલું સ્થાન અને ઇનામ લે છે. બીજો ખિલાડી પૂરો ન થાય ત્યાં સુધી રમત ચાલે છે; બીજા સ્થાનવાળાને એન્ટ્રી ફી પાછી મળે છે.',

  '{name} removed from friends.': '{name} મિત્રોમાંથી દૂર થયા.',
  'Could not remove friend.': 'મિત્રને દૂર કરી શકાયો નથી.',
  '{name} is now your friend.': '{name} હવે તમારા મિત્ર છે.',
  'Request from {name} declined.': '{name} ની વિનંતી નકારી.',
  'Could not answer the friend request.': 'મિત્રતા વિનંતીનો જવાબ આપી શકાયો નથી.',
  'Request to {name} cancelled.': '{name} ને મોકલેલી વિનંતી રદ થઈ.',
  'Could not cancel the request.': 'વિનંતી રદ કરી શકાઈ નથી.',
  'Could not unblock player.': 'ખિલાડીને અનબ્લોક કરી શકાયો નથી.',
  '{name} unblocked.': '{name} અનબ્લોક થયા.',
  'Could not create a recovery code.': 'રિકવરી કોડ બનાવી શકાયો નથી.',
  'Recovery code copied.': 'રિકવરી કોડ કૉપી થયો.',
  'Select the code and copy it by hand.': 'કોડ પસંદ કરો અને જાતે કૉપી કરો.',
  'Enter your recovery code.': 'તમારો રિકવરી કોડ દાખલ કરો.',
  'Could not restore that account.': 'તે ખાતું રિસ્ટોર કરી શકાયું નથી.',
  'Your data file was downloaded.': 'તમારી ડેટા ફાઇલ ડાઉનલોડ થઈ.',
  'Could not export your data.': 'તમારો ડેટા એક્સપોર્ટ કરી શકાયો નથી.',
  'Enter your email address.': 'તમારું ઇમેઇલ સરનામું દાખલ કરો.',
  'Use at least 8 characters for your password.': 'પાસવર્ડમાં ઓછામાં ઓછા 8 અક્ષરો વાપરો.',
  'Account created. Your progress is saved.': 'ખાતું બન્યું. તમારી પ્રગતિ સેવ થઈ ગઈ છે.',
  'Signed in.': 'સાઇન ઇન થયું.',
  'Could not continue.': 'આગળ વધી શકાયું નથી.',
  'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.':
    'આ સર્વર પર Google સાઇન-ઇન હજી સેટ થયેલું નથી. GOOGLE_CLIENT_ID અને GOOGLE_CLIENT_SECRET ઉમેરો.',
  'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.':
    'આ સર્વર પર Microsoft સાઇન-ઇન હજી સેટ થયેલું નથી. MICROSOFT_CLIENT_ID અને MICROSOFT_CLIENT_SECRET ઉમેરો.',
  'Could not start {provider} sign-in.': '{provider} સાઇન-ઇન શરૂ કરી શકાયું નથી.',
  'Signed out. You are now playing as a guest.': 'સાઇન આઉટ થયું. હવે તમે મહેમાન તરીકે રમો છો.',
  'Could not sign out.': 'સાઇન આઉટ કરી શકાયું નથી.',
  'Could not delete your account.': 'તમારું ખાતું ડિલીટ કરી શકાયું નથી.',
  'Display name updated.': 'દેખાવાનું નામ અપડેટ થયું.',
  'Could not update your name.': 'તમારું નામ અપડેટ કરી શકાયું નથી.',

  'Account suspended': 'ખાતું સસ્પેન્ડ થયું',
  'You cannot join tables or use chat until': 'ત્યાં સુધી તમે ટેબલમાં જોડાઈ શકતા નથી કે ચેટ વાપરી શકતા નથી:',
  'Reason: {reason}.': 'કારણ: {reason}.',
  'MEMBER SINCE {date}': '{date} થી સભ્ય',
  'Change name': 'નામ બદલો',
  'PLAYER LEVEL': 'ખિલાડી લેવલ',
  'Top level reached': 'સૌથી ઊંચું લેવલ પૂર્ણ',
  '{xp} XP to reach level {level}': 'લેવલ {level} સુધી પહોંચવા {xp} XP',
  'Next unlock: {name}': 'આગલું અનલોક: {name}',
  'Keep rolling to climb the ranks.': 'ક્રમમાં ઉપર જવા રોલ કરતા રહો.',
  'Reach level {level} to earn +{amount} chips.': 'લેવલ {level} પર પહોંચીને +{amount} ચિપ્સ મેળવો.',
  'YOUR ACCOUNT': 'તમારું ખાતું',
  'Signed in': 'સાઇન ઇન થયેલા',
  'Playing as a guest': 'મહેમાન તરીકે રમી રહ્યા છો',
  'Google linked': 'Google જોડાયેલું',
  'Microsoft linked': 'Microsoft જોડાયેલું',
  'Email + password': 'ઇમેઇલ + પાસવર્ડ',
  'Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.':
    'કોઈપણ ડિવાઇસ પર તમારી ચિપ્સ, લેવલ અને મિત્રો રાખવા કોઈપણ ઇમેઇલ સરનામું ઉમેરો. Gmail, Outlook, Yahoo, iCloud અને અન્ય પ્રોવાઇડર ચાલે છે. તમારી મહેમાન પ્રગતિ તમારી સાથે રહે છે.',
  'Signing out…': 'સાઇન આઉટ થઈ રહ્યું છે…',
  'Sign out': 'સાઇન આઉટ',
  'Create account or sign in': 'ખાતું બનાવો કે સાઇન ઇન કરો',
  'Your stats': 'તમારા આંકડા',
  'Games played': 'રમાયેલી રમતો',
  Wins: 'જીત',
  'Win rate': 'જીતનો દર',
  'Chips won': 'જીતેલી ચિપ્સ',
  'Best win streak': 'શ્રેષ્ઠ જીત સ્ટ્રીક',
  'Tokens captured': 'પકડાયેલી ગોટીઓ',
  'YOUR CIRCLE': 'તમારું વર્તુળ',
  Friends: 'મિત્રો',
  '{count} added': '{count} ઉમેરાયા',
  'None yet': 'હજી કોઈ નહીં',
  'Friend requests': 'મિત્રતા વિનંતીઓ',
  'Friend requests · {count} waiting': 'મિત્રતા વિનંતીઓ · {count} બાકી',
  'Level {level} · wants to be your friend': 'લેવલ {level} · તમારા મિત્ર બનવા માંગે છે',
  'Accept friend request from {name}': '{name} ની મિત્રતા વિનંતી સ્વીકારો',
  Accept: 'સ્વીકારો',
  'Decline friend request from {name}': '{name} ની મિત્રતા વિનંતી નકારો',
  Decline: 'નકારો',
  'Remove {name} from friends': '{name} ને મિત્રોમાંથી દૂર કરો',
  'Removing…': 'દૂર થઈ રહ્યું છે…',
  Remove: 'દૂર કરો',
  'No friends yet. Tap a player’s picture at a table, then choose':
    'હજી કોઈ મિત્ર નથી. ટેબલ પર ખિલાડીના ફોટો પર ટૅપ કરો, પછી પસંદ કરો',
  'Add friend': 'મિત્ર ઉમેરો',
  'They get a request to accept or decline here.':
    'તેમને અહીં સ્વીકારવા કે નકારવા માટે વિનંતી મળશે.',
  'Sent friend requests': 'મોકલેલી મિત્રતા વિનંતીઓ',
  'Waiting for an answer': 'જવાબની રાહ',
  'Request sent': 'વિનંતી મોકલાઈ',
  'Cancel friend request to {name}': '{name} ને મોકલેલી મિત્રતા વિનંતી રદ કરો',
  'Cancelling…': 'રદ થઈ રહ્યું છે…',
  MODERATION: 'મોડરેશન',
  'Blocked players': 'બ્લોક કરેલા ખિલાડી',
  '{count} blocked': '{count} બ્લોક',
  'Chat hidden at your tables': 'તમારા ટેબલ પર ચેટ છુપાયેલી',
  'Unblock {name}': '{name} ને અનબ્લોક કરો',
  'Unblocking…': 'અનબ્લોક થઈ રહ્યું છે…',
  Unblock: 'અનબ્લોક કરો',
  'YOUR LOOK': 'તમારો લુક',
  'At the table': 'ટેબલ પર',
  Boutique: 'બુટિક',
  Board: 'બોર્ડ',
  Dice: 'પાસા',
  Avatar: 'અવતાર',
  'Sound effects': 'ધ્વનિ અસરો',
  'Dice, captures and wins.': 'પાસા, કૅપ્ચર અને જીત.',
  'Back up account': 'ખાતાનું બૅકઅપ લો',
  'Recovery code is set. Create a new one to replace it.':
    'રિકવરી કોડ સેટ છે. તેને બદલવા નવો બનાવો.',
  'Create a recovery code to open this profile on another device.':
    'બીજા ડિવાઇસ પર આ પ્રોફાઇલ ખોલવા રિકવરી કોડ બનાવો.',
  'Restore account': 'ખાતું રિસ્ટોર કરો',
  'Have a recovery code? Move that account to this device.':
    'રિકવરી કોડ છે? તે ખાતું આ ડિવાઇસ પર લાવો.',
  'Download my data': 'મારો ડેટા ડાઉનલોડ કરો',
  'Preparing your file…': 'તમારી ફાઇલ તૈયાર થઈ રહી છે…',
  'Get a JSON copy of your profile and game history.':
    'તમારી પ્રોફાઇલ અને રમતના ઇતિહાસની JSON કૉપી મેળવો.',
  'Dice fairness': 'પાસાની નિષ્પક્ષતા',
  'Reveal seeds and verify every roll from your past games.':
    'સીડ જુઓ અને તમારી જૂની રમતોના દરેક રોલ ચકાસો.',
  'Privacy Policy': 'ગોપનીયતા નીતિ',
  'What we store, why we store it, and how to delete it.':
    'અમે શું રાખીએ છીએ, કેમ રાખીએ છીએ, અને તે કેવી રીતે ડિલીટ કરવું.',
  'Terms of Use': 'વપરાશની શરતો',
  'Free-play rules, fair play and purchase terms.':
    'મફત રમતના નિયમો, ન્યાયી રમત અને ખરીદીની શરતો.',
  'Play chips only': 'ફક્ત રમતની ચિપ્સ',
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'ચિપ્સની કોઈ રોકડ કિંમત નથી અને તેને રોકડમાં બદલી શકાતી નથી. બોનસ બ્રેક રમતને ક્યારેય રોકતા નથી.',
  'Delete account': 'ખાતું ડિલીટ કરો',
  'Erase your profile, stats, friends, sign-in details and purchase history.':
    'તમારી પ્રોફાઇલ, આંકડા, મિત્રો, સાઇન-ઇન વિગતો અને ખરીદીનો ઇતિહાસ ભૂંસી નાખો.',
  'HOUSE RULES': 'ઘરના નિયમો',
  'How to play': 'કેવી રીતે રમવું',
  'PRIVACY POLICY': 'ગોપનીયતા નીતિ',
  'TERMS OF USE': 'વપરાશની શરતો',

  'Free-play rules and fair play.': 'મફત રમતના નિયમો અને ન્યાયી રમત.',
  'Erase your profile, stats, friends and sign-in details.':
    'તમારી પ્રોફાઇલ, આંકડા, મિત્રો અને સાઇન-ઇન વિગતો ભૂંસી નાખો.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.':
    'Ludo Lotus આ ડિવાઇસ પર સચવાયેલું મહેમાન ખાતું વાપરે છે, અથવા તમે ઉમેરવા ઇચ્છો તે ઇમેઇલ સરનામા સાથેનું ખાતું. અમે રેન્ડમ ખાતા ID, તમારું દેખાવાનું નામ, રમતના આંકડા, મિત્રો, બ્લોક કરેલા ખિલાડી, ચિપ્સ, કોસ્મેટિક્સ, દૈનિક ઇનામની સ્થિતિ અને પાસાની નિષ્પક્ષતાનો ઇતિહાસ રાખીએ છીએ.',
  'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus મફત, ફક્ત રમતની ચિપ્સવાળી રમત છે. ચિપ્સ અને કોસ્મેટિક્સની કોઈ રોકડ કિંમત નથી અને તેને પૈસામાં બદલી શકાતી નથી. તમે મહેમાન તરીકે રમી શકો છો અથવા પ્રગતિ સાચવવા ઇમેઇલ, Google સાઇન-ઇન કે Microsoft સાઇન-ઇન ઉમેરી શકો છો.',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.':
    'આ તમારી પ્રોફાઇલ, આંકડા, ચિપ્સ, કોસ્મેટિક્સ, મિત્રો, બ્લોક યાદી અને સાઇન-ઇન વિગતો ભૂંસી નાખશે. તે પાછું ફેરવી શકાતું નથી. તમે જે રમતમાં હો તેમાં તમારી સીટ બોટને મળશે.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.':
    'Ludo Lotus આ ડિવાઇસ પર સચવાયેલું મહેમાન ખાતું વાપરે છે, અથવા તમે ઉમેરવા ઇચ્છો તે ઇમેઇલ સરનામા સાથેનું ખાતું. અમે રેન્ડમ ખાતા ID, તમારું દેખાવાનું નામ, રમતના આંકડા, મિત્રો, બ્લોક કરેલા ખિલાડી, ચિપ્સ, કોસ્મેટિક્સ, દૈનિક ઇનામની સ્થિતિ, પાસાની નિષ્પક્ષતાનો ઇતિહાસ અને ખરીદીના રેકોર્ડ રાખીએ છીએ.',
  'If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.':
    'તમે ઇમેઇલ ઉમેરો કે Google કે Microsoft સાઇન-ઇન વાપરો તો અમે તમારું ઇમેઇલ સરનામું અને તમારા પાસવર્ડનો એકતરફી હૅશ અથવા તમારું Google કે Microsoft ખાતા ID પણ રાખીએ છીએ. રમત ખુલ્લી હોય ત્યારે ટેબલ ચેટ અને સલામતી માટે મોડરેશન રિપોર્ટ પણ રાખીએ છીએ. અમે તમારું અસલી નામ, ફોન નંબર કે કાર્ડની વિગતો એકઠી કરતા નથી.',
  'Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.':
    'ડેટા ફક્ત રમત ચલાવવા, રમત ન્યાયી રાખવા અને દુરુપયોગ સંભાળવા વપરાય છે. અમે વ્યક્તિગત ડેટા વેચતા નથી. તમે ગમે ત્યારે તમારી મિત્રોની યાદીમાંથી લોકોને દૂર કરી શકો છો, અને આ સ્ક્રીન પરથી તમારું આખું ખાતું ડિલીટ કરી શકો છો.',
  'Questions about your data can be sent to': 'તમારા ડેટા વિશે પ્રશ્નો મોકલી શકાય છે',
  'the support contact listed in the app': 'એપમાં દર્શાવેલા સપોર્ટ સંપર્ક પર',
  'This is a play-chips-only game.': 'આ ફક્ત રમતની ચિપ્સવાળી રમત છે.',
  'Open the full Privacy Policy': 'સંપૂર્ણ ગોપનીયતા નીતિ ખોલો',
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':'Ludo Lotus મફત, ફક્ત રમતની ચિપ્સવાળી રમત છે. ચિપ્સ, કોસ્મેટિક્સ અને કમળ ઉદ્યાન આઇટમની કોઈ રોકડ કિંમત નથી અને તેને પૈસામાં બદલી શકાતી નથી. તમે મહેમાન તરીકે રમી શકો છો અથવા પ્રગતિ સાચવવા ઇમેઇલ, Google સાઇન-ઇન કે Microsoft સાઇન-ઇન ઉમેરી શકો છો.',
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':'ન્યાયી રમો. બોટ, સ્ક્રિપ્ટ, ટેબલનો ગેરફાયદો લેવા અનેક ખાતાં કે ગાળોવાળી ચેટ વાપરશો નહીં. નિયમ તોડનાર ખિલાડીઓને અમે દૂર કરી શકીએ છીએ. ટાઇમઆઉટ અને ડિસ્કનેક્ટ રમતના નિયમો હેઠળ આવે છે: વારંવાર ટાઇમઆઉટ થાય કે ફરી જોડાવાનો સમય પૂરો થાય તો બોટ સીટ પૂરી કરે છે અને એન્ટ્રી ઇનામ ભંડોળમાં રહે છે.',
  'Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.':
    'પાસાના રોલ માટે પ્રતિબદ્ધ સર્વર સીડ અને જાહેર ક્લાયન્ટ સીડ વપરાય છે. તમે પાસાની નિષ્પક્ષતામાં દરેક જૂનો રોલ ચકાસી શકો છો. રમત જેમ છે તેમ આપવામાં આવે છે, અવિરત સેવા કે કોઈ ચોક્કસ પરિણામની કોઈ ગેરંટી નથી.',
  'Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.':
    'ચિપ પેકની કિંમતો અને પેમેન્ટ પદ્ધતિ ચૂકવતા પહેલા બતાવવામાં આવે છે. કાયદો રિફંડ માંગે તે સિવાય ચિપ્સ અને કોસ્મેટિક્સની ખરીદી અંતિમ છે. કોસ્મેટિક્સની કોઈ રોકડ કિંમત નથી.',
  'We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to':
    'આ નિયમો તોડનારાં ખાતાં અમે સસ્પેન્ડ કરી શકીએ છીએ. સસ્પેન્ડ થયેલો ખિલાડી ટેબલમાં જોડાઈ શકતો નથી કે ચેટ વાપરી શકતો નથી. પ્રશ્નો મોકલી શકાય છે',
  'Open the full Terms of Use': 'સંપૂર્ણ વપરાશની શરતો ખોલો',

  'DELETE ACCOUNT': 'ખાતું ડિલીટ કરો',
  'Delete this account?': 'આ ખાતું ડિલીટ કરવું છે?',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.':
    'આ તમારી પ્રોફાઇલ, આંકડા, ચિપ્સ, કોસ્મેટિક્સ, મિત્રો, બ્લોક યાદી, સાઇન-ઇન વિગતો અને ખરીદીનો ઇતિહાસ ભૂંસી નાખશે. તે પાછું ફેરવી શકાતું નથી. તમે જે રમત કે રૂમમાં હો તેમાં તમારી સીટ બોટને મળશે.',
  'Keep account': 'ખાતું રાખો',
  'Deleting…': 'ડિલીટ થઈ રહ્યું છે…',
  'Delete for good': 'કાયમ માટે ડિલીટ કરો',
  'ACCOUNT RECOVERY': 'ખાતું રિકવરી',
  'Back up this account': 'આ ખાતાનું બૅકઅપ લો',
  'A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.':
    'રિકવરી કોડથી તમે આ પ્રોફાઇલ બીજા ડિવાઇસ પર ખોલી શકો છો. તેને ખાનગી રાખો: કોડ જેની પાસે હોય તે આ ખાતું લઈ શકે છે. નવો કોડ બનાવવાથી જૂનો બદલાઈ જાય છે.',
  'Write this code down now. It is not shown again. Restoring the account signs out the old device.':
    'આ કોડ અત્યારે લખી લો. તે ફરી બતાવવામાં આવશે નહીં. ખાતું રિસ્ટોર કરવાથી જૂના ડિવાઇસ પરથી સાઇન આઉટ થશે.',
  'Copy code': 'કોડ કૉપી કરો',
  'Creating…': 'બની રહ્યું છે…',
  'Replace code': 'કોડ બદલો',
  'Create code': 'કોડ બનાવો',
  'RESTORE ACCOUNT': 'ખાતું રિસ્ટોર કરો',
  'Move an account to this device': 'ખાતું આ ડિવાઇસ પર લાવો',
  'Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.':
    'તમારા બીજા ડિવાઇસનો રિકવરી કોડ દાખલ કરો. આ ડિવાઇસ તે પ્રોફાઇલ પર જશે, અને જૂના ડિવાઇસ પરથી સાઇન આઉટ થઈને નવું મહેમાન ખાતું શરૂ થશે.',
  'Recovery code': 'રિકવરી કોડ',
  'Restoring…': 'રિસ્ટોર થઈ રહ્યું છે…',

  'Create your account': 'તમારું ખાતું બનાવો',
  'Welcome back': 'ફરી સ્વાગત છે',
  'Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.':
    'કોઈપણ ડિવાઇસ પર ચિપ્સ, લેવલ અને મિત્રો રાખવા કોઈપણ ઇમેઇલ સરનામું અને પાસવર્ડ વાપરો. તમારી મહેમાન પ્રગતિ તમારી સાથે આવે છે.',
  'Sign in with your email and password to open your account on this device.':
    'આ ડિવાઇસ પર તમારું ખાતું ખોલવા ઇમેઇલ અને પાસવર્ડથી સાઇન ઇન કરો.',
  'Account option': 'ખાતાનો વિકલ્પ',
  'Create account': 'ખાતું બનાવો',
  'Sign in': 'સાઇન ઇન',
  'Continue with Google': 'Google સાથે આગળ વધો',
  'Google sign-in is not available on this server yet.': 'આ સર્વર પર Google સાઇન-ઇન હજી ઉપલબ્ધ નથી.',
  'Continue with Microsoft': 'Microsoft સાથે આગળ વધો',
  'Microsoft sign-in is not available on this server yet. Email works with every provider.':
    'આ સર્વર પર Microsoft સાઇન-ઇન હજી ઉપલબ્ધ નથી. ઇમેઇલ દરેક પ્રોવાઇડર સાથે ચાલે છે.',
  'or use any email address': 'અથવા કોઈપણ ઇમેઇલ સરનામું વાપરો',
  'Email address': 'ઇમેઇલ સરનામું',
  Password: 'પાસવર્ડ',
  'At least 8 characters': 'ઓછામાં ઓછા 8 અક્ષરો',
  'Your password': 'તમારો પાસવર્ડ',
  'Hide password': 'પાસવર્ડ છુપાવો',
  'Show password': 'પાસવર્ડ બતાવો',
  'Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.':
    'કોઈપણ ઇમેઇલ પ્રોવાઇડર સાથે ચાલે છે. ઓછામાં ઓછા 8 અક્ષરો અને બીજે ક્યાંય ન વાપરેલો પાસવર્ડ વાપરો.',
  'Please wait…': 'થોડી રાહ જુઓ…',
  'Not now': 'અત્યારે નહીં',
  'By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.':
    'આગળ વધવાથી તમે પ્રોફાઇલમાંની વપરાશની શરતો અને ગોપનીયતા નીતિથી સહમત થો છો. અમે તમારું ઇમેઇલ ફક્ત સાઇન-ઇન અને ખાતા સપોર્ટ માટે વાપરીએ છીએ.',
  'DISPLAY NAME': 'દેખાવાનું નામ',
  'What should the table call you?': 'ટેબલ તમને શું કહે?',
  'Display name': 'દેખાવાનું નામ',
  'Your name': 'તમારું નામ',
  '2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.':
    '2–16 અક્ષરો. અક્ષરો, આંકડા, જગ્યાઓ અને સાદા વિરામચિહ્ન. અપમાનજનક શબ્દો કે સંપર્ક વિગતો નહીં.',
  'Saving…': 'સેવ થઈ રહ્યું છે…',
  'Save name': 'નામ સેવ કરો',
  'Notifications are off.': 'નોટિફિકેશન બંધ છે.',
  'Notifications are on for this device.': 'આ ડિવાઇસ માટે નોટિફિકેશન ચાલુ છે.',
  Notifications: 'નોટિફિકેશન',
  'This browser cannot show notifications. On iPhone, add the app to your Home Screen first.':
    'આ બ્રાઉઝર નોટિફિકેશન દેખાડી શકતું નથી. iPhone પર પહેલાં એપને તમારી Home Screen માં ઉમેરો.',
  'Notifications are blocked. Allow them in your browser settings for this site.':
    'નોટિફિકેશન બ્લોક છે. આ સાઇટ માટે બ્રાઉઝર સેટિંગ્સમાં તેમને મંજૂરી આપો.',
  'On for this device: your turn, friend requests and friends online.':
    'આ ડિવાઇસ પર ચાલુ: તમારી વારી, મિત્રતા વિનંતીઓ અને દોસ્તો ઓનલાઇન.',
  'Get alerts for your turn, friend requests and when friends come online.':
    'તમારી વારી, મિત્રતા વિનંતીઓ અને દોસ્તો ઓનલાઇન થાય ત્યારે એલર્ટ મેળવો.',
  'This browser cannot show notifications.': 'આ બ્રાઉઝર નોટિફિકેશન દેખાડી શકતું નથી.',
  'Notifications are blocked in your browser settings.':
    'તમારા બ્રાઉઝર સેટિંગ્સમાં નોટિફિકેશન બ્લોક છે.',
  'Notifications were not allowed.': 'નોટિફિકેશનની મંજૂરી મળી નથી.',
  'Notifications are not available right now.': 'હમણાં નોટિફિકેશન ઉપલબ્ધ નથી.',
  'Notifications are not ready yet. Reload the app and try again.':
    'નોટિફિકેશન હજી તૈયાર નથી. એપ ફરી લોડ કરો અને ફરી પ્રયાસ કરો.',
  'Could not turn on notifications.': 'નોટિફિકેશન ચાલુ કરી શકાયા નથી.',
  'Send test notification': 'પરીક્ષણ નોટિફિકેશન મોકલો',
  'Test notification sent. Check your device.': 'પરીક્ષણ નોટિફિકેશન મોકલાયું છે. તમારું ઉપકરણ તપાસો.',
  'Turn on notifications on this device first.': 'પહેલાં આ ઉપકરણ પર નોટિફિકેશન ચાલુ કરો.',
  'Could not send the test notification.': 'પરીક્ષણ નોટિફિકેશન મોકલી શકાયું નથી.'
};

export default dict;
