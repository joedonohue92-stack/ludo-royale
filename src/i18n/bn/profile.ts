import type { Dict } from '../types';

/** Profile screen (Bengali). */
const dict: Dict = {
  'Each player starts with four tokens in their yard.':
    'প্রতিটি খেলোয়াড় তার ইয়ার্ডে চারটি গুটি নিয়ে শুরু করে।',
  'Roll a 6 to move a token onto your coloured start square.':
    'পাশায় ৬ উঠলে একটি গুটি আপনার রঙের শুরুর ঘরে আনুন।',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.':
    'পাশার সংখ্যা অনুযায়ী ঘড়ির কাঁটার দিকে এগোন। একই ঘরে একাধিক গুটি থাকতে পারে; কোনো ব্লক নেই।',
  'Land on an opponent on a normal square to send them back to their yard.':
    'সাধারণ ঘরে প্রতিপক্ষের গুটির উপর পড়লে সেটি তার ইয়ার্ডে ফিরে যায়।',
  'Start squares and star squares are safe. No token can be captured there.':
    'শুরুর ঘর ও তারকা চিহ্নিত ঘর নিরাপদ। সেখানে কোনো গুটি ক্যাপচার হয় না।',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.':
    '৬ উঠলে, ক্যাপচার করলে বা গুটি ঘরে পৌঁছালে আরেকবার পাশা গড়ানো যায়। পরপর তিনবার ৬ উঠলে পালা চলে যায়।',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.':
    'পাশা গড়াতে ১০ সেকেন্ড ও চাল বাছতে ১০ সেকেন্ড পান। সময় শেষ হলে খেলা নিজেই চাল দেয়। {max} বার সময় শেষ হলে পরের বার আপনাকে খেলা থেকে বাদ দেওয়া হবে এবং একটি বট দায়িত্ব নেবে। পাস অ্যান্ড প্লে এবং যেখানে একজন মানুষ ও বট থাকে সেখানে পালার কোনো টাইমার নেই।',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':
    'কানেকশন চলে গেলে অটো-প্লে আপনার পালা চালায় এবং ফিরে আসার জন্য আপনার সিট প্রায় ৯০ সেকেন্ড রাখা হয়। সময়ের মধ্যে ফিরে না এলে একটি বট আপনার সিট নেয় এবং আপনার এন্ট্রি পুরস্কার তহবিলেই থেকে যায়।',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':
    'সবার আগে চারটি গুটি ঘরে পৌঁছানো খেলোয়াড় প্রথম স্থান ও পুরস্কার নেয়। দ্বিতীয় খেলোয়াড় ফুরোানো পর্যন্ত খেলা চলে; দ্বিতীয় স্থান তার এন্ট্রি ফি ফেরত পায়।',

  '{name} removed from friends.': 'বন্ধু তালিকা থেকে {name}-কে সরানো হয়েছে।',
  'Could not remove friend.': 'বন্ধু সরানো যায়নি।',
  '{name} is now your friend.': '{name} এখন আপনার বন্ধু।',
  'Request from {name} declined.': '{name}-এর অনুরোধ প্রত্যাখ্যান করা হয়েছে।',
  'Could not answer the friend request.': 'বন্ধুত্বের অনুরোধের উত্তর দেওয়া যায়নি।',
  'Request to {name} cancelled.': '{name}-কে পাঠানো অনুরোধ বাতিল করা হয়েছে।',
  'Could not cancel the request.': 'অনুরোধ বাতিল করা যায়নি।',
  'Could not unblock player.': 'খেলোয়াড় আনব্লক করা যায়নি।',
  '{name} unblocked.': '{name}-কে আনব্লক করা হয়েছে।',
  'Could not create a recovery code.': 'রিকভারি কোড তৈরি করা যায়নি।',
  'Recovery code copied.': 'রিকভারি কোড কপি হয়েছে।',
  'Select the code and copy it by hand.': 'কোডটি বেছে নিয়ে হাতে কপি করুন।',
  'Enter your recovery code.': 'আপনার রিকভারি কোড দিন।',
  'Could not restore that account.': 'সেই অ্যাকাউন্ট ফিরিয়ে আনা যায়নি।',
  'Your data file was downloaded.': 'আপনার ডেটা ফাইল ডাউনলোড হয়েছে।',
  'Could not export your data.': 'আপনার ডেটা এক্সপোর্ট করা যায়নি।',
  'Enter your email address.': 'আপনার ইমেল ঠিকানা দিন।',
  'Use at least 8 characters for your password.': 'পাসওয়ার্ডে কমপক্ষে ৮টি অক্ষর ব্যবহার করুন।',
  'Account created. Your progress is saved.': 'অ্যাকাউন্ট তৈরি হয়েছে। আপনার অগ্রগতি সংরক্ষিত আছে।',
  'Signed in.': 'সাইন ইন হয়েছে।',
  'Could not continue.': 'এগিয়ে যাওয়া যায়নি।',
  'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.':
    'এই সার্ভারে এখনো Google সাইন-ইন চালু হয়নি। GOOGLE_CLIENT_ID ও GOOGLE_CLIENT_SECRET যোগ করুন।',
  'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.':
    'এই সার্ভারে এখনো Microsoft সাইন-ইন চালু হয়নি। MICROSOFT_CLIENT_ID ও MICROSOFT_CLIENT_SECRET যোগ করুন।',
  'Could not start {provider} sign-in.': '{provider} সাইন-ইন শুরু করা যায়নি।',
  'Signed out. You are now playing as a guest.': 'সাইন আউট হয়েছে। এখন আপনি অতিথি হিসেবে খেলছেন।',
  'Could not sign out.': 'সাইন আউট করা যায়নি।',
  'Could not delete your account.': 'আপনার অ্যাকাউন্ট মুছে ফেলা যায়নি।',
  'Display name updated.': 'ডিসপ্লে নাম আপডেট হয়েছে।',
  'Could not update your name.': 'নাম আপডেট করা যায়নি।',

  'Account suspended': 'অ্যাকাউন্ট স্থগিত',
  'You cannot join tables or use chat until': 'আপনি টেবিলে যোগ দিতে বা চ্যাট ব্যবহার করতে পারবেন না এই সময় পর্যন্ত:',
  'Reason: {reason}.': 'কারণ: {reason}।',
  'MEMBER SINCE {date}': 'যোগদান {date}',
  'Change name': 'নাম বদলান',
  'PLAYER LEVEL': 'খেলোয়াড় লেভেল',
  'Top level reached': 'সর্বোচ্চ লেভেলে পৌঁছেছেন',
  '{xp} XP to reach level {level}': 'লেভেল {level}-এ পৌঁছাতে {xp} XP',
  'Next unlock: {name}': 'পরবর্তী আনলক: {name}',
  'Keep rolling to climb the ranks.': 'র‍্যাঙ্কে উঠতে খেলে যান।',
  'Reach level {level} to earn +{amount} chips.': 'লেভেল {level}-এ পৌঁছে +{amount} চিপস পান।',
  'YOUR ACCOUNT': 'আপনার অ্যাকাউন্ট',
  'Signed in': 'সাইন ইন করা',
  'Playing as a guest': 'অতিথি হিসেবে খেলছেন',
  'Google linked': 'Google যুক্ত',
  'Microsoft linked': 'Microsoft যুক্ত',
  'Email + password': 'ইমেল + পাসওয়ার্ড',
  'Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.':
    'যেকোনো ডিভাইসে চিপস, লেভেল ও বন্ধু ধরে রাখতে যেকোনো ইমেল ঠিকানা যোগ করুন। Gmail, Outlook, Yahoo, iCloud ও অন্য সব প্রোভাইডার কাজ করে। আপনার অতিথি অগ্রগতি আপনার সাথেই থাকে।',
  'Signing out…': 'সাইন আউট হচ্ছে…',
  'Sign out': 'সাইন আউট',
  'Create account or sign in': 'অ্যাকাউন্ট তৈরি করুন বা সাইন ইন করুন',
  'Your stats': 'আপনার পরিসংখ্যান',
  'Games played': 'খেলা হয়েছে',
  Wins: 'জয়',
  'Win rate': 'জেতার হার',
  'Chips won': 'জেতা চিপস',
  'Best win streak': 'সেরা জয়ের ধারা',
  'Tokens captured': 'ক্যাপচার করা গুটি',
  'YOUR CIRCLE': 'আপনার সার্কেল',
  Friends: 'বন্ধুরা',
  '{count} added': '{count} জন যোগ হয়েছে',
  'None yet': 'এখনো কেউ নেই',
  'Friend requests': 'বন্ধুত্বের অনুরোধ',
  'Friend requests · {count} waiting': 'বন্ধুত্বের অনুরোধ · {count}টি অপেক্ষমাণ',
  'Level {level} · wants to be your friend': 'লেভেল {level} · আপনার বন্ধু হতে চায়',
  'Accept friend request from {name}': '{name}-এর বন্ধুত্বের অনুরোধ গ্রহণ করুন',
  Accept: 'গ্রহণ',
  'Decline friend request from {name}': '{name}-এর বন্ধুত্বের অনুরোধ প্রত্যাখ্যান করুন',
  Decline: 'প্রত্যাখ্যান',
  'Remove {name} from friends': '{name}-কে বন্ধু তালিকা থেকে সরান',
  'Removing…': 'সরানো হচ্ছে…',
  Remove: 'সরান',
  'No friends yet. Tap a player’s picture at a table, then choose':
    'এখনো কোনো বন্ধু নেই। টেবিলে কোনো খেলোয়াড়ের ছবিতে ট্যাপ করে বেছে নিন',
  'Add friend': 'বন্ধু যোগ করুন',
  'They get a request to accept or decline here.':
    'তারা এখানে গ্রহণ বা প্রত্যাখ্যানের অনুরোধ পাবে।',
  'Sent friend requests': 'পাঠানো বন্ধুত্বের অনুরোধ',
  'Waiting for an answer': 'উত্তরের অপেক্ষায়',
  'Request sent': 'অনুরোধ পাঠানো হয়েছে',
  'Cancel friend request to {name}': '{name}-কে পাঠানো বন্ধুত্বের অনুরোধ বাতিল করুন',
  'Cancelling…': 'বাতিল হচ্ছে…',
  MODERATION: 'মডারেশন',
  'Blocked players': 'ব্লক করা খেলোয়াড়',
  '{count} blocked': '{count} জন ব্লক করা',
  'Chat hidden at your tables': 'আপনার টেবিলে চ্যাট লুকানো',
  'Unblock {name}': '{name}-কে আনব্লক করুন',
  'Unblocking…': 'আনব্লক হচ্ছে…',
  Unblock: 'আনব্লক',
  'YOUR LOOK': 'আপনার লুক',
  'At the table': 'টেবিলে',
  Boutique: 'বুটিক',
  Board: 'বোর্ড',
  Dice: 'পাশা',
  Avatar: 'অবতার',
  'Sound effects': 'সাউন্ড ইফেক্ট',
  'Dice, captures and wins.': 'পাশা, ক্যাপচার ও জয়।',
  'Back up account': 'অ্যাকাউন্ট ব্যাকআপ',
  'Recovery code is set. Create a new one to replace it.':
    'রিকভারি কোড সেট আছে। বদলাতে নতুন একটি তৈরি করুন।',
  'Create a recovery code to open this profile on another device.':
    'অন্য ডিভাইসে এই প্রোফাইল খুলতে একটি রিকভারি কোড তৈরি করুন।',
  'Restore account': 'অ্যাকাউন্ট ফিরিয়ে আনুন',
  'Have a recovery code? Move that account to this device.':
    'রিকভারি কোড আছে? সেই অ্যাকাউন্ট এই ডিভাইসে আনুন।',
  'Download my data': 'আমার ডেটা ডাউনলোড করুন',
  'Preparing your file…': 'আপনার ফাইল তৈরি হচ্ছে…',
  'Get a JSON copy of your profile and game history.':
    'আপনার প্রোফাইল ও খেলার ইতিহাসের JSON কপি নিন।',
  'Dice fairness': 'পাশার স্বচ্ছতা',
  'Reveal seeds and verify every roll from your past games.':
    'সিড প্রকাশ করুন এবং আগের খেলার প্রতিটি রোল যাচাই করুন।',
  'Privacy Policy': 'প্রাইভেসি পলিসি',
  'What we store, why we store it, and how to delete it.':
    'আমরা কী রাখি, কেন রাখি এবং কীভাবে মুছবেন।',
  'Terms of Use': 'ব্যবহারের শর্তাবলি',
  'Free-play rules, fair play and purchase terms.':
    'ফ্রি খেলার নিয়ম, ন্যায্য খেলা ও কেনাকাটার শর্ত।',
  'Play chips only': 'শুধু খেলার চিপস',
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'চিপসের কোনো নগদ মূল্য নেই, নগদে বদলানো যায় না। বোনাস ব্রেকগুলো কখনো খেলায় বাধা দেয় না।',
  'Delete account': 'অ্যাকাউন্ট মুছুন',
  'Erase your profile, stats, friends, sign-in details and purchase history.':
    'আপনার প্রোফাইল, পরিসংখ্যান, বন্ধু, সাইন-ইন তথ্য ও কেনাকাটার ইতিহাস মুছে ফেলুন।',
  'HOUSE RULES': 'হাউস রুলস',
  'How to play': 'কীভাবে খেলবেন',
  'PRIVACY POLICY': 'প্রাইভেসি পলিসি',
  'TERMS OF USE': 'ব্যবহারের শর্তাবলি',

  'Free-play rules and fair play.': 'ফ্রি খেলার নিয়ম ও ন্যায্য খেলা।',
  'Erase your profile, stats, friends and sign-in details.':
    'আপনার প্রোফাইল, পরিসংখ্যান, বন্ধু ও সাইন-ইন তথ্য মুছে ফেলুন।',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.':
    'Ludo Lotus এই ডিভাইসে রাখা অতিথি অ্যাকাউন্ট ব্যবহার করে, অথবা আপনি যোগ করা ইমেল ঠিকানার অ্যাকাউন্ট ব্যবহার করে। আমরা একটি এলোমেলো অ্যাকাউন্ট আইডি, আপনার ডিসপ্লে নাম, খেলার পরিসংখ্যান, বন্ধু, ব্লক করা খেলোয়াড়, চিপস, কসমেটিকস, দৈনিক পুরস্কারের অবস্থা এবং পাশার স্বচ্ছতার ইতিহাস রাখি।',
  'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus ফ্রি, শুধু খেলার চিপসের খেলা। চিপস ও কসমেটিকসের কোনো নগদ মূল্য নেই এবং টাকায় বদলানো যায় না। আপনি অতিথি হিসেবে খেলতে পারেন, অথবা অগ্রগতি রাখতে ইমেল, Google সাইন-ইন বা Microsoft সাইন-ইন যোগ করতে পারেন।',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.':
    'এটি আপনার প্রোফাইল, পরিসংখ্যান, চিপস, কসমেটিকস, বন্ধু, ব্লক তালিকা ও সাইন-ইন তথ্য মুছে দেবে। এটি ফেরানো যায় না। আপনি যে খেলায় আছেন সেখানে আপনার সিট একটি বট পাবে।',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.':
    'Ludo Lotus এই ডিভাইসে রাখা অতিথি অ্যাকাউন্ট ব্যবহার করে, অথবা আপনি যোগ করা ইমেল ঠিকানার অ্যাকাউন্ট ব্যবহার করে। আমরা একটি এলোমেলো অ্যাকাউন্ট আইডি, আপনার ডিসপ্লে নাম, খেলার পরিসংখ্যান, বন্ধু, ব্লক করা খেলোয়াড়, চিপস, কসমেটিকস, দৈনিক পুরস্কারের অবস্থা, পাশার স্বচ্ছতার ইতিহাস এবং কেনাকাটার রেকর্ড রাখি।',
  'If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.':
    'আপনি ইমেল যোগ করলে বা Google বা Microsoft সাইন-ইন ব্যবহার করলে আমরা আপনার ইমেল ঠিকানা এবং আপনার পাসওয়ার্ডের একমুখী হ্যাশ বা আপনার Google/Microsoft অ্যাকাউন্ট আইডিও রাখি। খেলা চলাকালীন টেবিল চ্যাট এবং নিরাপত্তার জন্য মডারেশন রিপোর্টও রাখি। আমরা আপনার আসল নাম, ফোন নম্বর বা কার্ডের তথ্য সংগ্রহ করি না।',
  'Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.':
    'ডেটা শুধু খেলা চালাতে, খেলা ন্যায্য রাখতে ও অপব্যবহার সামলাতে ব্যবহৃত হয়। আমরা ব্যক্তিগত ডেটা বিক্রি করি না। আপনি যেকোনো সময় বন্ধু তালিকার মানুষদের সরাতে পারেন এবং এই স্ক্রিন থেকে পুরো অ্যাকাউন্ট মুছে ফেলতে পারেন।',
  'Questions about your data can be sent to': 'আপনার ডেটা নিয়ে প্রশ্ন পাঠাতে পারেন',
  'the support contact listed in the app': 'অ্যাপে দেওয়া সাপোর্ট ঠিকানায়',
  'This is a play-chips-only game.':
    'এটি শুধু খেলার চিপসের খেলা।',
  'Open the full Privacy Policy': 'পূর্ণ প্রাইভেসি পলিসি খুলুন',
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus ফ্রি, শুধু খেলার চিপসের খেলা। চিপস, কসমেটিকস ও পদ্মবাগানের জিনিসের কোনো নগদ মূল্য নেই এবং টাকায় বদলানো যায় না। আপনি অতিথি হিসেবে খেলতে পারেন, অথবা অগ্রগতি রাখতে ইমেল, Google সাইন-ইন বা Microsoft সাইন-ইন যোগ করতে পারেন।',
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':
    'ন্যায্য খেলুন। বট, স্ক্রিপ্ট, টেবিলের সুযোগ নিতে একাধিক অ্যাকাউন্ট বা অপমানজনক চ্যাট ব্যবহার করবেন না। নিয়ম ভাঙা খেলোয়াড়দের আমরা বাদ দিতে পারি। সময় শেষ হওয়া ও কানেকশন চলে যাওয়া খেলার নিয়মেই আছে: বারবার সময় শেষ হলে বা রিকানেক্টের সময় পার হলে একটি বট সিটটি শেষ করে এবং এন্ট্রি পুরস্কার তহবিলেই থাকে।',
  'Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.':
    'পাশার রোল হয় প্রতিশ্রুত সার্ভার সিড ও প্রকাশ্য ক্লায়েন্ট সিড থেকে। পাশার স্বচ্ছতায় প্রতিটি পুরোনো রোল যাচাই করতে পারেন। খেলাটি যেমন আছে তেমনই দেওয়া, নিরবচ্ছিন্ন সেবা বা কোনো নির্দিষ্ট ফলাফলের নিশ্চয়তা নেই।',
  'Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.':
    'চিপ প্যাকের দাম ও পেমেন্ট পদ্ধতি দেওয়ার আগেই দেখানো হয়। আইন অনুযায়ী ফেরত ছাড়া চিপস ও কসমেটিকসের কেনাকাটা চূড়ান্ত। কসমেটিকসের কোনো নগদ মূল্য নেই।',
  'We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to':
    'নিয়ম ভাঙা অ্যাকাউন্ট আমরা স্থগিত করতে পারি। স্থগিত খেলোয়াড় টেবিলে যোগ দিতে বা চ্যাট ব্যবহার করতে পারে না। প্রশ্ন পাঠান:',
  'Open the full Terms of Use': 'পূর্ণ ব্যবহারের শর্তাবলি খুলুন',

  'DELETE ACCOUNT': 'অ্যাকাউন্ট মুছুন',
  'Delete this account?': 'এই অ্যাকাউন্ট মুছবেন?',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.':
    'এটি আপনার প্রোফাইল, পরিসংখ্যান, চিপস, কসমেটিকস, বন্ধু, ব্লক তালিকা, সাইন-ইন তথ্য ও কেনাকাটার ইতিহাস মুছে দেবে। এটি ফেরানো যায় না। আপনি যে খেলা বা রুমে আছেন সেখানে আপনার সিট একটি বট পাবে।',
  'Keep account': 'অ্যাকাউন্ট রাখুন',
  'Deleting…': 'মুছে ফেলা হচ্ছে…',
  'Delete for good': 'স্থায়ীভাবে মুছুন',
  'ACCOUNT RECOVERY': 'অ্যাকাউন্ট রিকভারি',
  'Back up this account': 'এই অ্যাকাউন্টের ব্যাকআপ নিন',
  'A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.':
    'রিকভারি কোড দিয়ে অন্য ডিভাইসে এই প্রোফাইল খোলা যায়। এটি গোপন রাখুন: কোড যার কাছে আছে সে এই অ্যাকাউন্ট নিতে পারে। নতুন কোড বানালে পুরোনো কোড বাতিল হয়।',
  'Write this code down now. It is not shown again. Restoring the account signs out the old device.':
    'এই কোডটি এখনই লিখে রাখুন। এটি আর দেখানো হবে না। অ্যাকাউন্ট ফিরিয়ে আনলে পুরোনো ডিভাইস সাইন আউট হয়ে যায়।',
  'Copy code': 'কোড কপি করুন',
  'Creating…': 'তৈরি হচ্ছে…',
  'Replace code': 'কোড বদলান',
  'Create code': 'কোড তৈরি করুন',
  'RESTORE ACCOUNT': 'অ্যাকাউন্ট ফিরিয়ে আনুন',
  'Move an account to this device': 'একটি অ্যাকাউন্ট এই ডিভাইসে আনুন',
  'Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.':
    'অন্য ডিভাইসের রিকভারি কোড দিন। এই ডিভাইস সেই প্রোফাইলে বদলে যাবে, আর পুরোনো ডিভাইস সাইন আউট হয়ে নতুন অতিথি হিসেবে শুরু হবে।',
  'Recovery code': 'রিকভারি কোড',
  'Restoring…': 'ফিরিয়ে আনা হচ্ছে…',

  'Create your account': 'আপনার অ্যাকাউন্ট তৈরি করুন',
  'Welcome back': 'আবার স্বাগতম',
  'Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.':
    'যেকোনো ইমেল ঠিকানা ও পাসওয়ার্ড দিয়ে যেকোনো ডিভাইসে চিপস, লেভেল ও বন্ধু ধরে রাখুন। আপনার অতিথি অগ্রগতি আপনার সাথেই যায়।',
  'Sign in with your email and password to open your account on this device.':
    'এই ডিভাইসে অ্যাকাউন্ট খুলতে ইমেল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।',
  'Account option': 'অ্যাকাউন্ট বিকল্প',
  'Create account': 'অ্যাকাউন্ট তৈরি করুন',
  'Sign in': 'সাইন ইন',
  'Continue with Google': 'Google দিয়ে চালিয়ে যান',
  'Google sign-in is not available on this server yet.':
    'এই সার্ভারে এখনো Google সাইন-ইন নেই।',
  'Continue with Microsoft': 'Microsoft দিয়ে চালিয়ে যান',
  'Microsoft sign-in is not available on this server yet. Email works with every provider.':
    'এই সার্ভারে এখনো Microsoft সাইন-ইন নেই। ইমেল সব প্রোভাইডারে কাজ করে।',
  'or use any email address': 'অথবা যেকোনো ইমেল ঠিকানা ব্যবহার করুন',
  'Email address': 'ইমেল ঠিকানা',
  Password: 'পাসওয়ার্ড',
  'At least 8 characters': 'কমপক্ষে ৮টি অক্ষর',
  'Your password': 'আপনার পাসওয়ার্ড',
  'Hide password': 'পাসওয়ার্ড লুকান',
  'Show password': 'পাসওয়ার্ড দেখান',
  'Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.':
    'যেকোনো ইমেল প্রোভাইডারে কাজ করে। কমপক্ষে ৮টি অক্ষর ও অন্য কোথাও ব্যবহার না করা পাসওয়ার্ড দিন।',
  'Please wait…': 'অপেক্ষা করুন…',
  'Not now': 'এখন নয়',
  'By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.':
    'এগিয়ে গেলে আপনি প্রোফাইলে থাকা ব্যবহারের শর্তাবলি ও প্রাইভেসি পলিসিতে সম্মত হচ্ছেন। আমরা আপনার ইমেল শুধু সাইন-ইন ও অ্যাকাউন্ট সহায়তার জন্য ব্যবহার করি।',
  'DISPLAY NAME': 'ডিসপ্লে নাম',
  'What should the table call you?': 'টেবিলে আপনাকে কী নামে ডাকবে?',
  'Display name': 'ডিসপ্লে নাম',
  'Your name': 'আপনার নাম',
  '2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.':
    '২–১৬টি অক্ষর। বর্ণ, সংখ্যা, স্পেস ও সাধারণ যতিচিহ্ন। আপত্তিকর শব্দ বা যোগাযোগের তথ্য নয়।',
  'Saving…': 'সংরক্ষণ হচ্ছে…',
  'Save name': 'নাম সংরক্ষণ করুন',
  'Notifications are off.': 'নোটিফিকেশন বন্ধ আছে।',
  'Notifications are on for this device.': 'এই ডিভাইসে নোটিফিকেশন চালু আছে।',
  Notifications: 'নোটিফিকেশন',
  'This browser cannot show notifications. On iPhone, add the app to your Home Screen first.':
    'এই ব্রাউজার নোটিফিকেশন দেখাতে পারে না। iPhone-এ আগে অ্যাপটি হোম স্ক্রিনে যোগ করুন।',
  'Notifications are blocked. Allow them in your browser settings for this site.':
    'নোটিফিকেশন ব্লক করা আছে। এই সাইটের জন্য ব্রাউজার সেটিংসে অনুমতি দিন।',
  'On for this device: your turn, friend requests and friends online.':
    'এই ডিভাইসে চালু: আপনার পালা, বন্ধুত্বের অনুরোধ এবং বন্ধুরা অনলাইনে এলে।',
  'Get alerts for your turn, friend requests and when friends come online.':
    'আপনার পালা, বন্ধুত্বের অনুরোধ এবং বন্ধুরা অনলাইনে এলে জানান পান।',
  'This browser cannot show notifications.': 'এই ব্রাউজার নোটিফিকেশন দেখাতে পারে না।',
  'Notifications are blocked in your browser settings.': 'আপনার ব্রাউজার সেটিংসে নোটিফিকেশন ব্লক করা আছে।',
  'Notifications were not allowed.': 'নোটিফিকেশনের অনুমতি দেওয়া হয়নি।',
  'Notifications are not available right now.': 'এখন নোটিফিকেশন উপলব্ধ নেই।',
  'Notifications are not ready yet. Reload the app and try again.':
    'নোটিফিকেশন এখনো প্রস্তুত নয়। অ্যাপটি রিলোড করে আবার চেষ্টা করুন।',
  'Could not turn on notifications.': 'নোটিফিকেশন চালু করা যায়নি।',
  'Send test notification': 'পরীক্ষামূলক নোটিফিকেশন পাঠান',
  'Test notification sent. Check your device.': 'পরীক্ষামূলক নোটিফিকেশন পাঠানো হয়েছে। আপনার ডিভাইস দেখুন।',
  'Turn on notifications on this device first.': 'আগে এই ডিভাইসে নোটিফিকেশন চালু করুন।',
  'Could not send the test notification.': 'পরীক্ষামূলক নোটিফিকেশন পাঠানো যায়নি।'
};

export default dict;
