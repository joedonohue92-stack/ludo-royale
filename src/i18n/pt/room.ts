import type { Dict } from '../types';

/** Brazilian Portuguese strings for the private room and dice fairness screens. */
const dict: Dict = {
  'Invite link copied. Send it to a friend.': 'Link de convite copiado. Envie para um amigo.',
  'Share this room code: {code}': 'Compartilhe este código de sala: {code}',
  'Room code copied.': 'Código da sala copiado.',
  'Room code: {code}': 'Código da sala: {code}',
  'Leave room': 'Sair da sala',
  'PRIVATE TABLE': 'MESA PRIVADA',
  'Ludo Table': 'Mesa de Ludo',
  'Copy invite link': 'Copiar link de convite',
  'ROOM CODE': 'CÓDIGO DA SALA',
  'Room code {code}': 'Código da sala {code}',
  'Copy code': 'Copiar código',
  'Friends who open the link join this free table. No entry fee, no XP and no chip rewards.':
    'Amigos que abrirem o link entram nesta mesa grátis. Sem taxa de entrada, sem XP e sem prêmios em fichas.',
  ENTRY: 'ENTRADA',
  REWARDS: 'PRÊMIOS',
  None: 'Nenhum',
  SEATS: 'LUGARES',
  'THE TABLE': 'A MESA',
  Players: 'Jogadores',
  '2–4 seats': '2–4 lugares',
  Host: 'Anfitrião',
  Bot: 'Bot',
  'Reconnecting…': 'Reconectando…',
  Seated: 'Sentado',
  'Open seat': 'Lugar livre',
  'Invite a friend or add a bot': 'Convide um amigo ou adicione um bot',
  'Shuffling the deck…': 'Preparando a mesa…',
  'Start game': 'Começar jogo',
  'Seating the bot…': 'Colocando o bot…',
  'Add a bot': 'Adicionar um bot',
  'You need at least two seats to start. Add a bot or invite a friend.':
    'Você precisa de pelo menos dois lugares para começar. Adicione um bot ou convide um amigo.',
  'Private games are just for fun. No entry fee, no XP and no chips are won or lost.':
    'Partidas privadas são só por diversão. Sem taxa de entrada, e você não ganha nem perde XP ou fichas.',
  'Waiting for {name}': 'Aguardando {name}',
  'the host': 'o anfitrião',
  'The game starts when the host deals you in.':
    'O jogo começa quando o anfitrião te colocar na mesa.',

  'Could not verify this proof.': 'Não foi possível verificar esta prova.',
  Latest: 'Mais recente',
  'Ludo table': 'Mesa de Ludo',
  'You won': 'Você ganhou',
  '{players} players · {rolls} rolls · {seeds}': '{players} jogadores · {rolls} jogadas · {seeds}',
  '{count} player seed mixed': '{count} semente de jogador misturada',
  '{count} player seeds mixed': '{count} sementes de jogadores misturadas',
  'server fallback client seed': 'semente de cliente do servidor',
  Verified: 'Verificado',
  Failed: 'Falhou',
  'Proof ready': 'Prova pronta',
  'Game ID': 'ID da partida',
  'Seed fingerprint (SHA-256, shown before roll 1)':
    'Impressão digital da semente (SHA-256, mostrada antes da jogada 1)',
  'Server seed (revealed after the game)': 'Semente do servidor (revelada após o jogo)',
  'Client seed (locked before roll 1)': 'Semente do cliente (travada antes da jogada 1)',
  'Show all {count} rolled numbers': 'Mostrar todos os {count} números rolados',
  'Roll {number}': 'Jogada {number}',
  'Verified: the fingerprint matches the revealed seed, and all {count} rolls match the formula.':
    'Verificado: a impressão digital confere com a semente revelada, e todas as {count} jogadas seguem a fórmula.',
  'This record did not match.': 'Este registro não confere.',
  'The fingerprint does not match the revealed server seed.':
    'A impressão digital não confere com a semente do servidor revelada.',
  'Rolls {list} differed.': 'As jogadas {list} não conferiram.',
  'Checking…': 'Verificando…',
  'Verify again': 'Verificar de novo',
  'Verify all rolls': 'Verificar todas as jogadas',
  'Proof copied': 'Prova copiada',
  'Copy proof': 'Copiar prova',
  'Could not load your proofs.': 'Não foi possível carregar suas provas.',
  'Back to profile': 'Voltar ao perfil',
  'PROVABLY FAIR': 'JUSTO E COMPROVÁVEL',
  'Dice fairness': 'Justiça dos dados',
  'HOW A ROLL IS MADE': 'COMO UMA JOGADA É FEITA',
  'Open proof for every roll.': 'Prova aberta para cada jogada.',
  'Before roll 1, the server locks a secret seed and shows you its SHA-256 fingerprint. Player devices also add random seeds. When the game ends, the server reveals its secret seed.':
    'Antes da jogada 1, o servidor trava uma semente secreta e mostra a você sua impressão digital SHA-256. Os dispositivos dos jogadores também adicionam sementes aleatórias. Quando o jogo termina, o servidor revela sua semente secreta.',
  'You can then recompute every roll from those seeds and compare it with what you saw. Board positions, players, turns and chip amounts are never used in the roll.':
    'Depois, você pode recalcular cada jogada com essas sementes e comparar com o que viu. Posições do tabuleiro, jogadores, turnos e quantidades de fichas nunca entram na jogada.',
  'This page lets you check the maths for yourself. It is not a third-party gaming licence or audit certificate.':
    'Esta página permite que você mesmo confira a matemática. Ela não é uma licença de jogo de terceiros nem um certificado de auditoria.',
  'THE FORMULA · {algorithm}': 'A FÓRMULA · {algorithm}',
  'Key = the revealed server seed. Text =': 'Chave = a semente do servidor revelada. Texto =',
  ', starting with attempt 0.': ', começando na tentativa 0.',
  'Read the first 4 bytes of the result as a big-endian number from 0 to 4,294,967,295.':
    'Leia os primeiros 4 bytes do resultado como um número big-endian de 0 a 4,294,967,295.',
  'If the number is under {limit}, the die is': 'Se o número for menor que {limit}, o dado é',
  'Otherwise add 1 to': 'Caso contrário, some 1 a',
  'and try again.': 'e tente de novo.',
  'The fingerprint check uses SHA-256. It proves that the revealed server seed is the same seed that was committed before the first roll.':
    'A verificação da impressão digital usa SHA-256. Ela prova que a semente do servidor revelada é a mesma que foi fixada antes da primeira jogada.',
  'REVEALED GAMES': 'JOGOS REVELADOS',
  'Your last games': 'Seus últimos jogos',
  'Last 12': 'Últimos 12',
  'Loading your proofs…': 'Carregando suas provas…',
  'No finished games yet.': 'Nenhum jogo terminado ainda.',
  'Finish a game, then come back here. Its server seed will be revealed, and you can verify every roll.':
    'Termine um jogo e volte aqui. A semente do servidor será revelada, e você poderá verificar cada jogada.'
};

export default dict;
