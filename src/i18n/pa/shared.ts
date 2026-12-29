import type { Dict } from '../types';

/** Catalog names and descriptions, text safety messages and fair-dice errors (Punjabi). */
const dict: Dict = {
  // Tables
  'Lotus bloom': 'ਕਮਲ ਦਾੱਕੀ 7',
  'Lotus': 'ਕਮਲ',
  'High Bloom': 'ਹਾਈ ਬਲੂ਼',
  'Thousand Petals': 'ਹਜ਼ਾਰ ਪੰਖੜੀਆਂ',

  // Chip packs
  'Seed': 'ਬੀਜ',
  'A quick top-up for the Petal table.': 'ਪੰਖੜੀ ਟੇਬਲ ਲਈ ਝਟਪਟ ਟਾਪ ਸਟੈਕ',
  'Room for a few big nights.': 'ਕੁਝ ਵੱਡੀਆਂ ਰਾਤਾਂ ਲਈ ਕ ਹੈਂਡ',
  'Chips for Bud and Bloom tables.': 'ਕਲੀ ਅਤੇ ਫੁੱਲ ਟੇਬਲਾਂ ਲਈ ਚਿਪਸ।',
  Popular: 'ਪ੍ਡ ਰਸ਼',
  'Chips for Blue Lotus and above.': 'ਨੀਲਾ ਕਮਲ ਅਤੇ ਉੱਪਰਲੇ ਟੇਬਲਾਂ ਲਈ  ਵੌਲਟ',
  'Opens the Lotus Garden collection for good.': 'ਕਮਲ ਬਾਗ਼ ਕਲੈਕਸ਼ਨ ਹਮੇਸ਼ਾ ਲਈ ਖੋਲ੍ਹਦ ਚੈਸਟ',
  'Serious chips for serious style.': 'ਗੰਭੀਰ ਸਟਾਈਲ ਲਈ ਗੰਭੀਰ ਚਿਪਸ।',
  'The largest chip pack.': 'ਸਭ ਤੋਂ ਵੱਡਾ ਚਿਪ ਪੈਕ।',
  'Best value': 'ਸਭ ਤੋਂ ਵਧੀਆ ਮੁੱਲ',
  '3 Mega Spins': '3 ਮੈਗਾ ਸਪਿਨ',

  // Rarity
  Starter: 'ਸ਼ੁਰੂਆਤੀ',
  Classic: 'ਕਲਾਸਿਕ',
  Rare: 'ਦੁਰਲੱਭ',
  Epic: 'ਮਹਾਨ',
  'Lotus Garden': 'ਕਮਲ ਬਾਗ਼',

  // Avatars
  'Lucky Petal': 'ਭਾਗਾਂ ਵਾਲੀ ਪੰਖੜੀ',
  'A lucky charm for the table.': 'ਮੇਜ਼ ਲਈ ਇੱਕ ਭਾਗਾਂ ਵਾਲਾ ਤਾਵੀਜ਼।',
  'Golden Tycoon': 'ਗੋਲਡਨ ਟਾਈਕੂਨ',
  'Old money. New tricks.': 'ਪੁਰਾਣਾ ਪੈਸਾ। ਨਵੀਆਂ ਚਾਲਾਂ।',
  'Never bluffs. Rarely loses.': 'ਕਦੇ ਬਲਫ਼ ਨਹੀਂ ਕਰਦਾ। ਘੱਟ ਹੀ ਹਾਰਦਾ ਹੈ।',
  'Velvet Lotus': 'ਵੈਲਵੇਟ ਕਮਲ',
  'A level 3 reward for the chosen few.': 'ਚੁਣੇ ਹੋਏ ਕੁਝ ਲੋਕਾਂ ਲਈ ਪੱਧਰ 3 ਦਾ ਇਨਾਮ।',
  'Mr. Lucky': 'ਮਿਸਟਰ ਲੱਕੀ',
  'Tips his hat at level 5.': 'ਪੱਧਰ 5 ਤੇ ਟੋਪੀ ਉਤਾਰਦਾ ਹੈ।',
  'Diamond Duchess': 'ਡਾਇਮੰਡ ਡਚੇਸ',
  'A Lotus Garden-exclusive portrait in ivory and ice.': 'ਹਾਥੀ ਦੰਦ ਅਤੇ ਬਰਫ਼ ਦੇ ਰੰਗਾਂ ਵਿੱਚ ਕਮਲ ਬਾਗ਼-ਖਾਸ ਪੋਰਟਰੇਟ।',
  'Lotus Rose': 'ਕਮਲ ਗੁਲਾਬ',
  'A lucky rose from Paris.': 'ਪੈਰਿਸ ਤੋਂ ਆਇਆ ਇੱਕ ਭਾਗਾਂ ਵਾਲਾ ਗੁਲਾਬ।',
  'Rani of Hearts': 'ਰਾਣੀ ਆਫ਼ ਹਾਰਟਸ',
  'A queen of hearts in silk and gold.': 'ਰੇਸ਼ਮ ਅਤੇ ਸੋਨੇ ਵਿੱਚ ਦਿਲਾਂ ਦੀ ਰਾਣੀ।',
  'Maharaja Gold': 'ਮਹਾਰਾਜਾ ਗੋਲਡ',
  'A royal host in saffron and gold.': 'ਕੇਸਰੀ ਅਤੇ ਸੁਨਹਿਰੀ ਰੰਗ ਵਿੱਚ ਸ਼ਾਹੀ ਮੇਜ਼ਬਾਨ।',
  'Jade Empress': 'ਜੇਡ ਐਂਪ੍ਰੈਸ',
  'Calm, clever and dressed in jade.': 'ਸ਼ਾਂਤ, ਚਤੁਰ ਅਤੇ ਜੇਡ ਕੱਪੜਿਆਂ ਵਿੱਚ।',
  'Golden Dragon': 'ਗੋਲਡਨ ਡਰੈਗਨ',
  'Brings dragon luck to the table.': 'ਮੇਜ਼ ਉੱਤੇ ਡਰੈਗਨ ਦੀ ਕਿਸਮਤ ਲਿਆਉਂਦਾ ਹੈ।',
  'Queen Amara': 'ਕਵੀਨ ਅਮਾਰਾ',
  'A radiant queen in gold and colour.': 'ਸੋਨੇ ਅਤੇ ਰੰਗਾਂ ਵਿੱਚ ਚਮਕਦੀ ਰਾਣੀ।',
  'Prince Kwame': 'ਪ੍ਰਿੰਸ ਕਵਾਮੇ',
  'A crown prince with a golden smile.': 'ਸੁਨਹਿਰੀ ਮੁਸਕਾਨ ਵਾਲਾ ਯੁਵਰਾਜ।',
  'Fiesta Rosa': 'ਫ਼ਿਏਸਤਾ ਰੋਸਾ',
  'A dancer in red and gold.': 'ਲਾਲ ਅਤੇ ਸੁਨਹਿਰੀ ਰੰਗ ਵਿੱਚ ਇੱਕ ਨੱਚਣ ਵਾਲੀ।',
  'Don Fuego': 'ਡੌਨ ਫ਼ੁਏਗੋ',
  'A smiling charro in gold and red.': 'ਸੋਨੇ ਅਤੇ ਲਾਲ ਰੰਗ ਵਿੱਚ ਹੱਸਦਾ ਘੋੜਸਵਾਰ।',

  // Dice
  'Lotus Ivory': 'ਕਮਲ ਆਈਵਰੀ',
  'The classic die every table knows.': 'ਕਲਾਸਿਕ ਪਾਸਾ ਜੋ ਹਰ ਟੇਬਲ ਜਾਣਦਾ ਹੈ।',
  'Ruby Pips': 'ਰੂਬੀ ਪਿਪਸ',
  'Deep red lacquer with warm gold pips.': 'ਗਰਮ ਸੁਨਹਿਰੀ ਬਿੰਦੂਆਂ ਵਾਲਾ ਗੂੜ੍ਹਾ ਲਾਲ ਲੈਕਰ।',
  '24K Roller': '24K ਰੋਲਰ',
  'A solid-gold look for bold calls.': 'ਹਿੰਮਤੀ ਫ਼ੈਸਲਿਆਂ ਲਈ ਸ਼ੁੱਧ ਸੋਨੇ ਵਰਗਾ ਰੂਪ।',
  'Neon Nights': 'ਨਿਓਨ ਨਾਈਟਸ',
  'Level 4 unlock. Electric cyan on midnight.': 'ਪੱਧਰ 4 ਤੇ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਅੱਧੀ ਰਾਤ ਦੇ ਉੱਤੇ ਬਿਜਲੀ ਵਰਗਾ ਸਿਆਨ ਰੰਗ।',
  'Celestial Roll': 'ਸੈਲੇਸ਼ੀਅਲ ਰੋਲ',
  'A Lotus Garden-exclusive die cut from the night sky.': 'ਰਾਤ ਦੇ ਅਕਾਸ਼ ਵਿੱਚੋਂ ਕੱਟਿਆ ਕਮਲ ਬਾਗ਼-ਖਾਸ ਪਾਸਾ।',

  // Boards
  'Emerald Classic': 'ਐਮਰਲਡ ਕਲਾਸਿਕ',
  'The classic table. Green felt, ivory squares, brass rail and classic pawns.':'ਕਲਾਸਿਕ ਟੇਬਲ। ਹਰਾ ਫੈਲਟ, ਹਾਥੀ ਦੰਦ ਰੰਗ ਦੇ ਖਾਨੇ, ਪਿੱਤਲ ਦੀ ਰੇਲ ਅਤੇ ਕਲਾਸਿਕ ਮੋਹਰੇ।',
  'Royal Velvet': 'ਰੌਇਲ ਵੈਲਵੇਟ',
  'Level 2 unlock. A burgundy velvet palace with pink damask squares and chess-style court pieces.':
    'ਪੱਧਰ 2 ਤੇ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਗੁਲਾਬੀ ਡੈਮਸਕ ਖਾਨਿਆਂ ਅਤੇ ਸ਼ਤਰੰਜ ਵਰਗੇ ਦਰਬਾਰੀ ਮੋਹਰਿਆਂ ਵਾਲਾ ਬਰਗੰਡੀ ਵੈਲਵੇਟ ਮਹਿਲ।',
  'Gilded Gala': 'ਗਿਲਡੇਡ ਗਾਲਾ',
  'A black and gold art-deco ballroom. Gold-leaf squares, fan-ray frame and deco gem pieces.':
    'ਕਾਲਾ ਅਤੇ ਸੁਨਹਿਰੀ ਆਰਟ-ਡੇਕੋ ਬਾਲਰੂਮ। ਸੋਨੇ ਦੇ ਪੱਤਿਆਂ ਵਾਲੇ ਖਾਨੇ, ਪੱਖੇ ਵਰਗਾ ਫਰੇਮ ਅਤੇ ਡੇਕੋ ਰਤਨ ਮੋਹਰੇ।',
  'Midnight High': 'ਮਿਡਨਾਈਟ ਹਾਈ',
  'A neon nightclub table. Electric cyan grid, hot pink glow and glowing orb pieces.':
    'ਨਿਓਨ ਨਾਈਟਕਲੱਬ ਟੇਬਲ। ਬਿਜਲੀ ਵਰਗਾ ਸਿਆਨ ਗਰਿੱਡ, ਗਰਮ ਗੁਲਾਬੀ ਚਮਕ ਅਤੇ ਚਮਕਦੇ ਗੋਲ ਮੋਹਰੇ।',
  'Diamond Empire': 'ਡਾਇਮੰਡ ਐਂਪਾਇਰ',
  'Lotus Garden-exclusive. An icy crystal palace of glacier blue, pearl and amethyst with crystal shard pieces.':'ਕਮਲ ਬਾਗ਼-ਖਾਸ। ਗਲੇਸ਼ੀਅਰ ਨੀਲੇ, ਮੋਤੀ ਅਤੇ ਜਾਮਨੀ ਰੰਗ ਦਾ ਬਰਫ਼ੀਲਾ ਕ੍ਰਿਸਟਲ ਮਹਿਲ, ਕ੍ਰਿਸਟਲ ਟੁਕੜਿਆਂ ਵਾਲੇ ਮੋਹਰਿਆਂ ਸਮੇਤ।',

  // Table emoji labels
  Laugh: 'ਹਾਸਾ',
  Cool: 'ਕੂਲ',
  Shock: 'ਹੈਰਾਨੀ',
  Angry: 'ਗੁੱਸਾ',
  Sad: 'ਉਦਾਸ',
  Love: 'ਪਿਆਰ',
  Thinking: 'ਸੋਚਦਾ',
  Sleepy: 'ਨੀਂਦ',
  'Good game': 'ਵਧੀਆ ਖੇਡ',
  Lucky: 'ਕਿਸਮਤ',
  'Roll it': 'ਪਾਸਾ ਸੁੱਟੋ',
  'Wild card': 'ਵਾਈਲਡ ਕਾਰਡ',
  'Big win': 'ਵੱਡੀ ਜਿੱਤ',
  'Top bloom': 'ਟਾਪ ਫੁੱਲ',
  Diamond: 'ਹੀਰਾ',
  Cheers: 'ਚੀਅਰਸ',
  Party: 'ਪਾਰਟੀ',
  Desert: 'ਰੇਗਿਸਤਾਨ',
  Howdy: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ',
  'Rock on': 'ਰੌਕ ਆਨ',

  // Display name and chat checks
  'Use 2–16 letters, numbers, spaces or simple punctuation.':
    '2–16 ਅੱਖਰ, ਅੰਕ, ਸਪੇਸ ਜਾਂ ਸਾਧਾਰਨ ਵਿਰਾਮ ਚਿੰਨ੍ਹ ਵਰਤੋ।',
  'Choose a display name without offensive words.': 'ਬਿਨਾਂ ਕਿਸੇ ਅਪਮਾਨਜਨਕ ਸ਼ਬਦ ਦੇ ਡਿਸਪਲੇ ਨਾਮ ਚੁਣੋ।',
  'Do not use contact details or links in your display name.':
    'ਆਪਣੇ ਡਿਸਪਲੇ ਨਾਮ ਵਿੱਚ ਸੰਪਰਕ ਜਾਣਕਾਰੀ ਜਾਂ ਲਿੰਕ ਨਾ ਵਰਤੋ।',
  'Write a message first.': 'ਪਹਿਲਾਂ ਸੁਨੇਹਾ ਲਿਖੋ।',
  'Please keep chat friendly. Offensive words are not allowed.':
    'ਕਿਰਪਾ ਕਰਕੇ ਚੈਟ ਦੋਸਤਾਨਾ ਰੱਖੋ। ਅਪਮਾਨਜਨਕ ਸ਼ਬਦਾਂ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਹੈ।',
  'Do not share contact details in chat (email, phone, social handles or links).':
    'ਚੈਟ ਵਿੱਚ ਸੰਪਰਕ ਜਾਣਕਾਰੀ ਸਾਂਝੀ ਨਾ ਕਰੋ (ਈਮੇਲ, ਫੋਨ, ਸੋਸ਼ਲ ਹੈਂਡਲ ਜਾਂ ਲਿੰਕ)।',

  // Fair-dice helpers
  'Seed must be valid hexadecimal.': 'ਸੀਡ ਵੈਧ ਹੈਕਸਾਡੈਸੀਮਲ ਹੋਣੀ ਚਾਹੀਦੀ ਹੈ।',
  'Game ID and client seed are required.': 'ਖੇਡ ID ਅਤੇ ਕਲਾਇੰਟ ਸੀਡ ਲੋੜੀਂਦੇ ਹਨ।',
  'Roll number must be 1 or higher.': 'ਪਾਸੇ ਦਾ ਨੰਬਰ 1 ਜਾਂ ਵੱਧ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।',
  'Could not derive a die from these seeds.': 'ਇਨ੍ਹਾਂ ਸੀਡਾਂ ਤੋਂ ਪਾਸਾ ਨਹੀਂ ਕੱਢਿਆ ਜਾ ਸਕਿਆ।',
  Petal: 'ਪੰਖੜੀ',
  Bud: 'ਕਲੀ',
  Bloom: 'ਫੁੱਲ',
  'Blue Lotus': 'ਨੀਲਾ ਕਮਲ',
  'Night Lotus': 'ਰਾਤ ਦਾ ਕਮਲ',
  'Golden Lotus': 'ਸੁਨਹਿਰੀ ਕਮਲ',
};

export default dict;
