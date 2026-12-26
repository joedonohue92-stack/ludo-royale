import type { Dict } from '../types';

/** Common server messages shown to players (Hindi). Keys match the server text exactly. */
const server: Dict = {
  'Finish a paid game to earn an ad credit.': 'विज्ञापन क्रेडिट पाने के लिए एक पेड गेम पूरा करें।',
  'Your session has expired.': 'आपका सत्र समाप्त हो गया है।',
  'Your session has expired. Please reload the app.': 'आपका सत्र समाप्त हो गया है। कृपया ऐप फिर से लोड करें।',
  'Too many requests. Please wait a moment.': 'बहुत ज़्यादा अनुरोध। कृपया एक पल रुकें।',
  'Too many actions. Please slow down.': 'बहुत ज़्यादा गतिविधियाँ। कृपया धीरे करें।',
  'Finish your current game first.': 'पहले अपना चालू खेल पूरा करें।',
  'No active game.': 'कोई चालू खेल नहीं है।',
  'That table does not exist.': 'वह टेबल मौजूद नहीं है।',
  'That table no longer exists.': 'वह टेबल अब मौजूद नहीं है।',
  'That table is filling. Try again in a moment.': 'वह टेबल भर रही है। थोड़ी देर में फिर कोशिश करें।',
  'You are not seated at this table.': 'आप इस टेबल पर नहीं बैठे हैं।',
  'It is not your turn.': 'अभी आपकी बारी नहीं है।',
  'Not enough chips for this table. Top up in the Coin Shop.':
    'इस टेबल के लिए पर्याप्त चिप्स नहीं हैं। चिप दुकान से चिप्स जोड़ें।',
  'Not enough chips. Visit the Coin Shop to top up.':
    'पर्याप्त चिप्स नहीं हैं। चिप्स जोड़ने के लिए चिप दुकान पर जाएँ।',
  'One message at a time.': 'एक बार में एक ही संदेश।',
  'Profile not found.': 'प्रोफ़ाइल नहीं मिली।',
  'That account could not be found.': 'वह खाता नहीं मिला।',
  'The adverts were not watched in full. Please watch both to the end.':
    'विज्ञापन पूरे नहीं देखे गए। कृपया दोनों को अंत तक देखें।',
  'This ad session has ended. Please start again.': 'यह विज्ञापन सत्र समाप्त हो गया है। कृपया फिर से शुरू करें।',
  'Too many ad sessions. Please wait a moment.': 'बहुत ज़्यादा विज्ञापन सत्र। कृपया एक पल रुकें।',
  'This room is full.': 'यह रूम भरा हुआ है।',
  'The room is already full.': 'रूम पहले से भरा हुआ है।',
  'Too many open rooms right now. Try again shortly.': 'अभी बहुत ज़्यादा रूम खुले हैं। थोड़ी देर में फिर कोशिश करें।',
  'Too many rooms created. Please wait a few minutes.': 'बहुत ज़्यादा रूम बन गए हैं। कृपया कुछ मिनट रुकें।',
  'You are not in a room.': 'आप किसी रूम में नहीं हैं।',
  'You already earned today’s extra spin. Come back tomorrow.':
    'आप आज का अतिरिक्त स्पिन कमा चुके हैं। कल फिर आएँ।',
  "You already spun today's wheel. Come back tomorrow.": 'आप आज का पहिया घुमा चुके हैं। कल फिर आएँ।',
  'You reached today’s ad reward limit. Come back tomorrow.':
    'आप आज की विज्ञापन इनाम सीमा तक पहुँच गए हैं। कल फिर आएँ।',
  'Today’s login reward is already claimed. Come back tomorrow.':
    'आज का लॉगिन इनाम पहले ही लिया जा चुका है। कल फिर आएँ।',
  'Add a friend or a bot before you start.': 'शुरू करने से पहले कोई दोस्त या बॉट जोड़ें।',
  'Bots cannot be added as friends.': 'बॉट को दोस्त के रूप में नहीं जोड़ा जा सकता।',
  'Bots cannot be blocked.': 'बॉट को ब्लॉक नहीं किया जा सकता।',
  'Choose to accept or decline.': 'स्वीकार या अस्वीकार चुनें।',
  'Could not set up the rematch. Try again.': 'रिमैच तैयार नहीं हो सका। फिर से कोशिश करें।',
  'Enter a room code.': 'रूम कोड डालें।',
  'Enter a valid 16-character recovery code.': '16 अक्षरों का मान्य रिकवरी कोड डालें।',
  'Enter a valid email address.': 'मान्य ईमेल पता डालें।',
  'Email or password is not correct.': 'ईमेल या पासवर्ड सही नहीं है।',
  'An account already exists for this email. Sign in instead.':
    'इस ईमेल से खाता पहले से मौजूद है। इसके बजाय साइन इन करें।',
  'No move is open right now.': 'अभी कोई चाल उपलब्ध नहीं है।',
  'Only the host can add bots.': 'केवल मेज़बान ही बॉट जोड़ सकता है।',
  'Only the host can start the game.': 'केवल मेज़बान ही खेल शुरू कर सकता है।',
  'Pick another player first.': 'पहले कोई दूसरा खिलाड़ी चुनें।',
  'Please wait a moment before your next purchase.': 'अगली खरीद से पहले कृपया एक पल रुकें।',
  'Reconnect before you move.': 'चाल चलने से पहले फिर से कनेक्ट हों।',
  'Reconnect before you roll.': 'पासा फेंकने से पहले फिर से कनेक्ट हों।',
  'Room not found. Check the code and try again.': 'रूम नहीं मिला। कोड जाँचें और फिर कोशिश करें।',
  'That chip pack does not exist.': 'वह चिप पैक मौजूद नहीं है।',
  'That emoji is not available.': 'वह इमोजी उपलब्ध नहीं है।',
  'That friend request is no longer available.': 'वह मित्रता अनुरोध अब उपलब्ध नहीं है।',
  'That game is not active.': 'वह खेल सक्रिय नहीं है।',
  'That player is not at your table.': 'वह खिलाड़ी आपकी टेबल पर नहीं है।',
  'That recovery code is not valid.': 'वह रिकवरी कोड मान्य नहीं है।',
  'That token cannot move.': 'वह गोटी नहीं चल सकती।',
  'This game has ended.': 'यह खेल समाप्त हो गया है।',
  'This player cannot receive friend requests right now.':
    'यह खिलाड़ी अभी मित्रता अनुरोध नहीं ले सकता।',
  'Too many account attempts. Please wait a few minutes and try again.':
    'खाते से बहुत ज़्यादा कोशिशें। कृपया कुछ मिनट रुककर फिर कोशिश करें।',
  'Too many new sessions from this connection. Please try again later.':
    'इस कनेक्शन से बहुत ज़्यादा नए सत्र। कृपया बाद में फिर कोशिश करें।',
  'Too many purchases. Please wait before trying again.': 'बहुत ज़्यादा खरीद। फिर कोशिश करने से पहले कृपया रुकें।',
  'Too many reports. Please wait before reporting again.': 'बहुत ज़्यादा रिपोर्ट। दोबारा रिपोर्ट करने से पहले कृपया रुकें।',
  'Too many sign-in attempts. Please wait a few minutes and try again.':
    'बहुत ज़्यादा साइन-इन कोशिशें। कृपया कुछ मिनट रुककर फिर कोशिश करें।',
  'Too many sign-in attempts. Try again later.': 'बहुत ज़्यादा साइन-इन कोशिशें। बाद में फिर कोशिश करें।',
  'Too many sign-in attempts for this email. Please wait a few minutes.':
    'इस ईमेल के लिए बहुत ज़्यादा साइन-इन कोशिशें। कृपया कुछ मिनट रुकें।',
  'Too many recovery attempts. Please wait an hour.': 'बहुत ज़्यादा रिकवरी कोशिशें। कृपया एक घंटा रुकें।',
  'Too many recovery codes created. Please wait an hour.': 'बहुत ज़्यादा रिकवरी कोड बन गए हैं। कृपया एक घंटा रुकें।',
  'Too many Google sign-in attempts. Please wait a few minutes.':
    'Google साइन-इन की बहुत ज़्यादा कोशिशें। कृपया कुछ मिनट रुकें।',
  'Too many Microsoft sign-in attempts. Please wait a few minutes.':
    'Microsoft साइन-इन की बहुत ज़्यादा कोशिशें। कृपया कुछ मिनट रुकें।',
  'Google sign-in expired. Please try again.': 'Google साइन-इन समाप्त हो गया। कृपया फिर कोशिश करें।',
  'Microsoft sign-in expired. Please try again.': 'Microsoft साइन-इन समाप्त हो गया। कृपया फिर कोशिश करें।',
  'Unblock this player before adding them as a friend.': 'दोस्त जोड़ने से पहले इस खिलाड़ी को अनब्लॉक करें।',
  'You already have this item.': 'यह आइटम आपके पास पहले से है।',
  'You can add players from your current table.': 'आप केवल अपनी वर्तमान टेबल के खिलाड़ियों को जोड़ सकते हैं।',
  'You can only block players from your current table.':
    'आप केवल अपनी वर्तमान टेबल के खिलाड़ियों को ब्लॉक कर सकते हैं।',
  'You can only report players from your current table.':
    'आप केवल अपनी वर्तमान टेबल के खिलाड़ियों को रिपोर्ट कर सकते हैं।',
  'You cannot add yourself.': 'आप खुद को नहीं जोड़ सकते।',
  'You cannot block yourself.': 'आप खुद को ब्लॉक नहीं कर सकते।',
  'You cannot roll right now.': 'आप अभी पासा नहीं फेंक सकते।',
  'You have no Mega spins left. Get three more from the Mega Wheel offer.':
    'आपके पास मेगा स्पिन नहीं बचे हैं। मेगा व्हील ऑफ़र से तीन और पाएँ।',
  'Your account already has unlimited spins.': 'आपके खाते में पहले से असीमित स्पिन हैं।',
  'This account already has an email. Sign out first to use another email.':
    'इस खाते में पहले से ईमेल है। दूसरा ईमेल इस्तेमाल करने के लिए पहले साइन आउट करें।',
  'This is already a guest account.': 'यह पहले से मेहमान खाता है।',
  'This item is still locked.': 'यह आइटम अभी लॉक है।',
  'This item cannot be bought with chips.': 'यह आइटम चिप्स से नहीं खरीदा जा सकता।',
  'That item is not in the store.': 'वह आइटम दुकान में नहीं है।',
  'That item cannot go in this slot.': 'वह आइटम इस स्लॉट में नहीं रखा जा सकता।',
  'The Vault opens after any chip purchase. Buy a chip pack to unlock it.':
    'कोई भी चिप खरीदने पर वॉल्ट खुल जाता है। इसे अनलॉक करने के लिए चिप पैक खरीदें।',
  'There are no free seats.': 'कोई खाली सीट नहीं है।',
  'You were not in that private game.': 'आप उस प्राइवेट खेल में नहीं थे।',
  'That private game is no longer open for a rematch.': 'वह प्राइवेट खेल अब रिमैच के लिए खुला नहीं है।',
  'This room has an unknown table.': 'इस रूम में एक अज्ञात टेबल है।',
  'Unknown item slot.': 'अज्ञात आइटम स्लॉट।',
  'Chip packs are not on sale right now.': 'चिप पैक अभी बिक्री पर नहीं हैं।',
  'That username is already taken.': 'वह यूज़रनेम पहले से लिया जा चुका है।',
  'Username or password is not valid.': 'यूज़रनेम या पासवर्ड मान्य नहीं है।',
  'Invalid purchase request id.': 'अमान्य खरीद अनुरोध आईडी।',
  'This purchase request was already used for another item.':
    'यह खरीद अनुरोध पहले ही किसी दूसरे आइटम के लिए इस्तेमाल हो चुका है।',
  'Daily purchase limit reached. Come back tomorrow.': 'आज की खरीद सीमा पूरी हो गई है। कल फिर आएँ।',
  'Only the host can change bot seats.': 'सिर्फ़ होस्ट बॉट सीटें बदल सकता है।',
  'Start a new pass and play game from the lobby.': 'लॉबी से नया पास एंड प्ले खेल शुरू करें।',
  'That notification subscription is not valid.': 'वह सूचना सदस्यता मान्य नहीं है।',
};

export default server;
