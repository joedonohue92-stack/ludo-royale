import type { Dict } from '../types';

/** Common server messages shown to players (Malayalam). Keys match the server text exactly. */
const server: Dict = {
  'Finish a paid game to earn an ad credit.': 'പരസ്യ ക്രെഡിറ്റ് നേടാൻ ഒരു പെയ്ഡ് ഗെയിം പൂർത്തിയാക്കുക.',
  'Your session has expired.': 'നിങ്ങളുടെ സെഷൻ കാലഹരണപ്പെട്ടു.',
  'Your session has expired. Please reload the app.': 'നിങ്ങളുടെ സെഷൻ കാലഹരണപ്പെട്ടു. ആപ്പ് റീലോഡ് ചെയ്യുക.',
  'Too many requests. Please wait a moment.': 'വളരെയധികം അഭ്യർത്ഥനകൾ. കുറച്ച് കാത്തിരിക്കുക.',
  'Too many actions. Please slow down.': 'വളരെയധികം പ്രവർത്തനങ്ങൾ. കുറച്ച് പതുക്കെയാക്കുക.',
  'Finish your current game first.': 'ആദ്യം നിങ്ങളുടെ നിലവിലെ ഗെയിം പൂർത്തിയാക്കുക.',
  'No active game.': 'സജീവമായ ഗെയിം ഇല്ല.',
  'That table does not exist.': 'ആ ടേബിൾ നിലവിലില്ല.',
  'That table no longer exists.': 'ആ ടേബിൾ ഇപ്പോൾ നിലവിലില്ല.',
  'That table is filling. Try again in a moment.': 'ആ ടേബിൾ നിറയുകയാണ്. അൽപ്പസമയത്തിന് ശേഷം വീണ്ടും ശ്രമിക്കുക.',
  'You are not seated at this table.': 'നിങ്ങൾ ഈ ടേബിളിൽ ഇരിക്കുന്നില്ല.',
  'It is not your turn.': 'ഇത് നിങ്ങളുടെ ഊഴമല്ല.',
  'Not enough chips for this table.': 'ഈ ടേബിളിന് ആവശ്യമായ ചിപ്സ് ഇല്ല.',
  'Not enough chips for this table. Top up in the Coin Shop.':
    'ഈ ടേബിളിന് ആവശ്യമായ ചിപ്സ് ഇല്ല. കോയിൻ ഷോപ്പിൽ ടോപ്പ് അപ്പ് ചെയ്യുക.',
  'Not enough chips.': 'മതിയായ ചിപ്സ് ഇല്ല.',
  'Not enough chips. Visit the Coin Shop to top up.':
    'മതിയായ ചിപ്സ് ഇല്ല. ടോപ്പ് അപ്പ് ചെയ്യാൻ കോയിൻ ഷോപ്പ് സന്ദർശിക്കുക.',
  'One message at a time.': 'ഒരിക്കൽ ഒരു സന്ദേശം മാത്രം.',
  'Profile not found.': 'പ്രൊഫൈൽ കണ്ടെത്തിയില്ല.',
  'That account could not be found.': 'ആ അക്കൗണ്ട് കണ്ടെത്താനായില്ല.',
  'The adverts were not watched in full. Please watch both to the end.':
    'പരസ്യങ്ങൾ പൂർണ്ണമായി കണ്ടില്ല. രണ്ടും അവസാനം വരെ കാണുക.',
  'This ad session has ended. Please start again.': 'ഈ പരസ്യ സെഷൻ അവസാനിച്ചു. വീണ്ടും തുടങ്ങുക.',
  'Too many ad sessions. Please wait a moment.': 'വളരെയധികം പരസ്യ സെഷനുകൾ. കുറച്ച് കാത്തിരിക്കുക.',
  'This room is full.': 'ഈ റൂം നിറഞ്ഞു.',
  'The room is already full.': 'റൂം ഇതിനകം നിറഞ്ഞു.',
  'Too many open rooms right now. Try again shortly.':
    'ഇപ്പോൾ വളരെയധികം റൂമുകൾ തുറന്നിരിക്കുന്നു. അൽപ്പസമയത്തിന് ശേഷം ശ്രമിക്കുക.',
  'Too many rooms created. Please wait a few minutes.': 'വളരെയധികം റൂമുകൾ സൃഷ്ടിച്ചു. കുറച്ച് മിനിറ്റ് കാത്തിരിക്കുക.',
  'You are not in a room.': 'നിങ്ങൾ ഒരു റൂമിലുമില്ല.',
  'You already earned today’s extra spin. Come back tomorrow.':
    'ഇന്നത്തെ അധിക സ്പിൻ നിങ്ങൾ നേടിക്കഴിഞ്ഞു. നാളെ വീണ്ടും വരിക.',
  "You already spun today's wheel. Come back tomorrow.": 'ഇന്ന് നിങ്ങൾ ചക്രം കറക്കിക്കഴിഞ്ഞു. നാളെ വീണ്ടും വരിക.',
  'You reached today’s ad reward limit. Come back tomorrow.':
    'ഇന്നത്തെ പരസ്യ ഇനാം പരിധിയിൽ എത്തി. നാളെ വീണ്ടും വരിക.',
  'Today’s login reward is already claimed. Come back tomorrow.':
    'ഇന്നത്തെ ലോഗിൻ ഇനാം ഇതിനകം സ്വന്തമാക്കി. നാളെ വീണ്ടും വരിക.',
  'Add a friend or a bot before you start.': 'തുടങ്ങുന്നതിന് മുമ്പ് ഒരു സുഹൃത്തിനെയോ ബോട്ടിനെയോ ചേർക്കുക.',
  'Bots cannot be added as friends.': 'ബോട്ടുകളെ സുഹൃത്തുക്കളായി ചേർക്കാൻ കഴിയില്ല.',
  'Bots cannot be blocked.': 'ബോട്ടുകളെ ബ്ലോക്ക് ചെയ്യാൻ കഴിയില്ല.',
  'Choose to accept or decline.': 'സ്വീകരിക്കുകയോ നിരസിക്കുകയോ തിരഞ്ഞെടുക്കുക.',
  'Could not set up the rematch. Try again.': 'റീമാച്ച് ഒരുക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക.',
  'Enter a room code.': 'റൂം കോഡ് നൽകുക.',
  'Enter a valid 16-character recovery code.': '16 അക്ഷരങ്ങളുള്ള സാധുവായ റിക്കവറി കോഡ് നൽകുക.',
  'Enter a valid email address.': 'സാധുവായ ഇമെയിൽ വിലാസം നൽകുക.',
  'Email or password is not correct.': 'ഇമെയിലോ പാസ്വേഡോ ശരിയല്ല.',
  'An account already exists for this email. Sign in instead.':
    'ഈ ഇമെയിലിൽ ഒരു അക്കൗണ്ട് ഇതിനകം ഉണ്ട്. പകരം സൈൻ ഇൻ ചെയ്യുക.',
  'No move is open right now.': 'ഇപ്പോൾ നീക്കങ്ങളൊന്നും ലഭ്യമല്ല.',
  'Only the host can add bots.': 'ഹോസ്റ്റിന് മാത്രമേ ബോട്ടുകളെ ചേർക്കാൻ കഴിയൂ.',
  'Only the host can start the game.': 'ഹോസ്റ്റിന് മാത്രമേ ഗെയിം തുടങ്ങാൻ കഴിയൂ.',
  'Pick another player first.': 'ആദ്യം മറ്റൊരു കളിക്കാരനെ തിരഞ്ഞെടുക്കുക.',
  'Please wait a moment before your next purchase.': 'അടുത്ത വാങ്ങലിന് മുമ്പ് കുറച്ച് കാത്തിരിക്കുക.',
  'Reconnect before you move.': 'നീക്കുന്നതിന് മുമ്പ് വീണ്ടും കണക്റ്റ് ചെയ്യുക.',
  'Reconnect before you roll.': 'പകിട ഉരുട്ടുന്നതിന് മുമ്പ് വീണ്ടും കണക്റ്റ് ചെയ്യുക.',
  'Room not found. Check the code and try again.': 'റൂം കണ്ടെത്തിയില്ല. കോഡ് പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.',
  'That chip pack does not exist.': 'ആ ചിപ് പാക്ക് നിലവിലില്ല.',
  'That emoji is not available.': 'ആ ഇമോജി ലഭ്യമല്ല.',
  'That friend request is no longer available.': 'ആ ഫ്രണ്ട് റിക്വസ്റ്റ് ഇപ്പോൾ ലഭ്യമല്ല.',
  'That game is not active.': 'ആ ഗെയിം സജീവമല്ല.',
  'That player is not at your table.': 'ആ കളിക്കാരൻ നിങ്ങളുടെ ടേബിളിലില്ല.',
  'That recovery code is not valid.': 'ആ റിക്കവറി കോഡ് സാധുവല്ല.',
  'That token cannot move.': 'ആ കരുവിന് നീങ്ങാൻ കഴിയില്ല.',
  'This game has ended.': 'ഈ ഗെയിം അവസാനിച്ചു.',
  'This player cannot receive friend requests right now.':
    'ഈ കളിക്കാരന് ഇപ്പോൾ ഫ്രണ്ട് റിക്വസ്റ്റുകൾ ലഭിക്കില്ല.',
  'Too many account attempts. Please wait a few minutes and try again.':
    'വളരെയധികം അക്കൗണ്ട് ശ്രമങ്ങൾ. കുറച്ച് മിനിറ്റ് കാത്തിരുന്ന് വീണ്ടും ശ്രമിക്കുക.',
  'Too many new sessions from this connection. Please try again later.':
    'ഈ കണക്ഷനിൽ നിന്ന് വളരെയധികം പുതിയ സെഷനുകൾ. പിന്നീട് വീണ്ടും ശ്രമിക്കുക.',
  'Too many purchases. Please wait before trying again.':
    'വളരെയധികം വാങ്ങലുകൾ. വീണ്ടും ശ്രമിക്കുന്നതിന് മുമ്പ് കാത്തിരിക്കുക.',
  'Too many reports. Please wait before reporting again.':
    'വളരെയധികം റിപ്പോർട്ടുകൾ. വീണ്ടും റിപ്പോർട്ട് ചെയ്യുന്നതിന് മുമ്പ് കാത്തിരിക്കുക.',
  'Too many sign-in attempts. Please wait a few minutes and try again.':
    'വളരെയധികം സൈൻ-ഇൻ ശ്രമങ്ങൾ. കുറച്ച് മിനിറ്റ് കാത്തിരുന്ന് വീണ്ടും ശ്രമിക്കുക.',
  'Too many sign-in attempts. Try again later.': 'വളരെയധികം സൈൻ-ഇൻ ശ്രമങ്ങൾ. പിന്നീട് വീണ്ടും ശ്രമിക്കുക.',
  'Too many sign-in attempts for this email. Please wait a few minutes.':
    'ഈ ഇമെയിലിന് വളരെയധികം സൈൻ-ഇൻ ശ്രമങ്ങൾ. കുറച്ച് മിനിറ്റ് കാത്തിരിക്കുക.',
  'Too many recovery attempts. Please wait an hour.': 'വളരെയധികം റിക്കവറി ശ്രമങ്ങൾ. ഒരു മണിക്കൂർ കാത്തിരിക്കുക.',
  'Too many recovery codes created. Please wait an hour.':
    'വളരെയധികം റിക്കവറി കോഡുകൾ സൃഷ്ടിച്ചു. ഒരു മണിക്കൂർ കാത്തിരിക്കുക.',
  'Too many Google sign-in attempts. Please wait a few minutes.':
    'വളരെയധികം Google സൈൻ-ഇൻ ശ്രമങ്ങൾ. കുറച്ച് മിനിറ്റ് കാത്തിരിക്കുക.',
  'Too many Microsoft sign-in attempts. Please wait a few minutes.':
    'വളരെയധികം Microsoft സൈൻ-ഇൻ ശ്രമങ്ങൾ. കുറച്ച് മിനിറ്റ് കാത്തിരിക്കുക.',
  'Google sign-in expired. Please try again.': 'Google സൈൻ-ഇൻ കാലഹരണപ്പെട്ടു. വീണ്ടും ശ്രമിക്കുക.',
  'Microsoft sign-in expired. Please try again.': 'Microsoft സൈൻ-ഇൻ കാലഹരണപ്പെട്ടു. വീണ്ടും ശ്രമിക്കുക.',
  'Unblock this player before adding them as a friend.':
    'സുഹൃത്തായി ചേർക്കുന്നതിന് മുമ്പ് ഈ കളിക്കാരനെ അൺബ്ലോക്ക് ചെയ്യുക.',
  'You already have this item.': 'ഈ ഇനം നിങ്ങളുടെ പക്കൽ ഇതിനകം ഉണ്ട്.',
  'You can add players from your current table.': 'നിങ്ങളുടെ നിലവിലെ ടേബിളിലെ കളിക്കാരെ മാത്രം ചേർക്കാം.',
  'You can only block players from your current table.':
    'നിങ്ങളുടെ നിലവിലെ ടേബിളിലെ കളിക്കാരെ മാത്രം ബ്ലോക്ക് ചെയ്യാം.',
  'You can only report players from your current table.':
    'നിങ്ങളുടെ നിലവിലെ ടേബിളിലെ കളിക്കാരെ മാത്രം റിപ്പോർട്ട് ചെയ്യാം.',
  'You cannot add yourself.': 'നിങ്ങൾക്ക് സ്വയം ചേർക്കാൻ കഴിയില്ല.',
  'You cannot block yourself.': 'നിങ്ങൾക്ക് സ്വയം ബ്ലോക്ക് ചെയ്യാൻ കഴിയില്ല.',
  'You cannot roll right now.': 'ഇപ്പോൾ നിങ്ങൾക്ക് പകിട ഉരുട്ടാൻ കഴിയില്ല.',
  'You have no Mega spins left. Get three more from the Mega Wheel offer.':
    'നിങ്ങളുടെ പക്കൽ മെഗാ സ്പിനുകൾ ബാക്കിയില്ല. മെഗാ വീൽ ഓഫറിൽ നിന്ന് മൂന്നെണ്ണം കൂടി നേടുക.',
  'Your account already has unlimited spins.': 'നിങ്ങളുടെ അക്കൗണ്ടിൽ ഇതിനകം പരിധിയില്ലാത്ത സ്പിനുകൾ ഉണ്ട്.',
  'This account already has an email. Sign out first to use another email.':
    'ഈ അക്കൗണ്ടിൽ ഇതിനകം ഒരു ഇമെയിൽ ഉണ്ട്. മറ്റൊരു ഇമെയിൽ ഉപയോഗിക്കാൻ ആദ്യം സൈൻ ഔട്ട് ചെയ്യുക.',
  'This is already a guest account.': 'ഇത് ഇതിനകം ഒരു ഗസ്റ്റ് അക്കൗണ്ട് ആണ്.',
  'This item is still locked.': 'ഈ ഇനം ഇപ്പോഴും ലോക്ക് ചെയ്തിരിക്കുന്നു.',
  'This item cannot be bought with chips.': 'ഈ ഇനം ചിപ്സ് ഉപയോഗിച്ച് വാങ്ങാൻ കഴിയില്ല.',
  'That item is not in the store.': 'ആ ഇനം കടയിൽ ഇല്ല.',
  'That item cannot go in this slot.': 'ആ ഇനം ഈ സ്ലോട്ടിൽ വെക്കാൻ കഴിയില്ല.',
  'The Vault opens after any chip purchase. Buy a chip pack to unlock it.':
    'ഏതെങ്കിലും ചിപ് വാങ്ങിയാൽ വോൾട്ട് തുറക്കും. അത് അൺലോക്ക് ചെയ്യാൻ ഒരു ചിപ് പാക്ക് വാങ്ങുക.',
  'There are no free seats.': 'ഒഴിഞ്ഞ സീറ്റുകൾ ഇല്ല.',
  'You were not in that private game.': 'ആ സ്വകാര്യ ഗെയിമിൽ നിങ്ങൾ ഉണ്ടായിരുന്നില്ല.',
  'That private game is no longer open for a rematch.':
    'ആ സ്വകാര്യ ഗെയിം ഇപ്പോൾ റീമാച്ചിനായി തുറന്നിരിക്കുന്നില്ല.',
  'This room has an unknown table.': 'ഈ റൂമിൽ അജ്ഞാതമായ ഒരു ടേബിളുണ്ട്.',
  'Unknown item slot.': 'അജ്ഞാതമായ ഇനം സ്ലോട്ട്.',
  'Chip packs are not on sale right now.': 'ചിപ് പാക്കുകൾ ഇപ്പോൾ വിൽപ്പനയ്ക്കില്ല.',
  'That username is already taken.': 'ആ യൂസർനെയിം ഇതിനകം ഉപയോഗത്തിലാണ്.',
  'Username or password is not valid.': 'യൂസർനെയിമോ പാസ്വേഡോ സാധുവല്ല.',
  'Invalid purchase request id.': 'അസാധുവായ വാങ്ങൽ അഭ്യർത്ഥന ഐഡി.',
  'This purchase request was already used for another item.':
    'ഈ വാങ്ങൽ അഭ്യർത്ഥന മറ്റൊരു ഇനത്തിന് ഇതിനകം ഉപയോഗിച്ചു.',
  'Daily purchase limit reached. Come back tomorrow.': 'ദിവസേനയുള്ള വാങ്ങൽ പരിധിയിൽ എത്തി. നാളെ വീണ്ടും വരിക.',

  // Pass and play, bots and notifications
  'Only the host can change bot seats.': 'ഹോസ്റ്റിന് മാത്രമേ ബോട്ട് സീറ്റുകൾ മാറ്റാൻ കഴിയൂ.',
  'Start a new pass and play game from the lobby.': 'ലോബിയിൽ നിന്ന് പുതിയ പാസ് ആൻഡ് പ്ലേ ഗെയിം തുടങ്ങുക.',
  'That notification subscription is not valid.': 'ആ അറിയിപ്പ് സബ്സ്ക്രിപ്ഷൻ സാധുവല്ല.',
  'API route not found.': 'API റൂട്ട് കണ്ടെത്തിയില്ല.',
  'Invalid JSON body.': 'അസാധുവായ JSON ബോഡി.',
  'Request body is too large.': 'അഭ്യർത്ഥനയുടെ ബോഡി വളരെ വലുതാണ്.',
  'Request origin is not allowed.': 'അഭ്യർത്ഥനയുടെ ഉറവിടം അനുവദനീയമല്ല.',
  'Client seed must be 32–64 hex characters.': 'ക്ലയന്റ് സീഡിൽ 32–64 ഹെക്സ് അക്ഷരങ്ങൾ ഉണ്ടായിരിക്കണം.',
  'Password must be 128 characters or fewer.': 'പാസ്‌വേഡിൽ 128 അല്ലെങ്കിൽ അതിൽ കുറവ് അക്ഷരങ്ങൾ ഉണ്ടായിരിക്കണം.',
  'You are already in a game.': 'നിങ്ങൾ ഇതിനകം ഒരു ഗെയിമിലാണ്.',
  'Could not join the table.': 'ടേബിളിൽ ചേരാനായില്ല.',
  'You left the game.': 'നിങ്ങൾ ഗെയിം വിട്ടു.',
  'The pass and play game was closed.': 'പാസ് ആൻഡ് പ്ലേ ഗെയിം അടച്ചു.',
  'The room expired after 30 minutes of waiting.': '30 മിനിറ്റ് കാത്തിരിപ്പിന് ശേഷം റൂമിന്റെ സമയം അവസാനിച്ചു.',
  'You were offline too long and a bot took over your seat.': 'നിങ്ങൾ വളരെ നേരം ഓഫ്‌ലൈനായിരുന്നു, ഒരു ബോട്ട് നിങ്ങളുടെ സീറ്റ് ഏറ്റെടുത്തു.',
  'You left the game. A bot took over your seat.': 'നിങ്ങൾ ഗെയിം വിട്ടു. ഒരു ബോട്ട് നിങ്ങളുടെ സീറ്റ് ഏറ്റെടുത്തു.',
  'You timed out {count} times and a bot took over your seat.': 'നിങ്ങളുടെ ടൈംഔട്ട് {count} തവണ ഉണ്ടായി, ഒരു ബോട്ട് നിങ്ങളുടെ സീറ്റ് ഏറ്റെടുത്തു.',
  '{message} Your entry stayed in the pot.': '{message} നിങ്ങളുടെ എൻട്രി പോട്ടിൽ തന്നെ നിന്നു.',
  'Reach level {level} to play at the {tier}.': '{tier} ൽ കളിക്കാൻ ലെവൽ {level} എത്തുക.',
  'Not enough chips. This emoji costs {cost} chips.': 'മതിയായ ചിപ്സ് ഇല്ല. ഈ ഇമോജിക്ക് {cost} ചിപ്സ് വേണം.',
  'This email uses {provider} sign-in. Continue with {provider} instead.': 'ഈ ഇമെയിൽ {provider} സൈൻ-ഇൻ ഉപയോഗിക്കുന്നു. പകരം {provider} ഉപയോഗിച്ച് തുടരുക.',
  '{name} is no longer available.': '{name} ഇപ്പോൾ ലഭ്യമല്ല.',
  '{name} is reconnecting. Wait for them or try again shortly.': '{name} വീണ്ടും കണക്ട് ചെയ്യുന്നു. അവർക്കായി കാത്തിരിക്കുക അല്ലെങ്കിൽ അൽപ്പസമയത്തിന് ശേഷം വീണ്ടും ശ്രമിക്കുക.',
  '{name} is already in another game.': '{name} ഇതിനകം മറ്റൊരു ഗെയിമിലാണ്.',
  '{name}: {message}': '{name}: {message}',
  'Your account is suspended until {until} UTC.': 'നിങ്ങളുടെ അക്കൗണ്ട് {until} UTC വരെ സസ്പെൻഡ് ചെയ്തിരിക്കുന്നു.',
  'Your account is suspended until {until} UTC. Reason: {reason}': 'നിങ്ങളുടെ അക്കൗണ്ട് {until} UTC വരെ സസ്പെൻഡ് ചെയ്തിരിക്കുന്നു. കാരണം: {reason}',
};

export default server;
