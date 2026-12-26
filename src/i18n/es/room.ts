import type { Dict } from '../types';

/** Spanish (Latin America) strings for the private room and dice fairness screens. */
const dict: Dict = {
  'Invite link copied. Send it to a friend.': 'Enlace de invitación copiado. Envíalo a un amigo.',
  'Share this room code: {code}': 'Comparte este código de sala: {code}',
  'Room code copied.': 'Código de sala copiado.',
  'Room code: {code}': 'Código de sala: {code}',
  'Leave room': 'Salir de la sala',
  'PRIVATE TABLE': 'MESA PRIVADA',
  'Ludo Table': 'Mesa de Ludo',
  'Copy invite link': 'Copiar enlace de invitación',
  'ROOM CODE': 'CÓDIGO DE SALA',
  'Room code {code}': 'Código de sala {code}',
  'Copy code': 'Copiar código',
  'Friends who open the link join this free table. No entry fee, no XP and no chip rewards.':
    'Los amigos que abran el enlace se unen a esta mesa gratis. Sin cuota de entrada, sin XP y sin premios en fichas.',
  ENTRY: 'ENTRADA',
  REWARDS: 'PREMIOS',
  None: 'Ninguno',
  SEATS: 'ASIENTOS',
  'THE TABLE': 'LA MESA',
  Players: 'Jugadores',
  '2–4 seats': '2–4 asientos',
  Host: 'Anfitrión',
  Bot: 'Bot',
  'Reconnecting…': 'Reconectando…',
  Seated: 'Sentado',
  'Open seat': 'Asiento libre',
  'Invite a friend or add a bot': 'Invita a un amigo o añade un bot',
  'Shuffling the deck…': 'Preparando la mesa…',
  'Start game': 'Empezar partida',
  'Seating the bot…': 'Sentando al bot…',
  'Add a bot': 'Añadir un bot',
  'You need at least two seats to start. Add a bot or invite a friend.':
    'Necesitas al menos dos asientos para empezar. Añade un bot o invita a un amigo.',
  'Private games are just for fun. No entry fee, no XP and no chips are won or lost.':
    'Las partidas privadas son solo por diversión. Sin cuota de entrada, no se ganan ni se pierden XP ni fichas.',
  'Waiting for {name}': 'Esperando a que juegue {name}',
  'the host': 'el anfitrión',
  'The game starts when the host deals you in.':
    'La partida empieza cuando el anfitrión te da entrada.',

  'Could not verify this proof.': 'No se pudo verificar esta prueba.',
  Latest: 'Reciente',
  'Ludo table': 'Mesa de Ludo',
  'You won': 'Ganaste',
  '{players} players · {rolls} rolls · {seeds}': '{players} jugadores · {rolls} tiradas · {seeds}',
  '{count} player seed mixed': '{count} semilla de jugador mezclada',
  '{count} player seeds mixed': '{count} semillas de jugadores mezcladas',
  'server fallback client seed': 'semilla de cliente del servidor',
  Verified: 'Verificado',
  Failed: 'Falló',
  'Proof ready': 'Prueba lista',
  'Game ID': 'ID de partida',
  'Seed fingerprint (SHA-256, shown before roll 1)':
    'Huella de la semilla (SHA-256, mostrada antes de la tirada 1)',
  'Server seed (revealed after the game)': 'Semilla del servidor (revelada tras la partida)',
  'Client seed (locked before roll 1)': 'Semilla del cliente (fijada antes de la tirada 1)',
  'Show all {count} rolled numbers': 'Mostrar los {count} números tirados',
  'Roll {number}': 'Tirada {number}',
  'Verified: the fingerprint matches the revealed seed, and all {count} rolls match the formula.':
    'Verificado: la huella coincide con la semilla revelada y las {count} tiradas siguen la fórmula.',
  'This record did not match.': 'Este registro no coincide.',
  'The fingerprint does not match the revealed server seed.':
    'La huella no coincide con la semilla del servidor revelada.',
  'Rolls {list} differed.': 'Las tiradas {list} no coincidieron.',
  'Checking…': 'Comprobando…',
  'Verify again': 'Verificar de nuevo',
  'Verify all rolls': 'Verificar todas las tiradas',
  'Proof copied': 'Prueba copiada',
  'Copy proof': 'Copiar prueba',
  'Could not load your proofs.': 'No se pudieron cargar tus pruebas.',
  'Back to profile': 'Volver al perfil',
  'PROVABLY FAIR': 'JUEGO JUSTO COMPROBABLE',
  'Dice fairness': 'Justicia de los dados',
  'HOW A ROLL IS MADE': 'CÓMO SE HACE UNA TIRADA',
  'Open proof for every roll.': 'Prueba abierta para cada tirada.',
  'Before roll 1, the server locks a secret seed and shows you its SHA-256 fingerprint. Player devices also add random seeds. When the game ends, the server reveals its secret seed.':
    'Antes de la tirada 1, el servidor fija una semilla secreta y te muestra su huella SHA-256. Los dispositivos de los jugadores también añaden semillas aleatorias. Cuando termina la partida, el servidor revela su semilla secreta.',
  'You can then recompute every roll from those seeds and compare it with what you saw. Board positions, players, turns and chip amounts are never used in the roll.':
    'Después puedes recalcular cada tirada con esas semillas y compararla con lo que viste. Las posiciones del tablero, los jugadores, los turnos y las cantidades de fichas nunca se usan en la tirada.',
  'This page lets you check the maths for yourself. It is not a third-party gaming licence or audit certificate.':
    'Esta página te deja comprobar las matemáticas por tu cuenta. No es una licencia de juego de terceros ni un certificado de auditoría.',
  'THE FORMULA · {algorithm}': 'LA FÓRMULA · {algorithm}',
  'Key = the revealed server seed. Text =': 'Clave = la semilla del servidor revelada. Texto =',
  ', starting with attempt 0.': ', empezando con el intento 0.',
  'Read the first 4 bytes of the result as a big-endian number from 0 to 4,294,967,295.':
    'Lee los primeros 4 bytes del resultado como un número big-endian de 0 a 4,294,967,295.',
  'If the number is under {limit}, the die is': 'Si el número es menor que {limit}, el dado es',
  'Otherwise add 1 to': 'Si no, suma 1 a',
  'and try again.': 'y vuelve a intentarlo.',
  'The fingerprint check uses SHA-256. It proves that the revealed server seed is the same seed that was committed before the first roll.':
    'La comprobación de la huella usa SHA-256. Demuestra que la semilla del servidor revelada es la misma que se fijó antes de la primera tirada.',
  'REVEALED GAMES': 'PARTIDAS REVELADAS',
  'Your last games': 'Tus últimas partidas',
  'Last 12': 'Últimas 12',
  'Loading your proofs…': 'Cargando tus pruebas…',
  'No finished games yet.': 'Aún no hay partidas terminadas.',
  'Finish a game, then come back here. Its server seed will be revealed, and you can verify every roll.':
    'Termina una partida y vuelve aquí. Se revelará la semilla del servidor y podrás verificar cada tirada.'
};

export default dict;
