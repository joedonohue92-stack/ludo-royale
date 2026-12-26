import type { Dict } from '../types';

/** Common server messages shown to players (Spanish). Keys match the server text exactly. */
const server: Dict = {
  'Finish a paid game to earn an ad credit.': 'Termina una partida de pago para ganar un crédito de anuncio.',
  'Your session has expired.': 'Tu sesión ha caducado.',
  'Your session has expired. Please reload the app.': 'Tu sesión ha caducado. Recarga la app.',
  'Too many requests. Please wait a moment.': 'Demasiadas solicitudes. Espera un momento.',
  'Too many actions. Please slow down.': 'Demasiadas acciones. Ve más despacio.',
  'Finish your current game first.': 'Termina primero tu partida actual.',
  'No active game.': 'No hay ninguna partida activa.',
  'That table does not exist.': 'Esa mesa no existe.',
  'That table no longer exists.': 'Esa mesa ya no existe.',
  'That table is filling. Try again in a moment.': 'Esa mesa se está llenando. Inténtalo de nuevo en un momento.',
  'You are not seated at this table.': 'No estás sentado en esta mesa.',
  'It is not your turn.': 'No es tu turno.',
  'Not enough chips for this table. Top up in the Coin Shop.':
    'No tienes suficientes fichas para esta mesa. Recarga en la Tienda de fichas.',
  'Not enough chips. Visit the Coin Shop to top up.':
    'No tienes suficientes fichas. Visita la Tienda de fichas para recargar.',
  'One message at a time.': 'Un mensaje a la vez.',
  'Profile not found.': 'No se encontró el perfil.',
  'That account could not be found.': 'No se encontró esa cuenta.',
  'The adverts were not watched in full. Please watch both to the end.':
    'No se vieron los anuncios completos. Mira ambos hasta el final.',
  'This ad session has ended. Please start again.': 'Esta sesión de anuncios terminó. Vuelve a empezar.',
  'Too many ad sessions. Please wait a moment.': 'Demasiadas sesiones de anuncios. Espera un momento.',
  'This room is full.': 'Esta sala está llena.',
  'The room is already full.': 'La sala ya está llena.',
  'Too many open rooms right now. Try again shortly.':
    'Hay demasiadas salas abiertas ahora. Inténtalo de nuevo en un rato.',
  'Too many rooms created. Please wait a few minutes.': 'Se crearon demasiadas salas. Espera unos minutos.',
  'You are not in a room.': 'No estás en una sala.',
  'You already earned today’s extra spin. Come back tomorrow.':
    'Ya ganaste el giro extra de hoy. Vuelve mañana.',
  "You already spun today's wheel. Come back tomorrow.": 'Ya giraste la ruleta de hoy. Vuelve mañana.',
  'You reached today’s ad reward limit. Come back tomorrow.':
    'Alcanzaste el límite de recompensas por anuncios de hoy. Vuelve mañana.',
  'Today’s login reward is already claimed. Come back tomorrow.':
    'La recompensa de inicio de sesión de hoy ya se reclamó. Vuelve mañana.',
  'Add a friend or a bot before you start.': 'Agrega un amigo o un bot antes de empezar.',
  'Bots cannot be added as friends.': 'No se pueden agregar bots como amigos.',
  'Bots cannot be blocked.': 'No se pueden bloquear bots.',
  'Choose to accept or decline.': 'Elige aceptar o rechazar.',
  'Could not set up the rematch. Try again.': 'No se pudo preparar la revancha. Inténtalo de nuevo.',
  'Enter a room code.': 'Escribe un código de sala.',
  'Enter a valid 16-character recovery code.': 'Escribe un código de recuperación válido de 16 caracteres.',
  'Enter a valid email address.': 'Escribe un correo electrónico válido.',
  'Email or password is not correct.': 'El correo o la contraseña no son correctos.',
  'An account already exists for this email. Sign in instead.':
    'Ya existe una cuenta con este correo. Inicia sesión en su lugar.',
  'No move is open right now.': 'No hay movimientos disponibles ahora.',
  'Only the host can add bots.': 'Solo el anfitrión puede agregar bots.',
  'Only the host can start the game.': 'Solo el anfitrión puede iniciar la partida.',
  'Pick another player first.': 'Elige primero a otro jugador.',
  'Please wait a moment before your next purchase.': 'Espera un momento antes de tu próxima compra.',
  'Reconnect before you move.': 'Vuelve a conectarte antes de mover.',
  'Reconnect before you roll.': 'Vuelve a conectarte antes de tirar.',
  'Room not found. Check the code and try again.': 'No se encontró la sala. Revisa el código e inténtalo de nuevo.',
  'That chip pack does not exist.': 'Ese paquete de fichas no existe.',
  'That emoji is not available.': 'Ese emoji no está disponible.',
  'That friend request is no longer available.': 'Esa solicitud de amistad ya no está disponible.',
  'That game is not active.': 'Esa partida no está activa.',
  'That player is not at your table.': 'Ese jugador no está en tu mesa.',
  'That recovery code is not valid.': 'Ese código de recuperación no es válido.',
  'That token cannot move.': 'Esa ficha no se puede mover.',
  'This game has ended.': 'Esta partida terminó.',
  'This player cannot receive friend requests right now.':
    'Este jugador no puede recibir solicitudes de amistad ahora.',
  'Too many account attempts. Please wait a few minutes and try again.':
    'Demasiados intentos en la cuenta. Espera unos minutos e inténtalo de nuevo.',
  'Too many new sessions from this connection. Please try again later.':
    'Demasiadas sesiones nuevas desde esta conexión. Inténtalo más tarde.',
  'Too many purchases. Please wait before trying again.': 'Demasiadas compras. Espera antes de intentarlo de nuevo.',
  'Too many reports. Please wait before reporting again.': 'Demasiados reportes. Espera antes de reportar de nuevo.',
  'Too many sign-in attempts. Please wait a few minutes and try again.':
    'Demasiados intentos de inicio de sesión. Espera unos minutos e inténtalo de nuevo.',
  'Too many sign-in attempts. Try again later.': 'Demasiados intentos de inicio de sesión. Inténtalo más tarde.',
  'Too many sign-in attempts for this email. Please wait a few minutes.':
    'Demasiados intentos de inicio de sesión para este correo. Espera unos minutos.',
  'Too many recovery attempts. Please wait an hour.': 'Demasiados intentos de recuperación. Espera una hora.',
  'Too many recovery codes created. Please wait an hour.':
    'Se crearon demasiados códigos de recuperación. Espera una hora.',
  'Too many Google sign-in attempts. Please wait a few minutes.':
    'Demasiados intentos de inicio de sesión con Google. Espera unos minutos.',
  'Too many Microsoft sign-in attempts. Please wait a few minutes.':
    'Demasiados intentos de inicio de sesión con Microsoft. Espera unos minutos.',
  'Google sign-in expired. Please try again.': 'El inicio de sesión con Google caducó. Inténtalo de nuevo.',
  'Microsoft sign-in expired. Please try again.': 'El inicio de sesión con Microsoft caducó. Inténtalo de nuevo.',
  'Unblock this player before adding them as a friend.':
    'Desbloquea a este jugador antes de agregarlo como amigo.',
  'You already have this item.': 'Ya tienes este artículo.',
  'You can add players from your current table.': 'Solo puedes agregar jugadores de tu mesa actual.',
  'You can only block players from your current table.': 'Solo puedes bloquear jugadores de tu mesa actual.',
  'You can only report players from your current table.': 'Solo puedes reportar jugadores de tu mesa actual.',
  'You cannot add yourself.': 'No puedes agregarte a ti mismo.',
  'You cannot block yourself.': 'No puedes bloquearte a ti mismo.',
  'You cannot roll right now.': 'No puedes tirar el dado ahora.',
  'You have no Mega spins left. Get three more from the Mega Wheel offer.':
    'No te quedan giros Mega. Consigue tres más en la oferta de la Rueda Mega.',
  'Your account already has unlimited spins.': 'Tu cuenta ya tiene giros ilimitados.',
  'This account already has an email. Sign out first to use another email.':
    'Esta cuenta ya tiene un correo. Cierra sesión primero para usar otro correo.',
  'This is already a guest account.': 'Esta ya es una cuenta de invitado.',
  'This item is still locked.': 'Este artículo sigue bloqueado.',
  'This item cannot be bought with chips.': 'Este artículo no se puede comprar con fichas.',
  'That item is not in the store.': 'Ese artículo no está en la tienda.',
  'That item cannot go in this slot.': 'Ese artículo no va en esta ranura.',
  'The Vault opens after any chip purchase. Buy a chip pack to unlock it.':
    'La Bóveda se abre con cualquier compra de fichas. Compra un paquete para desbloquearla.',
  'There are no free seats.': 'No hay asientos libres.',
  'You were not in that private game.': 'No estabas en esa partida privada.',
  'That private game is no longer open for a rematch.':
    'Esa partida privada ya no está abierta para una revancha.',
  'This room has an unknown table.': 'Esta sala tiene una mesa desconocida.',
  'Unknown item slot.': 'Ranura de artículo desconocida.',
  'Chip packs are not on sale right now.': 'Los paquetes de fichas no están a la venta ahora.',
  'That username is already taken.': 'Ese nombre de usuario ya está en uso.',
  'Username or password is not valid.': 'El usuario o la contraseña no son válidos.',
  'Invalid purchase request id.': 'ID de solicitud de compra no válido.',
  'This purchase request was already used for another item.':
    'Esta solicitud de compra ya se usó para otro artículo.',
  'Daily purchase limit reached. Come back tomorrow.': 'Alcanzaste el límite diario de compras. Vuelve mañana.',
  'Only the host can change bot seats.': 'Solo el anfitrión puede cambiar los asientos de bots.',
  'Start a new pass and play game from the lobby.': 'Empieza una nueva partida por turnos desde la sala.',
  'That notification subscription is not valid.': 'Esa suscripción de notificaciones no es válida.',
};

export default server;
