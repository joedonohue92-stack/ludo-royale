import type { Dict } from '../types';

/** Common server messages shown to players (French). Keys match the server text exactly. */
const server: Dict = {
  'Finish a paid game to earn an ad credit.': 'Terminez une partie payante pour gagner un crédit de publicité.',
  'Your session has expired.': 'Votre session a expiré.',
  'Your session has expired. Please reload the app.': 'Votre session a expiré. Rechargez l’application.',
  'Too many requests. Please wait a moment.': 'Trop de requêtes. Patientez un instant.',
  'Too many actions. Please slow down.': 'Trop d’actions. Ralentissez.',
  'Finish your current game first.': 'Terminez d’abord votre partie en cours.',
  'No active game.': 'Aucune partie active.',
  'That table does not exist.': 'Cette table n’existe pas.',
  'That table no longer exists.': 'Cette table n’existe plus.',
  'That table is filling. Try again in a moment.': 'Cette table se remplit. Réessayez dans un instant.',
  'You are not seated at this table.': 'Vous n’êtes pas assis à cette table.',
  'It is not your turn.': 'Ce n’est pas votre tour.',
  'Not enough chips for this table.': 'Pas assez de jetons pour cette table.',
  'Not enough chips for this table. Top up in the Coin Shop.':
    'Pas assez de jetons pour cette table. Rechargez dans la Boutique de jetons.',
  'Not enough chips.': 'Pas assez de jetons.',
  'Not enough chips. Visit the Coin Shop to top up.':
    'Pas assez de jetons. Visitez la Boutique de jetons pour recharger.',
  'One message at a time.': 'Un message à la fois.',
  'Profile not found.': 'Profil introuvable.',
  'That account could not be found.': 'Ce compte est introuvable.',
  'The adverts were not watched in full. Please watch both to the end.':
    'Les publicités n’ont pas été regardées en entier. Regardez les deux jusqu’au bout.',
  'This ad session has ended. Please start again.': 'Cette session de publicités est terminée. Recommencez.',
  'Too many ad sessions. Please wait a moment.': 'Trop de sessions de publicités. Patientez un instant.',
  'This room is full.': 'Ce salon est plein.',
  'The room is already full.': 'Le salon est déjà plein.',
  'Too many open rooms right now. Try again shortly.':
    'Trop de salons ouverts en ce moment. Réessayez bientôt.',
  'Too many rooms created. Please wait a few minutes.': 'Trop de salons créés. Patientez quelques minutes.',
  'You are not in a room.': 'Vous n’êtes pas dans un salon.',
  'You already earned today’s extra spin. Come back tomorrow.':
    'Vous avez déjà gagné le tour bonus d’aujourd’hui. Revenez demain.',
  "You already spun today's wheel. Come back tomorrow.": 'Vous avez déjà tourné la roue aujourd’hui. Revenez demain.',
  'You reached today’s ad reward limit. Come back tomorrow.':
    'Vous avez atteint la limite de récompenses publicitaires d’aujourd’hui. Revenez demain.',
  'Today’s login reward is already claimed. Come back tomorrow.':
    'La récompense de connexion d’aujourd’hui est déjà récupérée. Revenez demain.',
  'Add a friend or a bot before you start.': 'Ajoutez un ami ou un bot avant de commencer.',
  'Bots cannot be added as friends.': 'Les bots ne peuvent pas être ajoutés comme amis.',
  'Bots cannot be blocked.': 'Les bots ne peuvent pas être bloqués.',
  'Choose to accept or decline.': 'Choisissez d’accepter ou de refuser.',
  'Could not set up the rematch. Try again.': 'Impossible de préparer la revanche. Réessayez.',
  'Enter a room code.': 'Saisissez un code de salon.',
  'Enter a valid 16-character recovery code.': 'Saisissez un code de récupération valide de 16 caractères.',
  'Enter a valid email address.': 'Saisissez une adresse e-mail valide.',
  'Email or password is not correct.': 'L’e-mail ou le mot de passe est incorrect.',
  'An account already exists for this email. Sign in instead.':
    'Un compte existe déjà pour cet e-mail. Connectez-vous à la place.',
  'No move is open right now.': 'Aucun déplacement n’est possible pour le moment.',
  'Only the host can add bots.': 'Seul l’hôte peut ajouter des bots.',
  'Only the host can start the game.': 'Seul l’hôte peut lancer la partie.',
  'Pick another player first.': 'Choisissez d’abord un autre joueur.',
  'Please wait a moment before your next purchase.': 'Patientez un instant avant votre prochain achat.',
  'Reconnect before you move.': 'Reconnectez-vous avant de déplacer.',
  'Reconnect before you roll.': 'Reconnectez-vous avant de lancer le dé.',
  'Room not found. Check the code and try again.': 'Salon introuvable. Vérifiez le code et réessayez.',
  'That chip pack does not exist.': 'Ce paquet de jetons n’existe pas.',
  'That emoji is not available.': 'Cet emoji n’est pas disponible.',
  'That friend request is no longer available.': 'Cette demande d’ami n’est plus disponible.',
  'That game is not active.': 'Cette partie n’est pas active.',
  'That player is not at your table.': 'Ce joueur n’est pas à votre table.',
  'That recovery code is not valid.': 'Ce code de récupération n’est pas valide.',
  'That token cannot move.': 'Ce pion ne peut pas se déplacer.',
  'This game has ended.': 'Cette partie est terminée.',
  'This player cannot receive friend requests right now.':
    'Ce joueur ne peut pas recevoir de demandes d’ami pour le moment.',
  'Too many account attempts. Please wait a few minutes and try again.':
    'Trop de tentatives sur le compte. Patientez quelques minutes et réessayez.',
  'Too many new sessions from this connection. Please try again later.':
    'Trop de nouvelles sessions depuis cette connexion. Réessayez plus tard.',
  'Too many purchases. Please wait before trying again.': 'Trop d’achats. Patientez avant de réessayer.',
  'Too many reports. Please wait before reporting again.':
    'Trop de signalements. Patientez avant de signaler de nouveau.',
  'Too many sign-in attempts. Please wait a few minutes and try again.':
    'Trop de tentatives de connexion. Patientez quelques minutes et réessayez.',
  'Too many sign-in attempts. Try again later.': 'Trop de tentatives de connexion. Réessayez plus tard.',
  'Too many sign-in attempts for this email. Please wait a few minutes.':
    'Trop de tentatives de connexion pour cet e-mail. Patientez quelques minutes.',
  'Too many recovery attempts. Please wait an hour.': 'Trop de tentatives de récupération. Patientez une heure.',
  'Too many recovery codes created. Please wait an hour.':
    'Trop de codes de récupération créés. Patientez une heure.',
  'Too many Google sign-in attempts. Please wait a few minutes.':
    'Trop de tentatives de connexion avec Google. Patientez quelques minutes.',
  'Too many Microsoft sign-in attempts. Please wait a few minutes.':
    'Trop de tentatives de connexion avec Microsoft. Patientez quelques minutes.',
  'Google sign-in expired. Please try again.': 'La connexion Google a expiré. Réessayez.',
  'Microsoft sign-in expired. Please try again.': 'La connexion Microsoft a expiré. Réessayez.',
  'Unblock this player before adding them as a friend.':
    'Débloquez ce joueur avant de l’ajouter comme ami.',
  'You already have this item.': 'Vous possédez déjà cet article.',
  'You can add players from your current table.': 'Vous pouvez ajouter des joueurs de votre table actuelle.',
  'You can only block players from your current table.':
    'Vous pouvez bloquer uniquement les joueurs de votre table actuelle.',
  'You can only report players from your current table.':
    'Vous pouvez signaler uniquement les joueurs de votre table actuelle.',
  'You cannot add yourself.': 'Vous ne pouvez pas vous ajouter.',
  'You cannot block yourself.': 'Vous ne pouvez pas vous bloquer.',
  'You cannot roll right now.': 'Vous ne pouvez pas lancer le dé maintenant.',
  'You have no Mega spins left. Get three more from the Mega Wheel offer.':
    'Vous n’avez plus de tours Mega. Obtenez-en trois de plus avec l’offre Roue Mega.',
  'Your account already has unlimited spins.': 'Votre compte a déjà des tours illimités.',
  'This account already has an email. Sign out first to use another email.':
    'Ce compte a déjà un e-mail. Déconnectez-vous d’abord pour en utiliser un autre.',
  'This is already a guest account.': 'Ce compte est déjà un compte invité.',
  'This item is still locked.': 'Cet article est encore verrouillé.',
  'This item cannot be bought with chips.': 'Cet article ne peut pas être acheté avec des jetons.',
  'That item is not in the store.': 'Cet article n’est pas dans la boutique.',
  'That item cannot go in this slot.': 'Cet article ne va pas dans cet emplacement.',
  'The Vault opens after any chip purchase. Buy a chip pack to unlock it.':
    'Le Coffre s’ouvre après tout achat de jetons. Achetez un paquet de jetons pour le débloquer.',
  'There are no free seats.': 'Il n’y a pas de place libre.',
  'You were not in that private game.': 'Vous n’étiez pas dans cette partie privée.',
  'That private game is no longer open for a rematch.':
    'Cette partie privée n’est plus ouverte pour une revanche.',
  'This room has an unknown table.': 'Ce salon a une table inconnue.',
  'Unknown item slot.': 'Emplacement d’article inconnu.',
  'Chip packs are not on sale right now.': 'Les paquets de jetons ne sont pas en vente pour le moment.',
  'That username is already taken.': 'Ce nom d’utilisateur est déjà pris.',
  'Username or password is not valid.': 'Le nom d’utilisateur ou le mot de passe n’est pas valide.',
  'Invalid purchase request id.': 'ID de demande d’achat non valide.',
  'This purchase request was already used for another item.':
    'Cette demande d’achat a déjà été utilisée pour un autre article.',
  'Daily purchase limit reached. Come back tomorrow.': 'Limite d’achats quotidienne atteinte. Revenez demain.',
  'Only the host can change bot seats.': 'Seul l’hôte peut modifier les places des bots.',
  'Start a new pass and play game from the lobby.': 'Lancez une nouvelle partie à tour de rôle depuis le hall.',
  'That notification subscription is not valid.': 'Cet abonnement aux notifications n’est pas valide.',
  'API route not found.': 'Route de l’API introuvable.',
  'Invalid JSON body.': 'Corps JSON non valide.',
  'Request body is too large.': 'Le corps de la requête est trop volumineux.',
  'Request origin is not allowed.': 'L’origine de la requête n’est pas autorisée.',
  'Client seed must be 32–64 hex characters.': 'La graine client doit comporter 32 à 64 caractères hexadécimaux.',
  'Password must be 128 characters or fewer.': 'Le mot de passe doit comporter 128 caractères ou moins.',
  'You are already in a game.': 'Vous êtes déjà dans une partie.',
  'Could not join the table.': 'Impossible de rejoindre la table.',
  'You left the game.': 'Vous avez quitté la partie.',
  'The pass and play game was closed.': 'La partie à tour de rôle a été fermée.',
  'The room expired after 30 minutes of waiting.': 'Le salon a expiré après 30 minutes d’attente.',
  'You were offline too long and a bot took over your seat.': 'Vous êtes resté hors ligne trop longtemps et un bot a pris votre place.',
  'You left the game. A bot took over your seat.': 'Vous avez quitté la partie. Un bot a pris votre place.',
  'You timed out {count} times and a bot took over your seat.': 'Votre temps a expiré {count} fois et un bot a pris votre place.',
  '{message} Your entry stayed in the pot.': '{message} Votre entrée est restée dans la cagnotte.',
  'Reach level {level} to play at the {tier}.': 'Atteignez le niveau {level} pour jouer à {tier}.',
  'Not enough chips. This emoji costs {cost} chips.': 'Pas assez de jetons. Cet émoji coûte {cost} jetons.',
  'This email uses {provider} sign-in. Continue with {provider} instead.': 'Cet e-mail utilise la connexion {provider}. Connectez-vous plutôt avec {provider}.',
  '{name} is no longer available.': '{name} n’est plus disponible.',
  '{name} is reconnecting. Wait for them or try again shortly.': '{name} se reconnecte. Attendez-le ou réessayez dans un instant.',
  '{name} is already in another game.': '{name} est déjà dans une autre partie.',
  '{name}: {message}': '{name} : {message}',
  'Your account is suspended until {until} UTC.': 'Votre compte est suspendu jusqu’au {until} UTC.',
  'Your account is suspended until {until} UTC. Reason: {reason}': 'Votre compte est suspendu jusqu’au {until} UTC. Motif : {reason}',
};

export default server;
