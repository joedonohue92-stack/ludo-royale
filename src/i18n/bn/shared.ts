import type { Dict } from '../types';

/** Catalog names and descriptions, text safety messages and fair-dice errors (Bengali). */
const dict: Dict = {
  // Tables
  Flamingo: 'ফ্ল্যামিঙ্গো',
  'Small bets. Quick games.': 'ছোট বাজি। দ্রুত খেলা।',
  'Lucky 7': 'লাকি ৭',
  'Raise the stakes a little': 'বাজি একটু বাড়ান',
  Jackpot: 'জ্যাকপট',
  'Bigger pots, brighter play': 'বড় পট, আরও জমজমাট খেলা',
  'High Roller': 'হাই রোলার',
  'For bold players': 'সাহসী খেলোয়াড়দের জন্য',
  'Royal Flush': 'রয়্যাল ফ্লাশ',
  'For seasoned players': 'অভিজ্ঞ খেলোয়াড়দের জন্য',
  'Vegas Legend': 'ভেগাস লেজেন্ড',
  'The top table in the house': 'ঘরের সবচেয়ে বড় টেবিল',

  // Chip packs
  'Lucky Pair': 'লাকি পেয়ার',
  'A quick top-up for the Flamingo table.': 'ফ্ল্যামিঙ্গো টেবিলের জন্য দ্রুত টপ-আপ।',
  'Lucky Stack': 'লাকি স্ট্যাক',
  'Room for a few big nights.': 'কয়েকটি বড় রাতের জন্য যথেষ্ট।',
  'Velvet Hand': 'ভেলভেট হ্যান্ড',
  'A warm seat at the Lucky 7 table.': 'লাকি ৭ টেবিলে একটি উষ্ণ আসন।',
  Popular: 'জনপ্রিয়',
  'Gold Rush': 'গোল্ড রাশ',
  'Chips for Jackpot and above.': 'জ্যাকপট ও তার উপরের টেবিলের জন্য চিপস।',
  'Royal Vault': 'রয়্যাল ভল্ট',
  'Opens the Vault collection for good.': 'ভল্ট কালেকশন সবসময়ের জন্য খুলে দেয়।',
  'High-Roller Chest': 'হাই-রোলার চেস্ট',
  'Serious chips for serious style.': 'গম্ভীর স্টাইলের জন্য গম্ভীর চিপস।',
  'The biggest stack in the house.': 'ঘরের সবচেয়ে বড় স্ট্যাক।',
  'Best value': 'সেরা দাম',
  '3 Mega Spins': '৩ মেগা স্পিন',

  // Rarity
  Starter: 'স্টার্টার',
  Classic: 'ক্লাসিক',
  Rare: 'রেয়ার',
  Epic: 'এপিক',
  Vault: 'ভল্ট',

  // Avatars
  'Lucky Ace': 'লাকি এস',
  'The house table’s favourite host.': 'হাউস টেবিলের প্রিয় হোস্ট।',
  'Golden Tycoon': 'গোল্ডেন টাইকুন',
  'Old money. New tricks.': 'পুরনো টাকা। নতুন কৌশল।',
  'Never bluffs. Rarely loses.': 'কখনো ব্লাফ করে না। খুব কমই হারে।',
  'Velvet VIP': 'ভেলভেট ভিআইপি',
  'A level 3 reward for the chosen few.': 'বাছাই করা কয়েকজনের জন্য লেভেল ৩-এর পুরস্কার।',
  'Mr. Lucky': 'মিস্টার লাকি',
  'Tips his hat at level 5.': 'লেভেল ৫-এ টুপি নাড়ে।',
  'Diamond Duchess': 'ডায়মন্ড ডাচেস',
  'A Vault-exclusive portrait in ivory and ice.': 'আইভরি ও বরফের রঙে ভল্ট-এক্সক্লুসিভ পোর্ট্রেট।',
  'Roulette Rose': 'রুলেট রোজ',
  'A lucky rose from Paris.': 'প্যারিস থেকে আসা এক ভাগ্যবান গোলাপ।',
  'Rani of Hearts': 'রানি অব হার্টস',
  'A queen of hearts in silk and gold.': 'রেশম ও সোনায় সাজা হৃদয়ের রানি।',
  'Maharaja Gold': 'মহারাজা গোল্ড',
  'A royal host in saffron and gold.': 'জাফরান ও সোনালি রঙে এক রাজকীয় আয়োজক।',
  'Jade Empress': 'জেড এমপ্রেস',
  'Calm, clever and dressed in jade.': 'শান্ত, চতুর এবং জেড রঙের পোশাকে।',
  'Golden Dragon': 'গোল্ডেন ড্রাগন',
  'Brings dragon luck to the table.': 'টেবিলে ড্রাগনের ভাগ্য নিয়ে আসে।',
  'Queen Amara': 'কুইন আমারা',
  'A radiant queen in gold and colour.': 'সোনা ও রঙে উজ্জ্বল এক রানি।',
  'Prince Kwame': 'প্রিন্স কোয়ামে',
  'A crown prince with a golden smile.': 'সোনালি হাসির এক যুবরাজ।',
  'Fiesta Rosa': 'ফিয়েস্তা রোসা',
  'A dancer in red and gold.': 'লাল ও সোনালি রঙে এক নর্তকী।',
  'Don Fuego': 'ডন ফুয়েগো',
  'A smiling charro in gold and red.': 'সোনালি ও লাল রঙে হাসিমুখ এক ঘোড়সওয়ার।',

  // Dice
  'Casino Ivory': 'ক্যাসিনো আইভরি',
  'The classic die every table knows.': 'প্রতিটি টেবিলের চেনা ক্লাসিক পাশা।',
  'Ruby Pips': 'রুবি পিপস',
  'Deep red lacquer with warm gold pips.': 'উষ্ণ সোনালি পিপসহ গাঢ় লাল ল্যাকার।',
  '24K Roller': '২৪কে রোলার',
  'A solid-gold look for bold calls.': 'সাহসী ডাকের জন্য একদম সোনার লুক।',
  'Neon Nights': 'নিয়ন নাইটস',
  'Level 4 unlock. Electric cyan on midnight.': 'লেভেল ৪-এ খোলে। মাঝরাতের গাঢ় নীলের উপর বিদ্যুৎ-সিয়ান।',
  'Celestial Roll': 'সেলেস্টিয়াল রোল',
  'A Vault-exclusive die cut from the night sky.': 'রাতের আকাশ থেকে কাটা ভল্ট-এক্সক্লুসিভ পাশা।',

  // Boards
  'Emerald Classic': 'এমেরাল্ড ক্লাসিক',
  'The house table. Green felt, ivory squares, brass rail and classic pawns.':
    'হাউস টেবিল। সবুজ ফেল্ট, আইভরি ঘর, পিতলের রেল আর ক্লাসিক গুটি।',
  'Royal Velvet': 'রয়্যাল ভেলভেট',
  'Level 2 unlock. A burgundy velvet palace with pink damask squares and chess-style court pieces.':
    'লেভেল ২-এ খোলে। গোলাপি ডামাস্ক ঘর আর দাবা-ধাঁচের রাজদরবারের গুটিসহ বারগান্ডি ভেলভেট প্রাসাদ।',
  'Gilded Gala': 'গিল্ডেড গালা',
  'A black and gold art-deco ballroom. Gold-leaf squares, fan-ray frame and deco gem pieces.':
    'কালো ও সোনালি আর্ট-ডেকো বলরুম। সোনার পাতের ঘর, পাখার মতো রশ্মির ফ্রেম আর ডেকো রত্নের গুটি।',
  'Midnight High': 'মিডনাইট হাই',
  'A neon nightclub table. Electric cyan grid, hot pink glow and glowing orb pieces.':
    'নিয়ন নাইটক্লাব টেবিল। বিদ্যুৎ-সিয়ান গ্রিড, গরম গোলাপি আভা আর জ্বলজ্বলে অর্বের গুটি।',
  'Diamond Empire': 'ডায়মন্ড এম্পায়ার',
  'Vault-exclusive. An icy crystal palace of glacier blue, pearl and amethyst with crystal shard pieces.':
    'ভল্ট-এক্সক্লুসিভ। গ্লেসিয়ার নীল, মুক্তা আর অ্যামেথিস্টে সাজানো বরফের স্ফটিক প্রাসাদ, সাথে ক্রিস্টাল শার্ডের গুটি।',

  // Table emoji labels
  Laugh: 'হাসি',
  Cool: 'কুল',
  Shock: 'চমক',
  Angry: 'রাগ',
  Sad: 'দুঃখ',
  Love: 'ভালোবাসা',
  Thinking: 'ভাবছি',
  Sleepy: 'ঘুম',
  'Good game': 'ভালো খেলা',
  Lucky: 'ভাগ্যবান',
  'Roll it': 'পাশা ফেলুন',
  'Wild card': 'ওয়াইল্ড কার্ড',
  'Big win': 'বড় জয়',
  'High roller': 'হাই রোলার',
  Diamond: 'হীরা',
  Cheers: 'চিয়ার্স',
  Party: 'পার্টি',
  Desert: 'মরুভূমি',
  Howdy: 'হ্যালো',
  'Rock on': 'রক অন',

  // Display name and chat checks
  'Use 2–16 letters, numbers, spaces or simple punctuation.':
    '২–১৬টি অক্ষর, সংখ্যা, স্পেস বা সাধারণ চিহ্ন ব্যবহার করুন।',
  'Choose a display name without offensive words.': 'আপত্তিকর শব্দ ছাড়া একটি প্রদর্শন নাম বাছুন।',
  'Do not use contact details or links in your display name.':
    'প্রদর্শন নামে যোগাযোগের তথ্য বা লিঙ্ক ব্যবহার করবেন না।',
  'Write a message first.': 'আগে একটি বার্তা লিখুন।',
  'Please keep chat friendly. Offensive words are not allowed.':
    'চ্যাট বন্ধুত্বপূর্ণ রাখুন। আপত্তিকর শব্দ অনুমোদিত নয়।',
  'Do not share contact details in chat (email, phone, social handles or links).':
    'চ্যাটে যোগাযোগের তথ্য শেয়ার করবেন না (ইমেল, ফোন, সোশ্যাল হ্যান্ডেল বা লিঙ্ক)।',

  // Fair-dice helpers
  'Seed must be valid hexadecimal.': 'সিড অবশ্যই বৈধ হেক্সাডেসিমাল হতে হবে।',
  'Game ID and client seed are required.': 'গেম আইডি এবং ক্লায়েন্ট সিড আবশ্যক।',
  'Roll number must be 1 or higher.': 'পাশার নম্বর ১ বা তার বেশি হতে হবে।',
  'Could not derive a die from these seeds.': 'এই সিডগুলো থেকে পাশার মান বের করা যায়নি।'
};

export default dict;
