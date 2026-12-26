import type { Dict } from '../types';

/** Common server messages shown to players (Bengali). Keys match the server text exactly. */
const server: Dict = {
  'Finish a paid game to earn an ad credit.': 'বিজ্ঞাপন ক্রেডিট পেতে একটি পেইড গেম শেষ করুন।',
  'Your session has expired.': 'আপনার সেশন শেষ হয়ে গেছে।',
  'Your session has expired. Please reload the app.': 'আপনার সেশন শেষ হয়ে গেছে। অ্যাপটি রিলোড করুন।',
  'Too many requests. Please wait a moment.': 'অনেক বেশি অনুরোধ। একটু অপেক্ষা করুন।',
  'Too many actions. Please slow down.': 'অনেক বেশি কাজ। একটু ধীরে করুন।',
  'Finish your current game first.': 'আগে আপনার চলতি খেলা শেষ করুন।',
  'No active game.': 'কোনো চলতি খেলা নেই।',
  'That table does not exist.': 'ওই টেবিল নেই।',
  'That table no longer exists.': 'ওই টেবিল আর নেই।',
  'That table is filling. Try again in a moment.': 'ওই টেবিল ভরে যাচ্ছে। একটু পরে আবার চেষ্টা করুন।',
  'You are not seated at this table.': 'আপনি এই টেবিলে বসে নেই।',
  'It is not your turn.': 'এখন আপনার পালা নয়।',
  'Not enough chips for this table. Top up in the Coin Shop.':
    'এই টেবিলের জন্য পর্যাপ্ত চিপস নেই। কয়েন দোকান থেকে চিপস যোগ করুন।',
  'Not enough chips. Visit the Coin Shop to top up.': 'পর্যাপ্ত চিপস নেই। চিপস যোগ করতে কয়েন দোকানে যান।',
  'One message at a time.': 'একবারে একটি বার্তা।',
  'Profile not found.': 'প্রোফাইল পাওয়া যায়নি।',
  'That account could not be found.': 'ওই অ্যাকাউন্ট পাওয়া যায়নি।',
  'The adverts were not watched in full. Please watch both to the end.':
    'বিজ্ঞাপনগুলো পুরোটা দেখা হয়নি। দুটিই শেষ পর্যন্ত দেখুন।',
  'This ad session has ended. Please start again.': 'এই বিজ্ঞাপন সেশন শেষ হয়ে গেছে। আবার শুরু করুন।',
  'Too many ad sessions. Please wait a moment.': 'অনেক বেশি বিজ্ঞাপন সেশন। একটু অপেক্ষা করুন।',
  'This room is full.': 'এই রুম ভর্তি।',
  'The room is already full.': 'রুমটি ইতিমধ্যে ভর্তি।',
  'Too many open rooms right now. Try again shortly.': 'এখন অনেক বেশি রুম খোলা আছে। একটু পরে আবার চেষ্টা করুন।',
  'Too many rooms created. Please wait a few minutes.': 'অনেক বেশি রুম তৈরি হয়েছে। কয়েক মিনিট অপেক্ষা করুন।',
  'You are not in a room.': 'আপনি কোনো রুমে নেই।',
  'You already earned today’s extra spin. Come back tomorrow.':
    'আপনি আজকের অতিরিক্ত স্পিন পেয়ে গেছেন। কাল আবার আসুন।',
  "You already spun today's wheel. Come back tomorrow.": 'আপনি আজকের চাকা ঘুরিয়ে ফেলেছেন। কাল আবার আসুন।',
  'You reached today’s ad reward limit. Come back tomorrow.':
    'আপনি আজকের বিজ্ঞাপন পুরস্কারের সীমায় পৌঁছে গেছেন। কাল আবার আসুন।',
  'Today’s login reward is already claimed. Come back tomorrow.':
    'আজকের লগইন পুরস্কার নেওয়া হয়ে গেছে। কাল আবার আসুন।',
  'Add a friend or a bot before you start.': 'শুরু করার আগে একজন বন্ধু বা একটি বট যোগ করুন।',
  'Bots cannot be added as friends.': 'বটকে বন্ধু হিসেবে যোগ করা যায় না।',
  'Bots cannot be blocked.': 'বটকে ব্লক করা যায় না।',
  'Choose to accept or decline.': 'গ্রহণ বা প্রত্যাখ্যান বাছুন।',
  'Could not set up the rematch. Try again.': 'রিম্যাচ তৈরি করা যায়নি। আবার চেষ্টা করুন।',
  'Enter a room code.': 'রুম কোড লিখুন।',
  'Enter a valid 16-character recovery code.': '১৬ অক্ষরের বৈধ রিকভারি কোড লিখুন।',
  'Enter a valid email address.': 'বৈধ ইমেল ঠিকানা লিখুন।',
  'Email or password is not correct.': 'ইমেল বা পাসওয়ার্ড সঠিক নয়।',
  'An account already exists for this email. Sign in instead.':
    'এই ইমেলে একটি অ্যাকাউন্ট আগেই আছে। এর বদলে সাইন ইন করুন।',
  'No move is open right now.': 'এখন কোনো চাল খোলা নেই।',
  'Only the host can add bots.': 'শুধু হোস্টই বট যোগ করতে পারে।',
  'Only the host can start the game.': 'শুধু হোস্টই খেলা শুরু করতে পারে।',
  'Pick another player first.': 'আগে অন্য একজন খেলোয়াড় বাছুন।',
  'Please wait a moment before your next purchase.': 'পরের কেনাকাটার আগে একটু অপেক্ষা করুন।',
  'Reconnect before you move.': 'চাল দেওয়ার আগে আবার সংযোগ করুন।',
  'Reconnect before you roll.': 'পাশা ফেলার আগে আবার সংযোগ করুন।',
  'Room not found. Check the code and try again.': 'রুম পাওয়া যায়নি। কোড দেখে আবার চেষ্টা করুন।',
  'That chip pack does not exist.': 'ওই চিপ প্যাক নেই।',
  'That emoji is not available.': 'ওই ইমোজি পাওয়া যাচ্ছে না।',
  'That friend request is no longer available.': 'ওই বন্ধুত্বের অনুরোধ আর নেই।',
  'That game is not active.': 'ওই খেলা চলছে না।',
  'That player is not at your table.': 'ওই খেলোয়াড় আপনার টেবিলে নেই।',
  'That recovery code is not valid.': 'ওই রিকভারি কোড বৈধ নয়।',
  'That token cannot move.': 'ওই গুটি নড়তে পারে না।',
  'This game has ended.': 'এই খেলা শেষ হয়ে গেছে।',
  'This player cannot receive friend requests right now.':
    'এই খেলোয়াড় এখন বন্ধুত্বের অনুরোধ নিতে পারছে না।',
  'Too many account attempts. Please wait a few minutes and try again.':
    'অ্যাকাউন্টে অনেক বেশি চেষ্টা হয়েছে। কয়েক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।',
  'Too many new sessions from this connection. Please try again later.':
    'এই সংযোগ থেকে অনেক বেশি নতুন সেশন। পরে আবার চেষ্টা করুন।',
  'Too many purchases. Please wait before trying again.': 'অনেক বেশি কেনাকাটা। আবার চেষ্টার আগে অপেক্ষা করুন।',
  'Too many reports. Please wait before reporting again.': 'অনেক বেশি রিপোর্ট। আবার রিপোর্ট করার আগে অপেক্ষা করুন।',
  'Too many sign-in attempts. Please wait a few minutes and try again.':
    'অনেক বেশি সাইন-ইন চেষ্টা। কয়েক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।',
  'Too many sign-in attempts. Try again later.': 'অনেক বেশি সাইন-ইন চেষ্টা। পরে আবার চেষ্টা করুন।',
  'Too many sign-in attempts for this email. Please wait a few minutes.':
    'এই ইমেলে অনেক বেশি সাইন-ইন চেষ্টা। কয়েক মিনিট অপেক্ষা করুন।',
  'Too many recovery attempts. Please wait an hour.': 'অনেক বেশি রিকভারি চেষ্টা। এক ঘণ্টা অপেক্ষা করুন।',
  'Too many recovery codes created. Please wait an hour.':
    'অনেক বেশি রিকভারি কোড তৈরি হয়েছে। এক ঘণ্টা অপেক্ষা করুন।',
  'Too many Google sign-in attempts. Please wait a few minutes.':
    'Google সাইন-ইনের অনেক বেশি চেষ্টা। কয়েক মিনিট অপেক্ষা করুন।',
  'Too many Microsoft sign-in attempts. Please wait a few minutes.':
    'Microsoft সাইন-ইনের অনেক বেশি চেষ্টা। কয়েক মিনিট অপেক্ষা করুন।',
  'Google sign-in expired. Please try again.': 'Google সাইন-ইনের সময় শেষ। আবার চেষ্টা করুন।',
  'Microsoft sign-in expired. Please try again.': 'Microsoft সাইন-ইনের সময় শেষ। আবার চেষ্টা করুন।',
  'Unblock this player before adding them as a friend.': 'বন্ধু হিসেবে যোগ করার আগে এই খেলোয়াড়কে আনব্লক করুন।',
  'You already have this item.': 'এই আইটেমটি আপনার কাছে আগেই আছে।',
  'You can add players from your current table.': 'আপনি শুধু আপনার বর্তমান টেবিলের খেলোয়াড়দের যোগ করতে পারেন।',
  'You can only block players from your current table.':
    'আপনি শুধু আপনার বর্তমান টেবিলের খেলোয়াড়দের ব্লক করতে পারেন।',
  'You can only report players from your current table.':
    'আপনি শুধু আপনার বর্তমান টেবিলের খেলোয়াড়দের রিপোর্ট করতে পারেন।',
  'You cannot add yourself.': 'আপনি নিজেকে যোগ করতে পারবেন না।',
  'You cannot block yourself.': 'আপনি নিজেকে ব্লক করতে পারবেন না।',
  'You cannot roll right now.': 'আপনি এখন পাশা ফেলতে পারবেন না।',
  'You have no Mega spins left. Get three more from the Mega Wheel offer.':
    'আপনার আর মেগা স্পিন বাকি নেই। মেগা হুইল অফার থেকে আরও তিনটি নিন।',
  'Your account already has unlimited spins.': 'আপনার অ্যাকাউন্টে আগেই অসীম স্পিন আছে।',
  'This account already has an email. Sign out first to use another email.':
    'এই অ্যাকাউন্টে আগেই একটি ইমেল আছে। অন্য ইমেল ব্যবহার করতে আগে সাইন আউট করুন।',
  'This is already a guest account.': 'এটি আগেই একটি অতিথি অ্যাকাউন্ট।',
  'This item is still locked.': 'এই আইটেমটি এখনও লক করা আছে।',
  'This item cannot be bought with chips.': 'এই আইটেম চিপস দিয়ে কেনা যায় না।',
  'That item is not in the store.': 'ওই আইটেম দোকানে নেই।',
  'That item cannot go in this slot.': 'ওই আইটেম এই স্লটে বসানো যায় না।',
  'The Vault opens after any chip purchase. Buy a chip pack to unlock it.':
    'যেকোনো চিপ কেনার পর ভল্ট খুলে যায়। এটি খুলতে একটি চিপ প্যাক কিনুন।',
  'There are no free seats.': 'কোনো খালি সিট নেই।',
  'You were not in that private game.': 'আপনি ওই প্রাইভেট খেলায় ছিলেন না।',
  'That private game is no longer open for a rematch.':
    'ওই প্রাইভেট খেলা এখন আর রিম্যাচের জন্য খোলা নেই।',
  'This room has an unknown table.': 'এই রুমে একটি অজানা টেবিল আছে।',
  'Unknown item slot.': 'অজানা আইটেম স্লট।',
  'Chip packs are not on sale right now.': 'চিপ প্যাকগুলো এখন বিক্রি হচ্ছে না।',
  'That username is already taken.': 'ওই ইউজারনেম আগেই নেওয়া হয়েছে।',
  'Username or password is not valid.': 'ইউজারনেম বা পাসওয়ার্ড বৈধ নয়।',
  'Invalid purchase request id.': 'কেনার অনুরোধের আইডি বৈধ নয়।',
  'This purchase request was already used for another item.':
    'এই কেনার অনুরোধটি আগেই অন্য একটি আইটেমের জন্য ব্যবহার হয়েছে।',
  'Daily purchase limit reached. Come back tomorrow.': 'দিনের কেনাকাটার সীমা শেষ। কাল আবার আসুন।',
  'Only the host can change bot seats.': 'শুধু হোস্টই বটের সিট বদলাতে পারে।',
  'Start a new pass and play game from the lobby.': 'লবি থেকে নতুন পাস অ্যান্ড প্লে খেলা শুরু করুন।',
  'That notification subscription is not valid.': 'সেই নোটিফিকেশন সাবস্ক্রিপশনটি বৈধ নয়।'
};

export default server;
