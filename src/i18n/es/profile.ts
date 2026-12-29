import type { Dict } from '../types';

/** Profile screen (Spanish). */
const dict: Dict = {
  'Each player starts with four tokens in their yard.':
    'Cada jugador empieza con cuatro fichas en su base.',
  'Roll a 6 to move a token onto your coloured start square.':
    'Saca un 6 para mover una ficha a tu casilla de salida de color.',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.':
    'Avanza en sentido horario según el número del dado. Las fichas pueden compartir casilla; no hay bloqueos.',
  'Land on an opponent on a normal square to send them back to their yard.':
    'Cae sobre un rival en una casilla normal para devolverlo a su base.',
  'Start squares and star squares are safe. No token can be captured there.':
    'Las casillas de salida y las de estrella son seguras. Ahí no se puede capturar ninguna ficha.',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.':
    'Un 6, una captura o una ficha que llega a casa dan otra tirada. Tres 6 seguidos pasan el turno.',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.':
    'Tienes 10 segundos para tirar y 10 segundos para elegir un movimiento. Si se acaba el tiempo, el juego actúa por ti. Tras {max} tiempos agotados, el siguiente te saca de la partida y un bot ocupa tu lugar. En por turnos y en mesas con un solo humano y bots no hay límite de tiempo.',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':
    'Si te desconectas, el juego automático cubre tus turnos y tu asiento se guarda unos 90 segundos para que vuelvas. Si no regresas a tiempo, un bot ocupa tu asiento y tu entrada se queda en la bolsa de premios.',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':
    'El primer jugador que lleva sus cuatro fichas a casa gana el primer puesto y el premio. La partida sigue hasta que termina un segundo jugador; el segundo puesto recupera su entrada.',

  '{name} removed from friends.': '{name} ya no está en tus amigos.',
  'Could not remove friend.': 'No se pudo eliminar al amigo.',
  '{name} is now your friend.': 'Ahora {name} es tu amigo.',
  'Request from {name} declined.': 'Solicitud de {name} rechazada.',
  'Could not answer the friend request.': 'No se pudo responder a la solicitud de amistad.',
  'Request to {name} cancelled.': 'Solicitud a {name} cancelada.',
  'Could not cancel the request.': 'No se pudo cancelar la solicitud.',
  'Could not unblock player.': 'No se pudo desbloquear al jugador.',
  '{name} unblocked.': '{name} desbloqueado.',
  'Could not create a recovery code.': 'No se pudo crear el código de recuperación.',
  'Recovery code copied.': 'Código de recuperación copiado.',
  'Select the code and copy it by hand.': 'Selecciona el código y cópialo a mano.',
  'Enter your recovery code.': 'Escribe tu código de recuperación.',
  'Could not restore that account.': 'No se pudo restaurar esa cuenta.',
  'Your data file was downloaded.': 'Tu archivo de datos se descargó.',
  'Could not export your data.': 'No se pudieron exportar tus datos.',
  'Enter your email address.': 'Escribe tu correo electrónico.',
  'Use at least 8 characters for your password.': 'Usa al menos 8 caracteres en tu contraseña.',
  'Account created. Your progress is saved.': 'Cuenta creada. Tu progreso está guardado.',
  'Signed in.': 'Sesión iniciada.',
  'Could not continue.': 'No se pudo continuar.',
  'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.':
    'El inicio de sesión con Google aún no está configurado en este servidor. Añade GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET.',
  'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.':
    'El inicio de sesión con Microsoft aún no está configurado en este servidor. Añade MICROSOFT_CLIENT_ID y MICROSOFT_CLIENT_SECRET.',
  'Could not start {provider} sign-in.': 'No se pudo iniciar el inicio de sesión con {provider}.',
  'Signed out. You are now playing as a guest.': 'Sesión cerrada. Ahora juegas como invitado.',
  'Could not sign out.': 'No se pudo cerrar la sesión.',
  'Could not delete your account.': 'No se pudo eliminar tu cuenta.',
  'Display name updated.': 'Nombre actualizado.',
  'Could not update your name.': 'No se pudo actualizar tu nombre.',

  'Account suspended': 'Cuenta suspendida',
  'You cannot join tables or use chat until': 'No puedes unirte a mesas ni usar el chat hasta',
  'Reason: {reason}.': 'Motivo: {reason}.',
  'MEMBER SINCE {date}': 'MIEMBRO DESDE {date}',
  'Change name': 'Cambiar nombre',
  'PLAYER LEVEL': 'NIVEL DE JUGADOR',
  'Top level reached': 'Nivel máximo alcanzado',
  '{xp} XP to reach level {level}': '{xp} XP para llegar al nivel {level}',
  'Next unlock: {name}': 'Siguiente desbloqueo: {name}',
  'Keep rolling to climb the ranks.': 'Sigue tirando para subir de rango.',
  'Reach level {level} to earn +{amount} chips.': 'Llega al nivel {level} para ganar +{amount} fichas.',
  'YOUR ACCOUNT': 'TU CUENTA',
  'Signed in': 'Sesión iniciada',
  'Playing as a guest': 'Jugando como invitado',
  'Google linked': 'Google vinculado',
  'Microsoft linked': 'Microsoft vinculado',
  'Email + password': 'Correo + contraseña',
  'Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.':
    'Añade cualquier correo electrónico para guardar tus fichas, nivel y amigos en cualquier dispositivo. Gmail, Outlook, Yahoo, iCloud y otros proveedores funcionan. Tu progreso de invitado se conserva.',
  'Signing out…': 'Cerrando sesión…',
  'Sign out': 'Cerrar sesión',
  'Create account or sign in': 'Crear cuenta o iniciar sesión',
  'Your stats': 'Tus estadísticas',
  'Games played': 'Partidas jugadas',
  Wins: 'Victorias',
  'Win rate': 'Porcentaje de victorias',
  'Chips won': 'Fichas ganadas',
  'Best win streak': 'Mejor racha de victorias',
  'Tokens captured': 'Fichas capturadas',
  'YOUR CIRCLE': 'TU CÍRCULO',
  Friends: 'Amigos',
  '{count} added': '{count} añadidos',
  'None yet': 'Ninguno aún',
  'Friend requests': 'Solicitudes de amistad',
  'Friend requests · {count} waiting': 'Solicitudes de amistad · {count} pendientes',
  'Level {level} · wants to be your friend': 'Nivel {level} · quiere ser tu amigo',
  'Accept friend request from {name}': 'Aceptar solicitud de amistad de {name}',
  Accept: 'Aceptar',
  'Decline friend request from {name}': 'Rechazar solicitud de amistad de {name}',
  Decline: 'Rechazar',
  'Remove {name} from friends': 'Eliminar a {name} de amigos',
  'Removing…': 'Eliminando…',
  Remove: 'Eliminar',
  'No friends yet. Tap a player’s picture at a table, then choose':
    'Aún no tienes amigos. Toca la foto de un jugador en una mesa y elige',
  'Add friend': 'Añadir amigo',
  'They get a request to accept or decline here.':
    'Le llega una solicitud que puede aceptar o rechazar aquí.',
  'Sent friend requests': 'Solicitudes enviadas',
  'Waiting for an answer': 'Esperando respuesta',
  'Request sent': 'Solicitud enviada',
  'Cancel friend request to {name}': 'Cancelar solicitud de amistad a {name}',
  'Cancelling…': 'Cancelando…',
  MODERATION: 'MODERACIÓN',
  'Blocked players': 'Jugadores bloqueados',
  '{count} blocked': '{count} bloqueados',
  'Chat hidden at your tables': 'Chat oculto en tus mesas',
  'Unblock {name}': 'Desbloquear a {name}',
  'Unblocking…': 'Desbloqueando…',
  Unblock: 'Desbloquear',
  'YOUR LOOK': 'TU ESTILO',
  'At the table': 'En la mesa',
  Boutique: 'Boutique',
  Board: 'Tablero',
  Dice: 'Dado',
  Avatar: 'Avatar',
  'Sound effects': 'Efectos de sonido',
  'Dice, captures and wins.': 'Dados, capturas y victorias.',
  'Back up account': 'Respaldar cuenta',
  'Recovery code is set. Create a new one to replace it.':
    'El código de recuperación está activo. Crea uno nuevo para reemplazarlo.',
  'Create a recovery code to open this profile on another device.':
    'Crea un código de recuperación para abrir este perfil en otro dispositivo.',
  'Restore account': 'Restaurar cuenta',
  'Have a recovery code? Move that account to this device.':
    '¿Tienes un código de recuperación? Pasa esa cuenta a este dispositivo.',
  'Download my data': 'Descargar mis datos',
  'Preparing your file…': 'Preparando tu archivo…',
  'Get a JSON copy of your profile and game history.':
    'Obtén una copia JSON de tu perfil y tu historial de partidas.',
  'Dice fairness': 'Transparencia de los dados',
  'Reveal seeds and verify every roll from your past games.':
    'Muestra las semillas y verifica cada tirada de tus partidas pasadas.',
  'Privacy Policy': 'Política de Privacidad',
  'What we store, why we store it, and how to delete it.':
    'Qué guardamos, por qué lo guardamos y cómo borrarlo.',
  'Terms of Use': 'Términos de uso',
  'Free-play rules, fair play and purchase terms.':
    'Reglas del juego gratis, juego limpio y condiciones de compra.',
  'Play chips only': 'Solo fichas de juego',
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'Las fichas no tienen valor en efectivo y no se pueden canjear. Las pausas bonus nunca bloquean el juego.',
  'Delete account': 'Eliminar cuenta',
  'Erase your profile, stats, friends, sign-in details and purchase history.':
    'Borra tu perfil, estadísticas, amigos, datos de inicio de sesión e historial de compras.',
  'HOUSE RULES': 'REGLAS DE LA CASA',
  'How to play': 'Cómo jugar',
  'PRIVACY POLICY': 'POLÍTICA DE PRIVACIDAD',
  'TERMS OF USE': 'TÉRMINOS DE USO',

  'Free-play rules and fair play.': 'Reglas del juego gratis y juego limpio.',
  'Erase your profile, stats, friends and sign-in details.':
    'Borra tu perfil, estadísticas, amigos y datos de inicio de sesión.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.':
    'Ludo Lotus usa una cuenta de invitado guardada en este dispositivo, o una cuenta con un correo que tú decidas añadir. Guardamos un ID de cuenta aleatorio, tu nombre, estadísticas de juego, amigos, jugadores bloqueados, fichas, artículos, estado de las recompensas diarias e historial de transparencia de dados.',
  'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus es un juego gratuito, solo de fichas. Las fichas y los artículos no tienen valor en efectivo y no se pueden cambiar por dinero. Puedes jugar como invitado o añadir un correo, inicio de sesión con Google o con Microsoft para guardar tu progreso.',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.':
    'Esto borra tu perfil, estadísticas, fichas, artículos, amigos, lista de bloqueados y datos de inicio de sesión. No se puede deshacer. Cualquier partida en la que estés pasará tu asiento a un bot.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.':
    'Ludo Lotus usa una cuenta de invitado guardada en este dispositivo, o una cuenta con un correo que tú decidas añadir. Guardamos un ID de cuenta aleatorio, tu nombre, estadísticas de juego, amigos, jugadores bloqueados, fichas, artículos, estado de las recompensas diarias, historial de transparencia de dados y registros de compra.',
  'If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.':
    'Si añades un correo o usas el inicio de sesión con Google o Microsoft, también guardamos tu dirección de correo y un hash unidireccional de tu contraseña o tu ID de cuenta de Google o Microsoft. También guardamos el chat de la mesa mientras una partida está abierta e informes de moderación por seguridad. No recogemos tu nombre real, número de teléfono ni datos de tarjeta.',
  'Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.':
    'Los datos se usan solo para operar el juego, mantener el juego limpio y gestionar abusos. No vendemos datos personales. Puedes quitar a personas de tu lista de amigos en cualquier momento y puedes eliminar toda tu cuenta desde esta pantalla.',
  'Questions about your data can be sent to': 'Las preguntas sobre tus datos se pueden enviar a',
  'the support contact listed in the app': 'el contacto de soporte indicado en la app',
  'This is a play-chips-only game.':
    'Este es un juego solo de fichas.',
  'Open the full Privacy Policy': 'Abrir la Política de Privacidad completa',
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus es un juego gratuito, solo de fichas. Las fichas, los artículos y los objetos del Jardín de Loto no tienen valor en efectivo y no se pueden cambiar por dinero. Puedes jugar como invitado o añadir un correo, inicio de sesión con Google o con Microsoft para guardar tu progreso.',
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':
    'Juega limpio. No uses bots, scripts, varias cuentas para aprovecharte de las mesas ni chat abusivo. Podemos retirar a jugadores que rompan las reglas. Los tiempos agotados y las desconexiones se rigen por las reglas del juego: tras varios tiempos agotados, o cuando termina el tiempo de reconexión, un bot completa el asiento y la entrada se queda en la bolsa de premios.',
  'Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.':
    'Las tiradas de dados usan una semilla del servidor comprometida y una semilla pública del cliente. Puedes comprobar cada tirada pasada en Transparencia de los dados. El juego se ofrece tal cual, sin garantía de servicio ininterrumpido ni de ningún resultado en particular.',
  'Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.':
    'Los precios de los paquetes de fichas y el método de pago se muestran antes de pagar. Las compras de fichas y artículos son definitivas, salvo cuando la ley exija un reembolso. Los artículos no tienen valor en efectivo.',
  'We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to':
    'Podemos suspender cuentas que rompan estas reglas. Un jugador suspendido no puede unirse a mesas ni usar el chat. Las preguntas se pueden enviar a',
  'Open the full Terms of Use': 'Abrir los Términos de uso completos',

  'DELETE ACCOUNT': 'ELIMINAR CUENTA',
  'Delete this account?': '¿Eliminar esta cuenta?',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.':
    'Esto borra tu perfil, estadísticas, fichas, artículos, amigos, lista de bloqueados, datos de inicio de sesión e historial de compras. No se puede deshacer. Cualquier partida o sala en la que estés pasará tu asiento a un bot.',
  'Keep account': 'Conservar cuenta',
  'Deleting…': 'Eliminando…',
  'Delete for good': 'Eliminar para siempre',
  'ACCOUNT RECOVERY': 'RECUPERACIÓN DE CUENTA',
  'Back up this account': 'Respalda esta cuenta',
  'A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.':
    'Un código de recuperación te permite abrir este perfil en otro dispositivo. Mantenlo en privado: cualquiera que tenga el código puede tomar esta cuenta. Crear un código nuevo reemplaza al anterior.',
  'Write this code down now. It is not shown again. Restoring the account signs out the old device.':
    'Anota este código ahora. No se volverá a mostrar. Restaurar la cuenta cierra la sesión en el dispositivo anterior.',
  'Copy code': 'Copiar código',
  'Creating…': 'Creando…',
  'Replace code': 'Reemplazar código',
  'Create code': 'Crear código',
  'RESTORE ACCOUNT': 'RESTAURAR CUENTA',
  'Move an account to this device': 'Pasar una cuenta a este dispositivo',
  'Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.':
    'Escribe el código de recuperación de tu otro dispositivo. Este dispositivo cambiará a ese perfil, y el dispositivo anterior cerrará la sesión y empezará como invitado nuevo.',
  'Recovery code': 'Código de recuperación',
  'Restoring…': 'Restaurando…',

  'Create your account': 'Crea tu cuenta',
  'Welcome back': 'Bienvenido de nuevo',
  'Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.':
    'Usa cualquier correo electrónico y una contraseña para guardar tus fichas, nivel y amigos en cualquier dispositivo. Tu progreso de invitado te acompaña.',
  'Sign in with your email and password to open your account on this device.':
    'Inicia sesión con tu correo y contraseña para abrir tu cuenta en este dispositivo.',
  'Account option': 'Opción de cuenta',
  'Create account': 'Crear cuenta',
  'Sign in': 'Iniciar sesión',
  'Continue with Google': 'Continuar con Google',
  'Google sign-in is not available on this server yet.':
    'El inicio de sesión con Google aún no está disponible en este servidor.',
  'Continue with Microsoft': 'Continuar con Microsoft',
  'Microsoft sign-in is not available on this server yet. Email works with every provider.':
    'El inicio de sesión con Microsoft aún no está disponible en este servidor. El correo funciona con cualquier proveedor.',
  'or use any email address': 'o usa cualquier correo electrónico',
  'Email address': 'Correo electrónico',
  Password: 'Contraseña',
  'At least 8 characters': 'Al menos 8 caracteres',
  'Your password': 'Tu contraseña',
  'Hide password': 'Ocultar contraseña',
  'Show password': 'Mostrar contraseña',
  'Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.':
    'Funciona con cualquier proveedor de correo. Usa al menos 8 caracteres y una contraseña que no uses en otros sitios.',
  'Please wait…': 'Espera un momento…',
  'Not now': 'Ahora no',
  'By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.':
    'Al continuar aceptas los Términos de uso y la Política de Privacidad en Perfil. Usamos tu correo solo para el inicio de sesión y el soporte de la cuenta.',
  'DISPLAY NAME': 'NOMBRE VISIBLE',
  'What should the table call you?': '¿Cómo quieres que te llamen en la mesa?',
  'Display name': 'Nombre visible',
  'Your name': 'Tu nombre',
  '2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.':
    'De 2 a 16 caracteres. Letras, números, espacios y puntuación sencilla. Sin palabras ofensivas ni datos de contacto.',
  'Saving…': 'Guardando…',
  'Save name': 'Guardar nombre',
  'Notifications are off.': 'Las notificaciones están desactivadas.',
  'Notifications are on for this device.': 'Las notificaciones están activadas en este dispositivo.',
  'Notifications': 'Notificaciones',
  'This browser cannot show notifications. On iPhone, add the app to your Home Screen first.': 'Este navegador no puede mostrar notificaciones. En iPhone, añade primero la app a la pantalla de inicio.',
  'Notifications are blocked. Allow them in your browser settings for this site.': 'Las notificaciones están bloqueadas. Permítelas en los ajustes del navegador para este sitio.',
  'On for this device: your turn, friend requests and friends online.': 'Activadas en este dispositivo: tu turno, solicitudes de amistad y amigos conectados.',
  'Get alerts for your turn, friend requests and when friends come online.': 'Recibe avisos de tu turno, solicitudes de amistad y cuando tus amigos se conecten.',
  'This browser cannot show notifications.': 'Este navegador no puede mostrar notificaciones.',
  'Notifications are blocked in your browser settings.': 'Las notificaciones están bloqueadas en los ajustes de tu navegador.',
  'Notifications were not allowed.': 'No se permitieron las notificaciones.',
  'Notifications are not available right now.': 'Las notificaciones no están disponibles ahora mismo.',
  'Notifications are not ready yet. Reload the app and try again.': 'Las notificaciones aún no están listas. Recarga la app e inténtalo de nuevo.',
  'Could not turn on notifications.': 'No se pudieron activar las notificaciones.',
  'Send test notification': 'Enviar notificación de prueba',
  'Test notification sent. Check your device.': 'Notificación de prueba enviada. Revisa tu dispositivo.',
  'Turn on notifications on this device first.': 'Primero activa las notificaciones en este dispositivo.',
  'Could not send the test notification.': 'No se pudo enviar la notificación de prueba.',
};

export default dict;
