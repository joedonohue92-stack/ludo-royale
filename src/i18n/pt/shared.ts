import type { Dict } from '../types';

/** Catalog names and descriptions, text safety messages and fair-dice errors (Brazilian Portuguese). */
const dict: Dict = {
  // Tables
  Flamingo: 'Flamingo',
  'Small bets. Quick games.': 'Apostas pequenas. Partidas rápidas.',
  'Lucky 7': 'Sete da Sorte',
  'Raise the stakes a little': 'Aumente um pouco a aposta',
  Jackpot: 'Jackpot',
  'Bigger pots, brighter play': 'Prêmios maiores, jogo mais animado',
  'High Roller': 'Alto Apostador',
  'For bold players': 'Para jogadores ousados',
  'Royal Flush': 'Sequência Real',
  'For seasoned players': 'Para jogadores experientes',
  'Vegas Legend': 'Lenda de Vegas',
  'The top table in the house': 'A mesa mais alta da casa',

  // Chip packs
  'Lucky Pair': 'Par da Sorte',
  'A quick top-up for the Flamingo table.': 'Uma recarga rápida para a mesa Flamingo.',
  'Lucky Stack': 'Pilha da Sorte',
  'Room for a few big nights.': 'Espaço para grandes noites de jogo.',
  'Velvet Hand': 'Mão de Veludo',
  'A warm seat at the Lucky 7 table.': 'Um lugar aconchegante na mesa Sete da Sorte.',
  Popular: 'Popular',
  'Gold Rush': 'Corrida do Ouro',
  'Chips for Jackpot and above.': 'Fichas para o Jackpot e mesas acima.',
  'Royal Vault': 'Cofre Real',
  'Opens the Vault collection for good.': 'Abre a coleção do Cofre para sempre.',
  'High-Roller Chest': 'Baú do Alto Apostador',
  'Serious chips for serious style.': 'Fichas de verdade para um estilo de verdade.',
  'The biggest stack in the house.': 'A maior pilha da casa.',
  'Best value': 'Melhor oferta',
  '3 Mega Spins': '3 giros Mega',

  // Rarity
  Starter: 'Inicial',
  Classic: 'Clássico',
  Rare: 'Raro',
  Epic: 'Épico',
  Vault: 'Cofre',

  // Avatars
  'Lucky Ace': 'Ás da Sorte',
  'The house table’s favourite host.': 'O anfitrião favorito da mesa da casa.',
  'Golden Tycoon': 'Magnata Dourado',
  'Old money. New tricks.': 'Dinheiro antigo. Truques novos.',
  'Never bluffs. Rarely loses.': 'Nunca blefa. Raramente perde.',
  'Velvet VIP': 'VIP de Veludo',
  'A level 3 reward for the chosen few.': 'Uma recompensa de nível 3 para poucos escolhidos.',
  'Mr. Lucky': 'Sr. Sorte',
  'Tips his hat at level 5.': 'Levanta o chapéu no nível 5.',
  'Diamond Duchess': 'Duquesa de Diamantes',
  'A Vault-exclusive portrait in ivory and ice.': 'Um retrato exclusivo do Cofre em marfim e gelo.',
  'Roulette Rose': 'Rosa da Roleta',
  'A lucky rose from Paris.': 'Uma rosa da sorte vinda de Paris.',
  'Rani of Hearts': 'Rani de Copas',
  'A queen of hearts in silk and gold.': 'Uma rainha de copas em seda e ouro.',
  'Maharaja Gold': 'Marajá de Ouro',
  'A royal host in saffron and gold.': 'Um anfitrião real em açafrão e ouro.',
  'Jade Empress': 'Imperatriz de Jade',
  'Calm, clever and dressed in jade.': 'Calma, esperta e vestida de jade.',
  'Golden Dragon': 'Dragão Dourado',
  'Brings dragon luck to the table.': 'Traz a sorte do dragão para a mesa.',
  'Queen Amara': 'Rainha Amara',
  'A radiant queen in gold and colour.': 'Uma rainha radiante em ouro e cor.',
  'Prince Kwame': 'Príncipe Kwame',
  'A crown prince with a golden smile.': 'Um príncipe herdeiro com um sorriso de ouro.',
  'Fiesta Rosa': 'Fiesta Rosa',
  'A dancer in red and gold.': 'Uma dançarina em vermelho e ouro.',
  'Don Fuego': 'Dom Fuego',
  'A smiling charro in gold and red.': 'Um charro sorridente em ouro e vermelho.',

  // Dice
  'Casino Ivory': 'Marfim de Cassino',
  'The classic die every table knows.': 'O dado clássico que toda mesa conhece.',
  'Ruby Pips': 'Pontos de Rubi',
  'Deep red lacquer with warm gold pips.': 'Laca vermelha intensa com pontos de ouro quente.',
  '24K Roller': '24K Roller',
  'A solid-gold look for bold calls.': 'Um visual de ouro maciço para jogadas ousadas.',
  'Neon Nights': 'Noites de Neon',
  'Level 4 unlock. Electric cyan on midnight.': 'Liberado no nível 4. Ciano elétrico sobre a meia-noite.',
  'Celestial Roll': 'Jogada Celestial',
  'A Vault-exclusive die cut from the night sky.': 'Um dado exclusivo do Cofre cortado do céu noturno.',

  // Boards
  'Emerald Classic': 'Clássico Esmeralda',
  'The house table. Green felt, ivory squares, brass rail and classic pawns.':
    'A mesa da casa. Feltro verde, casas de marfim, trilho de latão e peões clássicos.',
  'Royal Velvet': 'Veludo Real',
  'Level 2 unlock. A burgundy velvet palace with pink damask squares and chess-style court pieces.':
    'Liberado no nível 2. Um palácio de veludo bordô com casas de damasco rosa e peças de corte estilo xadrez.',
  'Gilded Gala': 'Gala Dourada',
  'A black and gold art-deco ballroom. Gold-leaf squares, fan-ray frame and deco gem pieces.':
    'Um salão art déco em preto e ouro. Casas de folha de ouro, moldura de raios em leque e peças de gema art déco.',
  'Midnight High': 'Meia-Noite Alta',
  'A neon nightclub table. Electric cyan grid, hot pink glow and glowing orb pieces.':
    'Uma mesa de boate neon. Grade ciano elétrica, brilho rosa quente e peças de orbe luminoso.',
  'Diamond Empire': 'Império de Diamante',
  'Vault-exclusive. An icy crystal palace of glacier blue, pearl and amethyst with crystal shard pieces.':
    'Exclusivo do Cofre. Um palácio de cristal gelado em azul-glaciar, pérola e ametista com peças de estilhaço de cristal.',

  // Table emoji labels
  Laugh: 'Riso',
  Cool: 'Descolado',
  Shock: 'Choque',
  Angry: 'Raiva',
  Sad: 'Triste',
  Love: 'Amor',
  Thinking: 'Pensando',
  Sleepy: 'Sono',
  'Good game': 'Boa partida',
  Lucky: 'Sorte',
  'Roll it': 'Rola',
  'Wild card': 'Coringa',
  'Big win': 'Grande vitória',
  'High roller': 'Alto apostador',
  Diamond: 'Diamante',
  Cheers: 'Saúde',
  Party: 'Festa',
  Desert: 'Deserto',
  Howdy: 'E aí',
  'Rock on': 'Rock',

  // Display name and chat checks
  'Use 2–16 letters, numbers, spaces or simple punctuation.':
    'Use de 2 a 16 letras, números, espaços ou pontuação simples.',
  'Choose a display name without offensive words.': 'Escolha um nome sem palavras ofensivas.',
  'Do not use contact details or links in your display name.':
    'Não use dados de contato nem links no seu nome.',
  'Write a message first.': 'Escreva uma mensagem primeiro.',
  'Please keep chat friendly. Offensive words are not allowed.':
    'Mantenha o chat amigável. Palavras ofensivas não são permitidas.',
  'Do not share contact details in chat (email, phone, social handles or links).':
    'Não compartilhe dados de contato no chat (e-mail, telefone, redes sociais ou links).',

  // Fair-dice helpers
  'Seed must be valid hexadecimal.': 'A semente precisa ser hexadecimal válida.',
  'Game ID and client seed are required.': 'O ID da partida e a semente do cliente são obrigatórios.',
  'Roll number must be 1 or higher.': 'O número da jogada precisa ser 1 ou mais.',
  'Could not derive a die from these seeds.': 'Não foi possível gerar um dado com essas sementes.'
};

export default dict;
