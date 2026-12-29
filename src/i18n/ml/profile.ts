import type { Dict } from '../types';

/** Profile screen (Malayalam). */
const dict: Dict = {
  "Each player starts with four tokens in their yard.":
    "ഓരോ കളിക്കാരും നാല് കരുക്കളുമായി തങ്ങളുടെ യാർഡിൽ തുടങ്ങുന്നു.",
  "Roll a 6 to move a token onto your coloured start square.":
    "നിങ്ങളുടെ നിറമുള്ള സ്റ്റാർട്ട് ചതുരത്തിലേക്ക് ഒരു കരു നീക്കാൻ 6 ഉരുട്ടുക.",
  "Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.":
    "പകിടയിലെ സംഖ്യ അനുസരിച്ച് ഘടികാരദിശയിൽ നീങ്ങുക. കരുക്കൾക്ക് ഒരേ ചതുരം പങ്കിടാം; തടസ്സങ്ങളില്ല.",
  "Land on an opponent on a normal square to send them back to their yard.":
    "സാധാരണ ചതുരത്തിൽ എതിരാളിയുടെ മേൽ എത്തിയാൽ അവരെ തിരികെ യാർഡിലേക്ക് അയയ്ക്കുക.",
  "Start squares and star squares are safe. No token can be captured there.":
    "സ്റ്റാർട്ട് ചതുരങ്ങളും നക്ഷത്ര ചതുരങ്ങളും സുരക്ഷിതമാണ്. അവിടെ ഒരു കരുവിനെയും പിടിക്കാൻ കഴിയില്ല.",
  "A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.":
    "6, ഒരു ക്യാപ്ചർ, അല്ലെങ്കിൽ ഒരു കരു വീട്ടിലെത്തുന്നത് എന്നിവ അധിക ഉരുട്ടൽ നൽകും. തുടർച്ചയായി മൂന്ന് 6 വന്നാൽ ഊഴം കൈമാറും.",
  "You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.":
    "ഉരുട്ടാൻ 10 സെക്കൻഡും ചാൽ തിരഞ്ഞെടുക്കാൻ 10 സെക്കൻഡും ലഭിക്കും. സമയം കഴിഞ്ഞാൽ ഗെയിം നിങ്ങൾക്കുവേണ്ടി നീക്കം ചെയ്യും. {max} ടൈംഔട്ടുകൾക്ക് ശേഷം അടുത്തത് നിങ്ങളെ ഗെയിമിൽ നിന്ന് നീക്കും, ഒരു ബോട്ട് ഏറ്റെടുക്കും. പാസ് ആൻഡ് പ്ലേയിലും ഒരു മനുഷ്യൻ മാത്രവും ബോട്ടുകളും ഉള്ള മേശകളിലും ഊഴ ടൈമർ ഇല്ല.",
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':"നിങ്ങൾ വിച്ഛേദിക്കപ്പെട്ടാൽ, ഓട്ടോ-പ്ലേ നിങ്ങളുടെ ഊഴങ്ങൾ കളിക്കും, വീണ്ടും ചേരാൻ നിങ്ങളുടെ സീറ്റ് ഏകദേശം 90 സെക്കൻഡ് കരുതിവയ്ക്കും. സമയത്തിന് തിരികെ എത്തിയില്ലെങ്കിൽ, ഒരു ബോട്ട് സീറ്റ് ഏറ്റെടുക്കും, നിങ്ങളുടെ എൻട്രി സമ്മാന നിധിയിൽ തന്നെ നിൽക്കും.",
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':"നാല് കരുക്കളും ആദ്യം വീട്ടിലെത്തിക്കുന്ന കളിക്കാരൻ ഒന്നാം സ്ഥാനവും സമ്മാനവും നേടും. രണ്ടാമത്തെ കളിക്കാരൻ പൂർത്തിയാക്കുന്നത് വരെ കളി തുടരും; രണ്ടാം സ്ഥാനക്കാരന് എൻട്രി ഫീ തിരികെ ലഭിക്കും.",

  "{name} removed from friends.": "{name}-നെ സുഹൃത്തുക്കളിൽ നിന്ന് നീക്കി.",
  "Could not remove friend.": "സുഹൃത്തിനെ നീക്കാനായില്ല.",
  "{name} is now your friend.": "{name} ഇപ്പോൾ നിങ്ങളുടെ സുഹൃത്താണ്.",
  "Request from {name} declined.": "{name}-ന്റെ അഭ്യർത്ഥന നിരസിച്ചു.",
  "Could not answer the friend request.": "സുഹൃത്ത് അഭ്യർത്ഥനയ്ക്ക് മറുപടി നൽകാനായില്ല.",
  "Request to {name} cancelled.": "{name}-ലേക്കുള്ള അഭ്യർത്ഥന റദ്ദാക്കി.",
  "Could not cancel the request.": "അഭ്യർത്ഥന റദ്ദാക്കാനായില്ല.",
  "Could not unblock player.": "കളിക്കാരനെ അൺബ്ലോക്ക് ചെയ്യാനായില്ല.",
  "{name} unblocked.": "{name}-നെ അൺബ്ലോക്ക് ചെയ്തു.",
  "Could not create a recovery code.": "റിക്കവറി കോഡ് സൃഷ്ടിക്കാനായില്ല.",
  "Recovery code copied.": "റിക്കവറി കോഡ് കോപ്പി ചെയ്തു.",
  "Select the code and copy it by hand.": "കോഡ് തിരഞ്ഞെടുത്ത് സ്വയം കോപ്പി ചെയ്യുക.",
  "Enter your recovery code.": "നിങ്ങളുടെ റിക്കവറി കോഡ് നൽകുക.",
  "Could not restore that account.": "ആ അക്കൗണ്ട് വീണ്ടെടുക്കാനായില്ല.",
  "Your data file was downloaded.": "നിങ്ങളുടെ ഡാറ്റ ഫയൽ ഡൗൺലോഡ് ചെയ്തു.",
  "Could not export your data.": "നിങ്ങളുടെ ഡാറ്റ എക്സ്പോർട്ട് ചെയ്യാനായില്ല.",
  "Enter your email address.": "നിങ്ങളുടെ ഇമെയിൽ വിലാസം നൽകുക.",
  "Use at least 8 characters for your password.": "പാസ്‌വേഡിനായി കുറഞ്ഞത് 8 അക്ഷരങ്ങൾ ഉപയോഗിക്കുക.",
  "Account created. Your progress is saved.": "അക്കൗണ്ട് സൃഷ്ടിച്ചു. നിങ്ങളുടെ പുരോഗതി സേവ് ചെയ്തു.",
  "Signed in.": "സൈൻ ഇൻ ചെയ്തു.",
  "Could not continue.": "തുടരാനായില്ല.",
  "Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.":
    "ഈ സെർവറിൽ Google സൈൻ-ഇൻ ഇതുവരെ സജ്ജമാക്കിയിട്ടില്ല. GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET എന്നിവ ചേർക്കുക.",
  "Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.":
    "ഈ സെർവറിൽ Microsoft സൈൻ-ഇൻ ഇതുവരെ സജ്ജമാക്കിയിട്ടില്ല. MICROSOFT_CLIENT_ID, MICROSOFT_CLIENT_SECRET എന്നിവ ചേർക്കുക.",
  "Could not start {provider} sign-in.": "{provider} സൈൻ-ഇൻ ആരംഭിക്കാനായില്ല.",
  "Signed out. You are now playing as a guest.": "സൈൻ ഔട്ട് ചെയ്തു. ഇപ്പോൾ നിങ്ങൾ അതിഥിയായി കളിക്കുന്നു.",
  "Could not sign out.": "സൈൻ ഔട്ട് ചെയ്യാനായില്ല.",
  "Could not delete your account.": "നിങ്ങളുടെ അക്കൗണ്ട് ഇല്ലാതാക്കാനായില്ല.",
  "Display name updated.": "പ്രദർശന നാമം അപ്ഡേറ്റ് ചെയ്തു.",
  "Could not update your name.": "പേര് അപ്ഡേറ്റ് ചെയ്യാനായില്ല.",

  "Account suspended": "അക്കൗണ്ട് സസ്പെൻഡ് ചെയ്തു",
  "You cannot join tables or use chat until": "ഇത് വരെ നിങ്ങൾക്ക് ടേബിളുകളിൽ ചേരാനോ ചാറ്റ് ഉപയോഗിക്കാനോ കഴിയില്ല",
  "Reason: {reason}.": "കാരണം: {reason}.",
  "MEMBER SINCE {date}": "{date} മുതൽ അംഗം",
  "Change name": "പേര് മാറ്റുക",
  "PLAYER LEVEL": "കളിക്കാരന്റെ ലെവൽ",
  "Top level reached": "പരമാവധി ലെവലിൽ എത്തി",
  "{xp} XP to reach level {level}": "ലെവൽ {level}-ൽ എത്താൻ {xp} XP",
  "Next unlock: {name}": "അടുത്ത അൺലോക്ക്: {name}",
  "Keep rolling to climb the ranks.": "റാങ്കുകളിൽ കയറാൻ ഉരുട്ടിക്കൊണ്ടിരിക്കുക.",
  "Reach level {level} to earn +{amount} chips.": "+{amount} ചിപ്സ് നേടാൻ ലെവൽ {level}-ൽ എത്തുക.",
  "YOUR ACCOUNT": "നിങ്ങളുടെ അക്കൗണ്ട്",
  "Signed in": "സൈൻ ഇൻ ചെയ്തു",
  "Playing as a guest": "അതിഥിയായി കളിക്കുന്നു",
  "Google linked": "Google ലിങ്ക് ചെയ്തു",
  "Microsoft linked": "Microsoft ലിങ്ക് ചെയ്തു",
  "Email + password": "ഇമെയിൽ + പാസ്‌വേഡ്",
  "Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.":
    "ഏത് ഇമെയിൽ വിലാസവും ചേർത്ത് നിങ്ങളുടെ ചിപ്സും ലെവലും സുഹൃത്തുക്കളും ഏത് ഉപകരണത്തിലും സൂക്ഷിക്കുക. Gmail, Outlook, Yahoo, iCloud, മറ്റ് പ്രൊവൈഡറുകൾ എന്നിവയെല്ലാം പ്രവർത്തിക്കും. നിങ്ങളുടെ അതിഥി പുരോഗതി നിങ്ങളോടൊപ്പം നിൽക്കും.",
  "Signing out…": "സൈൻ ഔട്ട് ചെയ്യുന്നു…",
  "Sign out": "സൈൻ ഔട്ട്",
  "Create account or sign in": "അക്കൗണ്ട് സൃഷ്ടിക്കുക അല്ലെങ്കിൽ സൈൻ ഇൻ ചെയ്യുക",
  "Your stats": "നിങ്ങളുടെ സ്റ്റാറ്റിസ്റ്റിക്സ്",
  "Games played": "കളിച്ച ഗെയിമുകൾ",
  "Wins": "ജയങ്ങൾ",
  "Win rate": "വിജയ നിരക്ക്",
  "Chips won": "നേടിയ ചിപ്സ്",
  "Best win streak": "മികച്ച വിജയ സ്ട്രീക്ക്",
  "Tokens captured": "പിടിച്ച കരുക്കൾ",
  "YOUR CIRCLE": "നിങ്ങളുടെ വൃത്തം",
  "Friends": "സുഹൃത്തുക്കൾ",
  "{count} added": "{count} പേരെ ചേർത്തു",
  "None yet": "ഇതുവരെ ആരുമില്ല",
  "Friend requests": "സുഹൃത്ത് അഭ്യർത്ഥനകൾ",
  "Friend requests · {count} waiting": "സുഹൃത്ത് അഭ്യർത്ഥനകൾ · {count} കാത്തിരിക്കുന്നു",
  "Level {level} · wants to be your friend": "ലെവൽ {level} · നിങ്ങളുടെ സുഹൃത്താകാൻ ആഗ്രഹിക്കുന്നു",
  "Accept friend request from {name}": "{name}-ന്റെ സുഹൃത്ത് അഭ്യർത്ഥന സ്വീകരിക്കുക",
  "Accept": "സ്വീകരിക്കുക",
  "Decline friend request from {name}": "{name}-ന്റെ സുഹൃത്ത് അഭ്യർത്ഥന നിരസിക്കുക",
  "Decline": "നിരസിക്കുക",
  "Remove {name} from friends": "{name}-നെ സുഹൃത്തുക്കളിൽ നിന്ന് നീക്കുക",
  "Removing…": "നീക്കുന്നു…",
  "Remove": "നീക്കുക",
  "No friends yet. Tap a player’s picture at a table, then choose":
    "ഇതുവരെ സുഹൃത്തുക്കളില്ല. ടേബിളിൽ ഒരു കളിക്കാരന്റെ ചിത്രത്തിൽ ടാപ്പ് ചെയ്ത് തിരഞ്ഞെടുക്കുക",
  "Add friend": "സുഹൃത്തിനെ ചേർക്കുക",
  "They get a request to accept or decline here.":
    "സ്വീകരിക്കാനോ നിരസിക്കാനോ ഉള്ള അഭ്യർത്ഥന അവർക്ക് ഇവിടെ ലഭിക്കും.",
  "Sent friend requests": "അയച്ച സുഹൃത്ത് അഭ്യർത്ഥനകൾ",
  "Waiting for an answer": "മറുപടിയ്ക്കായി കാത്തിരിക്കുന്നു",
  "Request sent": "അഭ്യർത്ഥന അയച്ചു",
  "Cancel friend request to {name}": "{name}-ലേക്കുള്ള സുഹൃത്ത് അഭ്യർത്ഥന റദ്ദാക്കുക",
  "Cancelling…": "റദ്ദാക്കുന്നു…",
  "MODERATION": "മോഡറേഷൻ",
  "Blocked players": "ബ്ലോക്ക് ചെയ്ത കളിക്കാർ",
  "{count} blocked": "{count} പേരെ ബ്ലോക്ക് ചെയ്തു",
  "Chat hidden at your tables": "നിങ്ങളുടെ ടേബിളുകളിൽ ചാറ്റ് മറച്ചിരിക്കുന്നു",
  "Unblock {name}": "{name}-നെ അൺബ്ലോക്ക് ചെയ്യുക",
  "Unblocking…": "അൺബ്ലോക്ക് ചെയ്യുന്നു…",
  "Unblock": "അൺബ്ലോക്ക്",
  "YOUR LOOK": "നിങ്ങളുടെ രൂപം",
  "At the table": "ടേബിളിൽ",
  "Boutique": "ബൂട്ടിക്",
  "Board": "ബോർഡ്",
  "Dice": "പകിട",
  "Avatar": "അവതാർ",
  "Sound effects": "ശബ്ദ ഫലങ്ങൾ",
  "Dice, captures and wins.": "പകിട, ക്യാപ്ചറുകൾ, വിജയങ്ങൾ.",
  "Back up account": "അക്കൗണ്ട് ബാക്കപ്പ് ചെയ്യുക",
  "Recovery code is set. Create a new one to replace it.":
    "റിക്കവറി കോഡ് സജ്ജീകരിച്ചിട്ടുണ്ട്. മാറ്റാൻ പുതിയത് സൃഷ്ടിക്കുക.",
  "Create a recovery code to open this profile on another device.":
    "മറ്റൊരു ഉപകരണത്തിൽ ഈ പ്രൊഫൈൽ തുറക്കാൻ ഒരു റിക്കവറി കോഡ് സൃഷ്ടിക്കുക.",
  "Restore account": "അക്കൗണ്ട് വീണ്ടെടുക്കുക",
  "Have a recovery code? Move that account to this device.":
    "റിക്കവറി കോഡ് ഉണ്ടോ? ആ അക്കൗണ്ട് ഈ ഉപകരണത്തിലേക്ക് മാറ്റുക.",
  "Download my data": "എന്റെ ഡാറ്റ ഡൗൺലോഡ് ചെയ്യുക",
  "Preparing your file…": "നിങ്ങളുടെ ഫയൽ തയ്യാറാക്കുന്നു…",
  "Get a JSON copy of your profile and game history.":
    "നിങ്ങളുടെ പ്രൊഫൈലിന്റെയും ഗെയിം ചരിത്രത്തിന്റെയും JSON പകർപ്പ് നേടുക.",
  "Dice fairness": "പകിട സത്യസന്ധത",
  "Reveal seeds and verify every roll from your past games.":
    "മുൻ ഗെയിമുകളിലെ സീഡുകൾ വെളിപ്പെടുത്തി ഓരോ ഉരുട്ടലും പരിശോധിക്കുക.",
  "Privacy Policy": "സ്വകാര്യതാ നയം",
  "What we store, why we store it, and how to delete it.":
    "ഞങ്ങൾ എന്താണ് സൂക്ഷിക്കുന്നത്, എന്തിന്, എങ്ങനെ ഇല്ലാതാക്കാം.",
  "Terms of Use": "ഉപയോഗ നിബന്ധനകൾ",
  "Free-play rules, fair play and purchase terms.":
    "സൗജന്യ കളിയുടെ നിയമങ്ങൾ, ന്യായമായ കളി, വാങ്ങൽ നിബന്ധനകൾ.",
  "Play chips only": "കളി ചിപ്സ് മാത്രം",
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'ചിപ്സിന് ക്യാഷ് മൂല്യമില്ല, പണമായി മാറ്റാനും കഴിയില്ല. ബോണസ് ബ്രേക്കുകൾ കളിയെ ഒരിക്കലും തടയില്ല.',
  "Delete account": "അക്കൗണ്ട് ഇല്ലാതാക്കുക",
  "Erase your profile, stats, friends, sign-in details and purchase history.":
    "നിങ്ങളുടെ പ്രൊഫൈൽ, സ്റ്റാറ്റിസ്റ്റിക്സ്, സുഹൃത്തുക്കൾ, സൈൻ-ഇൻ വിവരങ്ങൾ, വാങ്ങൽ ചരിത്രം എന്നിവ മായ്ക്കുക.",
  "HOUSE RULES": "ഹൗസ് റൂളുകൾ",
  "How to play": "എങ്ങനെ കളിക്കാം",
  "PRIVACY POLICY": "സ്വകാര്യതാ നയം",
  "TERMS OF USE": "ഉപയോഗ നിബന്ധനകൾ",

  "Free-play rules and fair play.": "സൗജന്യ കളിയുടെ നിയമങ്ങളും ന്യായമായ കളിയും.",
  "Erase your profile, stats, friends and sign-in details.":
    "നിങ്ങളുടെ പ്രൊഫൈൽ, സ്റ്റാറ്റിസ്റ്റിക്സ്, സുഹൃത്തുക്കൾ, സൈൻ-ഇൻ വിവരങ്ങൾ എന്നിവ മായ്ക്കുക.",
  "Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.":
    "Ludo Lotus ഈ ഉപകരണത്തിൽ സൂക്ഷിക്കുന്ന അതിഥി അക്കൗണ്ടോ, നിങ്ങൾ ചേർക്കാൻ തിരഞ്ഞെടുക്കുന്ന ഇമെയിൽ വിലാസമുള്ള അക്കൗണ്ടോ ഉപയോഗിക്കുന്നു. റാൻഡം അക്കൗണ്ട് ഐഡി, നിങ്ങളുടെ പ്രദർശന നാമം, ഗെയിം സ്റ്റാറ്റിസ്റ്റിക്സ്, സുഹൃത്തുക്കൾ, ബ്ലോക്ക് ചെയ്ത കളിക്കാർ, ചിപ്സ്, കോസ്മെറ്റിക്സ്, ഡെയിലി സമ്മാന നില, പകിട സത്യസന്ധത ചരിത്രം എന്നിവ ഞങ്ങൾ സൂക്ഷിക്കുന്നു.",
  "Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.":
    "സൗജന്യ കളി ചിപ്സ് മാത്രമുള്ള ഗെയിമാണ് Ludo Lotus. ചിപ്സിനും കോസ്മെറ്റിക്സിനും ക്യാഷ് മൂല്യമില്ല, പണത്തിന് മാറ്റാനും കഴിയില്ല. നിങ്ങൾക്ക് അതിഥിയായി കളിക്കാം, അല്ലെങ്കിൽ പുരോഗതി സൂക്ഷിക്കാൻ ഇമെയിലോ Google സൈൻ-ഇന്നോ Microsoft സൈൻ-ഇന്നോ ചേർക്കാം.",
  "This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.":
    "ഇത് നിങ്ങളുടെ പ്രൊഫൈൽ, സ്റ്റാറ്റിസ്റ്റിക്സ്, ചിപ്സ്, കോസ്മെറ്റിക്സ്, സുഹൃത്തുക്കൾ, ബ്ലോക്ക് ലിസ്റ്റ്, സൈൻ-ഇൻ വിവരങ്ങൾ എന്നിവ മായ്ക്കും. ഇത് പഴയപടിയാക്കാനാകില്ല. നിങ്ങൾ ഏതെങ്കിലും ഗെയിമിൽ ആണെങ്കിൽ നിങ്ങളുടെ സീറ്റ് ഒരു ബോട്ടിന് കൈമാറും.",
  "Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.":
    "Ludo Lotus ഈ ഉപകരണത്തിൽ സൂക്ഷിക്കുന്ന അതിഥി അക്കൗണ്ടോ, നിങ്ങൾ ചേർക്കാൻ തിരഞ്ഞെടുക്കുന്ന ഇമെയിൽ വിലാസമുള്ള അക്കൗണ്ടോ ഉപയോഗിക്കുന്നു. റാൻഡം അക്കൗണ്ട് ഐഡി, നിങ്ങളുടെ പ്രദർശന നാമം, ഗെയിം സ്റ്റാറ്റിസ്റ്റിക്സ്, സുഹൃത്തുക്കൾ, ബ്ലോക്ക് ചെയ്ത കളിക്കാർ, ചിപ്സ്, കോസ്മെറ്റിക്സ്, ഡെയിലി സമ്മാന നില, പകിട സത്യസന്ധത ചരിത്രം, വാങ്ങൽ രേഖകൾ എന്നിവ ഞങ്ങൾ സൂക്ഷിക്കുന്നു.",
  "If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.":
    "നിങ്ങൾ ഇമെയിൽ ചേർക്കുകയോ Google അല്ലെങ്കിൽ Microsoft സൈൻ-ഇൻ ഉപയോഗിക്കുകയോ ചെയ്താൽ, നിങ്ങളുടെ ഇമെയിൽ വിലാസവും പാസ്‌വേഡിന്റെ വൺ-വേ ഹാഷോ നിങ്ങളുടെ Google അല്ലെങ്കിൽ Microsoft അക്കൗണ്ട് ഐഡിയോ ഞങ്ങൾ സൂക്ഷിക്കും. ഗെയിം നടക്കുമ്പോൾ ടേബിൾ ചാറ്റും സുരക്ഷയ്ക്കായി മോഡറേഷൻ റിപ്പോർട്ടുകളും ഞങ്ങൾ സൂക്ഷിക്കും. നിങ്ങളുടെ യഥാർത്ഥ പേര്, ഫോൺ നമ്പർ, കാർഡ് വിവരങ്ങൾ എന്നിവ ഞങ്ങൾ ശേഖരിക്കുന്നില്ല.",
  "Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.":
    "ഗെയിം നടത്താനും കളി ന്യായമായി നിലനിർത്താനും ദുരുപയോഗം കൈകാര്യം ചെയ്യാനും മാത്രമാണ് ഡാറ്റ ഉപയോഗിക്കുന്നത്. വ്യക്തിഗത ഡാറ്റ ഞങ്ങൾ വിൽക്കുന്നില്ല. സുഹൃത്ത് ലിസ്റ്റിലുള്ള ആളുകളെ എപ്പോൾ വേണമെങ്കിലും നീക്കാം, ഈ സ്ക്രീനിൽ നിന്ന് നിങ്ങളുടെ മുഴുവൻ അക്കൗണ്ടും ഇല്ലാതാക്കാം.",
  "Questions about your data can be sent to": "നിങ്ങളുടെ ഡാറ്റയെക്കുറിച്ചുള്ള ചോദ്യങ്ങൾ അയയ്ക്കാം:",
  "the support contact listed in the app": "ആപ്പിൽ നൽകിയിട്ടുള്ള സപ്പോർട്ട് കോൺടാക്റ്റ്",
  "This is a play-chips-only game.":
    "ഇത് കളി ചിപ്സ് മാത്രമുള്ള ഗെയിമാണ്.",
  "Open the full Privacy Policy": "പൂർണ്ണ സ്വകാര്യതാ നയം തുറക്കുക",
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':"സൗജന്യ കളി ചിപ്സ് മാത്രമുള്ള ഗെയിമാണ് Ludo Lotus. ചിപ്സ്, കോസ്മെറ്റിക്സ്, താമര ഉദ്യാനം ഇനങ്ങൾ എന്നിവയ്ക്ക് ക്യാഷ് മൂല്യമില്ല, പണത്തിന് മാറ്റാനും കഴിയില്ല. നിങ്ങൾക്ക് അതിഥിയായി കളിക്കാം, അല്ലെങ്കിൽ പുരോഗതി സൂക്ഷിക്കാൻ ഇമെയിലോ Google സൈൻ-ഇന്നോ Microsoft സൈൻ-ഇന്നോ ചേർക്കാം.",
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':"ന്യായമായി കളിക്കുക. ബോട്ടുകൾ, സ്ക്രിപ്റ്റുകൾ, ടേബിളുകൾ ചൂഷണം ചെയ്യാനുള്ള ഒന്നിലധികം അക്കൗണ്ടുകൾ, ദുരുപയോഗപരമായ ചാറ്റ് എന്നിവ ഉപയോഗിക്കരുത്. നിയമങ്ങൾ ലംഘിക്കുന്ന കളിക്കാരെ ഞങ്ങൾ നീക്കിയേക്കാം. ടൈംഔട്ടുകളും വിച്ഛേദനങ്ങളും ഗെയിം നിയമങ്ങൾ പ്രകാരമാണ്: ആവർത്തിച്ചുള്ള ടൈംഔട്ടുകൾക്ക് ശേഷമോ റീകണക്ട് സമയം കഴിഞ്ഞതിന് ശേഷമോ ഒരു ബോട്ട് സീറ്റ് പൂർത്തിയാക്കും, എൻട്രി സമ്മാന നിധിയിൽ തന്നെ നിൽക്കും.",
  "Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.":
    "പകിട ഉരുട്ടലുകൾ കമ്മിറ്റ് ചെയ്ത സെർവർ സീഡും പൊതുവായ ക്ലയന്റ് സീഡും ഉപയോഗിക്കുന്നു. കഴിഞ്ഞ എല്ലാ ഉരുട്ടലുകളും പകിട സത്യസന്ധതയിൽ പരിശോധിക്കാം. തടസ്സമില്ലാത്ത സേവനത്തിന്റെയോ പ്രത്യേക ഫലത്തിന്റെയോ ഉറപ്പില്ലാതെ ഗെയിം ഉള്ളതുപോലെ നൽകുന്നു.",
  "Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.":
    "ചിപ് പാക്ക് വിലകളും പേയ്മെന്റ് രീതിയും പണമടയ്ക്കുന്നതിന് മുൻപ് കാണിക്കും. നിയമം റീഫണ്ട് ആവശ്യപ്പെട്ടാൽ ഒഴികെ, ചിപ്സ്, കോസ്മെറ്റിക്സ് വാങ്ങലുകൾ അന്തിമമാണ്. കോസ്മെറ്റിക്സിന് ക്യാഷ് മൂല്യമില്ല.",
  "We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to":
    "ഈ നിയമങ്ങൾ ലംഘിക്കുന്ന അക്കൗണ്ടുകൾ ഞങ്ങൾ സസ്പെൻഡ് ചെയ്തേക്കാം. സസ്പെൻഡ് ചെയ്ത കളിക്കാരന് ടേബിളുകളിൽ ചേരാനോ ചാറ്റ് ഉപയോഗിക്കാനോ കഴിയില്ല. ചോദ്യങ്ങൾ അയയ്ക്കാം:",
  "Open the full Terms of Use": "പൂർണ്ണ ഉപയോഗ നിബന്ധനകൾ തുറക്കുക",

  "DELETE ACCOUNT": "അക്കൗണ്ട് ഇല്ലാതാക്കുക",
  "Delete this account?": "ഈ അക്കൗണ്ട് ഇല്ലാതാക്കണോ?",
  "This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.":
    "ഇത് നിങ്ങളുടെ പ്രൊഫൈൽ, സ്റ്റാറ്റിസ്റ്റിക്സ്, ചിപ്സ്, കോസ്മെറ്റിക്സ്, സുഹൃത്തുക്കൾ, ബ്ലോക്ക് ലിസ്റ്റ്, സൈൻ-ഇൻ വിവരങ്ങൾ, വാങ്ങൽ ചരിത്രം എന്നിവ മായ്ക്കും. ഇത് പഴയപടിയാക്കാനാകില്ല. നിങ്ങൾ ഏതെങ്കിലും ഗെയിമിലോ റൂമിലോ ആണെങ്കിൽ നിങ്ങളുടെ സീറ്റ് ഒരു ബോട്ടിന് കൈമാറും.",
  "Keep account": "അക്കൗണ്ട് സൂക്ഷിക്കുക",
  "Deleting…": "ഇല്ലാതാക്കുന്നു…",
  "Delete for good": "ശാശ്വതമായി ഇല്ലാതാക്കുക",
  "ACCOUNT RECOVERY": "അക്കൗണ്ട് വീണ്ടെടുക്കൽ",
  "Back up this account": "ഈ അക്കൗണ്ട് ബാക്കപ്പ് ചെയ്യുക",
  "A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.":
    "മറ്റൊരു ഉപകരണത്തിൽ ഈ പ്രൊഫൈൽ തുറക്കാൻ റിക്കവറി കോഡ് നിങ്ങളെ സഹായിക്കും. ഇത് രഹസ്യമായി സൂക്ഷിക്കുക: കോഡുള്ള ആർക്കും ഈ അക്കൗണ്ട് ഏറ്റെടുക്കാം. പുതിയ കോഡ് സൃഷ്ടിച്ചാൽ പഴയത് മാറ്റപ്പെടും.",
  "Write this code down now. It is not shown again. Restoring the account signs out the old device.":
    "ഈ കോഡ് ഇപ്പോൾ എഴുതി വയ്ക്കുക. ഇത് വീണ്ടും കാണിക്കില്ല. അക്കൗണ്ട് വീണ്ടെടുക്കുമ്പോൾ പഴയ ഉപകരണം സൈൻ ഔട്ട് ആകും.",
  "Copy code": "കോഡ് കോപ്പി ചെയ്യുക",
  "Creating…": "സൃഷ്ടിക്കുന്നു…",
  "Replace code": "കോഡ് മാറ്റുക",
  "Create code": "കോഡ് സൃഷ്ടിക്കുക",
  "RESTORE ACCOUNT": "അക്കൗണ്ട് വീണ്ടെടുക്കുക",
  "Move an account to this device": "ഒരു അക്കൗണ്ട് ഈ ഉപകരണത്തിലേക്ക് മാറ്റുക",
  "Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.":
    "നിങ്ങളുടെ മറ്റൊരു ഉപകരണത്തിലെ റിക്കവറി കോഡ് നൽകുക. ഈ ഉപകരണം ആ പ്രൊഫൈലിലേക്ക് മാറും, പഴയ ഉപകരണം സൈൻ ഔട്ട് ആയി പുതിയ അതിഥിയായി തുടങ്ങും.",
  "Recovery code": "റിക്കവറി കോഡ്",
  "Restoring…": "വീണ്ടെടുക്കുന്നു…",

  "Create your account": "നിങ്ങളുടെ അക്കൗണ്ട് സൃഷ്ടിക്കുക",
  "Welcome back": "വീണ്ടും സ്വാഗതം",
  "Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.":
    "ഏത് ഇമെയിൽ വിലാസവും പാസ്‌വേഡും ഉപയോഗിച്ച് നിങ്ങളുടെ ചിപ്സും ലെവലും സുഹൃത്തുക്കളും ഏത് ഉപകരണത്തിലും സൂക്ഷിക്കുക. നിങ്ങളുടെ അതിഥി പുരോഗതി നിങ്ങളോടൊപ്പം മാറും.",
  "Sign in with your email and password to open your account on this device.":
    "ഈ ഉപകരണത്തിൽ അക്കൗണ്ട് തുറക്കാൻ ഇമെയിലും പാസ്‌വേഡും ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യുക.",
  "Account option": "അക്കൗണ്ട് ഓപ്ഷൻ",
  "Create account": "അക്കൗണ്ട് സൃഷ്ടിക്കുക",
  "Sign in": "സൈൻ ഇൻ",
  "Continue with Google": "Google ഉപയോഗിച്ച് തുടരുക",
  "Google sign-in is not available on this server yet.":
    "ഈ സെർവറിൽ Google സൈൻ-ഇൻ ഇതുവരെ ലഭ്യമല്ല.",
  "Continue with Microsoft": "Microsoft ഉപയോഗിച്ച് തുടരുക",
  "Microsoft sign-in is not available on this server yet. Email works with every provider.":
    "ഈ സെർവറിൽ Microsoft സൈൻ-ഇൻ ഇതുവരെ ലഭ്യമല്ല. എല്ലാ പ്രൊവൈഡറുകളിലും ഇമെയിൽ പ്രവർത്തിക്കും.",
  "or use any email address": "അല്ലെങ്കിൽ ഏത് ഇമെയിൽ വിലാസവും ഉപയോഗിക്കുക",
  "Email address": "ഇമെയിൽ വിലാസം",
  "Password": "പാസ്‌വേഡ്",
  "At least 8 characters": "കുറഞ്ഞത് 8 അക്ഷരങ്ങൾ",
  "Your password": "നിങ്ങളുടെ പാസ്‌വേഡ്",
  "Hide password": "പാസ്‌വേഡ് മറയ്ക്കുക",
  "Show password": "പാസ്‌വേഡ് കാണിക്കുക",
  "Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.":
    "ഏത് ഇമെയിൽ പ്രൊവൈഡറിലും പ്രവർത്തിക്കും. കുറഞ്ഞത് 8 അക്ഷരങ്ങളും മറ്റെവിടെയും ഉപയോഗിക്കാത്ത പാസ്‌വേഡും ഉപയോഗിക്കുക.",
  "Please wait…": "കാത്തിരിക്കുക…",
  "Not now": "ഇപ്പോൾ വേണ്ട",
  "By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.":
    "തുടരുന്നതിലൂടെ പ്രൊഫൈലിലുള്ള ഉപയോഗ നിബന്ധനകളും സ്വകാര്യതാ നയവും നിങ്ങൾ അംഗീകരിക്കുന്നു. സൈൻ-ഇന്നിനും അക്കൗണ്ട് പിന്തുണയ്ക്കും മാത്രമാണ് ഞങ്ങൾ നിങ്ങളുടെ ഇമെയിൽ ഉപയോഗിക്കുന്നത്.",
  "DISPLAY NAME": "പ്രദർശന നാമം",
  "What should the table call you?": "ടേബിൾ നിങ്ങളെ എന്ത് വിളിക്കണം?",
  "Display name": "പ്രദർശന നാമം",
  "Your name": "നിങ്ങളുടെ പേര്",
  "2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.":
    "2–16 അക്ഷരങ്ങൾ. അക്ഷരങ്ങൾ, അക്കങ്ങൾ, സ്പേസുകൾ, ലളിതമായ ചിഹ്നങ്ങൾ. അപമാനകരമായ വാക്കുകളോ കോൺടാക്റ്റ് വിവരങ്ങളോ പാടില്ല.",
  "Saving…": "സേവ് ചെയ്യുന്നു…",
  "Save name": "പേര് സേവ് ചെയ്യുക",

  // Pass and play, bots and notifications
  "Notifications are off.": "അറിയിപ്പുകൾ ഓഫാണ്.",
  "Notifications are on for this device.": "ഈ ഉപകരണത്തിൽ അറിയിപ്പുകൾ ഓണാണ്.",
  "Notifications": "അറിയിപ്പുകൾ",
  "This browser cannot show notifications. On iPhone, add the app to your Home Screen first.": "ഈ ബ്രൗസറിന് അറിയിപ്പുകൾ കാണിക്കാൻ കഴിയില്ല. iPhone-ൽ ആദ്യം ആപ്പ് Home Screen-ലേക്ക് ചേർക്കുക.",
  "Notifications are blocked. Allow them in your browser settings for this site.": "അറിയിപ്പുകൾ തടഞ്ഞിരിക്കുന്നു. ഈ സൈറ്റിനായി ബ്രൗസർ ക്രമീകരണങ്ങളിൽ അവ അനുവദിക്കുക.",
  "On for this device: your turn, friend requests and friends online.": "ഈ ഉപകരണത്തിൽ ഓൺ: നിങ്ങളുടെ ഊഴം, ഫ്രണ്ട് റിക്വസ്റ്റുകൾ, സുഹൃത്തുക്കൾ ഓൺലൈനാകുമ്പോൾ.",
  "Get alerts for your turn, friend requests and when friends come online.": "നിങ്ങളുടെ ഊഴം, ഫ്രണ്ട് റിക്വസ്റ്റുകൾ, സുഹൃത്തുക്കൾ ഓൺലൈനാകുന്നത് എന്നിവയ്ക്ക് അറിയിപ്പ് നേടുക.",
  "This browser cannot show notifications.": "ഈ ബ്രൗസറിന് അറിയിപ്പുകൾ കാണിക്കാൻ കഴിയില്ല.",
  "Notifications are blocked in your browser settings.": "ബ്രൗസർ ക്രമീകരണങ്ങളിൽ അറിയിപ്പുകൾ തടഞ്ഞിരിക്കുന്നു.",
  "Notifications were not allowed.": "അറിയിപ്പുകൾ അനുവദിച്ചില്ല.",
  "Notifications are not available right now.": "അറിയിപ്പുകൾ ഇപ്പോൾ ലഭ്യമല്ല.",
  "Notifications are not ready yet. Reload the app and try again.": "അറിയിപ്പുകൾ ഇതുവരെ തയ്യാറായിട്ടില്ല. ആപ്പ് റീലോഡ് ചെയ്ത് വീണ്ടും ശ്രമിക്കുക.",
  "Could not turn on notifications.": "അറിയിപ്പുകൾ ഓണാക്കാനായില്ല.",
  "Send test notification": "ടെസ്റ്റ് അറിയിപ്പ് അയയ്ക്കുക",
  "Test notification sent. Check your device.": "ടെസ്റ്റ് അറിയിപ്പ് അയച്ചു. നിങ്ങളുടെ ഉപകരണം പരിശോധിക്കുക.",
  "Turn on notifications on this device first.": "ആദ്യം ഈ ഉപകരണത്തിൽ അറിയിപ്പുകൾ ഓണാക്കുക.",
  "Could not send the test notification.": "ടെസ്റ്റ് അറിയിപ്പ് അയയ്ക്കാനായില്ല.",
};

export default dict;
