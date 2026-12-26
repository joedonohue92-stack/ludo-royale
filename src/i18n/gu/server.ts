import type { Dict } from '../types';

/** Common server messages shown to players (Gujarati). Keys match the server text exactly. */
const server: Dict = {
  'Finish a paid game to earn an ad credit.': 'જાહેરાત ક્રેડિટ મેળવવા માટે એક પેઇડ ગેમ પૂરી કરો.',
  'Your session has expired.': 'તમારું સેશન સમાપ્ત થઈ ગયું છે.',
  'Your session has expired. Please reload the app.': 'તમારું સેશન સમાપ્ત થઈ ગયું છે. કૃપા કરીને એપ ફરી લોડ કરો.',
  'Too many requests. Please wait a moment.': 'બહુ બધી વિનંતીઓ. કૃપા કરીને થોડી વાર થોભો.',
  'Too many actions. Please slow down.': 'બહુ બધી ક્રિયાઓ. કૃપા કરીને ધીમે કરો.',
  'Finish your current game first.': 'પહેલાં તમારી ચાલુ રમત પૂરી કરો.',
  'No active game.': 'કોઈ ચાલુ રમત નથી.',
  'That table does not exist.': 'એ ટેબલ અસ્તિત્વમાં નથી.',
  'That table no longer exists.': 'એ ટેબલ હવે અસ્તિત્વમાં નથી.',
  'That table is filling. Try again in a moment.': 'એ ટેબલ ભરાઈ રહ્યું છે. થોડી વારમાં ફરી પ્રયાસ કરો.',
  'You are not seated at this table.': 'તમે આ ટેબલ પર બેઠા નથી.',
  'It is not your turn.': 'હમણાં તમારો વારો નથી.',
  'Not enough chips for this table. Top up in the Coin Shop.':
    'આ ટેબલ માટે પૂરતી ચિપ્સ નથી. કોઇન શોપમાં ટોપ અપ કરો.',
  'Not enough chips. Visit the Coin Shop to top up.':
    'પૂરતી ચિપ્સ નથી. ટોપ અપ કરવા કોઇન શોપ પર જાઓ.',
  'One message at a time.': 'એક વારે એક જ સંદેશ.',
  'Profile not found.': 'પ્રોફાઇલ મળી નથી.',
  'That account could not be found.': 'એ ખાતું મળી શક્યું નથી.',
  'The adverts were not watched in full. Please watch both to the end.':
    'જાહેરાતો પૂરી જોઈ નથી. કૃપા કરીને બંને અંત સુધી જુઓ.',
  'This ad session has ended. Please start again.': 'આ જાહેરાત સેશન પૂરું થઈ ગયું છે. કૃપા કરીને ફરી શરૂ કરો.',
  'Too many ad sessions. Please wait a moment.': 'બહુ બધાં જાહેરાત સેશન. કૃપા કરીને થોડી વાર થોભો.',
  'This room is full.': 'આ રૂમ ભરેલો છે.',
  'The room is already full.': 'રૂમ પહેલેથી ભરેલો છે.',
  'Too many open rooms right now. Try again shortly.': 'હમણાં બહુ બધા રૂમ ખુલ્લા છે. થોડી વારમાં ફરી પ્રયાસ કરો.',
  'Too many rooms created. Please wait a few minutes.': 'બહુ બધા રૂમ બની ગયા છે. કૃપા કરીને થોડી મિનિટ થોભો.',
  'You are not in a room.': 'તમે કોઈ રૂમમાં નથી.',
  'You already earned today’s extra spin. Come back tomorrow.':
    'તમે આજનું વધારાનું સ્પિન કમાઈ લીધું છે. કાલે ફરી આવો.',
  "You already spun today's wheel. Come back tomorrow.": 'તમે આજનું ચક્ર ફેરવી લીધું છે. કાલે ફરી આવો.',
  'You reached today’s ad reward limit. Come back tomorrow.':
    'તમે આજની જાહેરાત ઇનામ મર્યાદા સુધી પહોંચી ગયા છો. કાલે ફરી આવો.',
  'Today’s login reward is already claimed. Come back tomorrow.':
    'આજનું લૉગિન ઇનામ પહેલેથી મેળવાઈ ગયું છે. કાલે ફરી આવો.',
  'Add a friend or a bot before you start.': 'શરૂ કરતાં પહેલાં દોસ્ત કે બોટ ઉમેરો.',
  'Bots cannot be added as friends.': 'બોટને દોસ્ત તરીકે ઉમેરી શકાતા નથી.',
  'Bots cannot be blocked.': 'બોટને બ્લોક કરી શકાતા નથી.',
  'Choose to accept or decline.': 'સ્વીકારો કે નકારો તે પસંદ કરો.',
  'Could not set up the rematch. Try again.': 'રિમેચ તૈયાર થઈ શકી નથી. ફરી પ્રયાસ કરો.',
  'Enter a room code.': 'રૂમ કોડ દાખલ કરો.',
  'Enter a valid 16-character recovery code.': '16 અક્ષરોનો માન્ય રિકવરી કોડ દાખલ કરો.',
  'Enter a valid email address.': 'માન્ય ઇમેઇલ સરનામું દાખલ કરો.',
  'Email or password is not correct.': 'ઇમેઇલ કે પાસવર્ડ સાચો નથી.',
  'An account already exists for this email. Sign in instead.':
    'આ ઇમેઇલથી ખાતું પહેલેથી છે. તેના બદલે સાઇન ઇન કરો.',
  'No move is open right now.': 'હમણાં કોઈ ચાલ ઉપલબ્ધ નથી.',
  'Only the host can add bots.': 'ફક્ત હોસ્ટ જ બોટ ઉમેરી શકે.',
  'Only the host can start the game.': 'ફક્ત હોસ્ટ જ રમત શરૂ કરી શકે.',
  'Pick another player first.': 'પહેલાં બીજો ખેલાડી પસંદ કરો.',
  'Please wait a moment before your next purchase.': 'તમારી આગલી ખરીદી પહેલાં કૃપા કરીને થોડી વાર થોભો.',
  'Reconnect before you move.': 'ચાલ ચલાવતાં પહેલાં ફરી કનેક્ટ થાઓ.',
  'Reconnect before you roll.': 'પાસો ફેંકતાં પહેલાં ફરી કનેક્ટ થાઓ.',
  'Room not found. Check the code and try again.': 'રૂમ મળ્યો નથી. કોડ ચકાસો અને ફરી પ્રયાસ કરો.',
  'That chip pack does not exist.': 'એ ચિપ પેક અસ્તિત્વમાં નથી.',
  'That emoji is not available.': 'એ ઇમોજી ઉપલબ્ધ નથી.',
  'That friend request is no longer available.': 'એ મિત્રતા વિનંતી હવે ઉપલબ્ધ નથી.',
  'That game is not active.': 'એ રમત સક્રિય નથી.',
  'That player is not at your table.': 'એ ખેલાડી તમારા ટેબલ પર નથી.',
  'That recovery code is not valid.': 'એ રિકવરી કોડ માન્ય નથી.',
  'That token cannot move.': 'એ ગોટી ચાલી શકતી નથી.',
  'This game has ended.': 'આ રમત પૂરી થઈ ગઈ છે.',
  'This player cannot receive friend requests right now.':
    'આ ખેલાડી હમણાં મિત્રતા વિનંતીઓ લઈ શકતો નથી.',
  'Too many account attempts. Please wait a few minutes and try again.':
    'ખાતા માટે બહુ બધા પ્રયાસો. કૃપા કરીને થોડી મિનિટ થોભીને ફરી પ્રયાસ કરો.',
  'Too many new sessions from this connection. Please try again later.':
    'આ કનેક્શનથી બહુ બધાં નવાં સેશન. કૃપા કરીને પછી ફરી પ્રયાસ કરો.',
  'Too many purchases. Please wait before trying again.': 'બહુ બધી ખરીદીઓ. ફરી પ્રયાસ કરતાં પહેલાં કૃપા કરીને થોભો.',
  'Too many reports. Please wait before reporting again.': 'બહુ બધી રિપોર્ટ. ફરી રિપોર્ટ કરતાં પહેલાં કૃપા કરીને થોભો.',
  'Too many sign-in attempts. Please wait a few minutes and try again.':
    'બહુ બધા સાઇન-ઇન પ્રયાસો. કૃપા કરીને થોડી મિનિટ થોભીને ફરી પ્રયાસ કરો.',
  'Too many sign-in attempts. Try again later.': 'બહુ બધા સાઇન-ઇન પ્રયાસો. પછી ફરી પ્રયાસ કરો.',
  'Too many sign-in attempts for this email. Please wait a few minutes.':
    'આ ઇમેઇલ માટે બહુ બધા સાઇન-ઇન પ્રયાસો. કૃપા કરીને થોડી મિનિટ થોભો.',
  'Too many recovery attempts. Please wait an hour.': 'બહુ બધા રિકવરી પ્રયાસો. કૃપા કરીને એક કલાક થોભો.',
  'Too many recovery codes created. Please wait an hour.': 'બહુ બધા રિકવરી કોડ બની ગયા છે. કૃપા કરીને એક કલાક થોભો.',
  'Too many Google sign-in attempts. Please wait a few minutes.':
    'Google સાઇન-ઇન માટે બહુ બધા પ્રયાસો. કૃપા કરીને થોડી મિનિટ થોભો.',
  'Too many Microsoft sign-in attempts. Please wait a few minutes.':
    'Microsoft સાઇન-ઇન માટે બહુ બધા પ્રયાસો. કૃપા કરીને થોડી મિનિટ થોભો.',
  'Google sign-in expired. Please try again.': 'Google સાઇન-ઇન સમાપ્ત થઈ ગયું. ફરી પ્રયાસ કરો.',
  'Microsoft sign-in expired. Please try again.': 'Microsoft સાઇન-ઇન સમાપ્ત થઈ ગયું. ફરી પ્રયાસ કરો.',
  'Unblock this player before adding them as a friend.': 'દોસ્ત તરીકે ઉમેરતાં પહેલાં આ ખેલાડીને અનબ્લોક કરો.',
  'You already have this item.': 'આ આઇટમ તમારી પાસે પહેલેથી છે.',
  'You can add players from your current table.': 'તમે ફક્ત તમારા હાલના ટેબલના ખેલાડીઓને ઉમેરી શકો છો.',
  'You can only block players from your current table.':
    'તમે ફક્ત તમારા હાલના ટેબલના ખેલાડીઓને જ બ્લોક કરી શકો છો.',
  'You can only report players from your current table.':
    'તમે ફક્ત તમારા હાલના ટેબલના ખેલાડીઓને જ રિપોર્ટ કરી શકો છો.',
  'You cannot add yourself.': 'તમે તમારી જાતને ઉમેરી શકતા નથી.',
  'You cannot block yourself.': 'તમે તમારી જાતને બ્લોક કરી શકતા નથી.',
  'You cannot roll right now.': 'તમે હમણાં પાસો ફેંકી શકતા નથી.',
  'You have no Mega spins left. Get three more from the Mega Wheel offer.':
    'તમારી પાસે મેગા સ્પિન બાકી નથી. મેગા વ્હીલ ઑફરમાંથી ત્રણ વધુ મેળવો.',
  'Your account already has unlimited spins.': 'તમારા ખાતામાં પહેલેથી અમર્યાદિત સ્પિન છે.',
  'This account already has an email. Sign out first to use another email.':
    'આ ખાતામાં પહેલેથી ઇમેઇલ છે. બીજું ઇમેઇલ વાપરવા પહેલાં સાઇન આઉટ કરો.',
  'This is already a guest account.': 'આ પહેલેથી મહેમાન ખાતું છે.',
  'This item is still locked.': 'આ આઇટમ હજી લૉક છે.',
  'This item cannot be bought with chips.': 'આ આઇટમ ચિપ્સથી ખરીદી શકાતી નથી.',
  'That item is not in the store.': 'એ આઇટમ દુકાનમાં નથી.',
  'That item cannot go in this slot.': 'એ આઇટમ આ સ્લોટમાં નથી બેસતી.',
  'The Vault opens after any chip purchase. Buy a chip pack to unlock it.':
    'કોઈપણ ચિપ ખરીદ્યા પછી વોલ્ટ ખુલે છે. અનલોક કરવા ચિપ પેક ખરીદો.',
  'There are no free seats.': 'કોઈ ખાલી સીટ નથી.',
  'You were not in that private game.': 'તમે એ પ્રાઇવેટ રમતમાં નહોતા.',
  'That private game is no longer open for a rematch.': 'એ પ્રાઇવેટ રમત હવે રિમેચ માટે ખુલ્લી નથી.',
  'This room has an unknown table.': 'આ રૂમમાં અજાણ્યું ટેબલ છે.',
  'Unknown item slot.': 'અજાણ્યો આઇટમ સ્લોટ.',
  'Chip packs are not on sale right now.': 'ચિપ પેક હમણાં વેચાણમાં નથી.',
  'That username is already taken.': 'એ યુઝરનેમ પહેલેથી લેવાયેલું છે.',
  'Username or password is not valid.': 'યુઝરનેમ કે પાસવર્ડ માન્ય નથી.',
  'Invalid purchase request id.': 'અમાન્ય ખરીદ વિનંતી ID.',
  'This purchase request was already used for another item.':
    'આ ખરીદ વિનંતી પહેલેથી બીજી આઇટમ માટે વપરાઈ ગઈ છે.',
  'Daily purchase limit reached. Come back tomorrow.': 'આજની ખરીદ મર્યાદા પૂરી થઈ ગઈ છે. કાલે ફરી આવો.',
  'Only the host can change bot seats.': 'ફક્ત હોસ્ટ જ બોટ સીટ બદલી શકે.',
  'Start a new pass and play game from the lobby.': 'લોબીથી નવી પાસ એન્ડ પ્લે રમત શરૂ કરો.',
  'That notification subscription is not valid.': 'એ નોટિફિકેશન સબસ્ક્રિપ્શન માન્ય નથી.'
};

export default server;
