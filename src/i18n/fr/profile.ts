import type { Dict } from '../types';

/** Profile screen (French). */
const dict: Dict = {
  'Each player starts with four tokens in their yard.':
    'Chaque joueur commence avec quatre pions dans sa base.',
  'Roll a 6 to move a token onto your coloured start square.':
    'Faites un 6 pour sortir un pion sur votre case de départ colorée.',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.':
    'Avancez dans le sens horaire du nombre indiqué par le dé. Les pions peuvent partager une case ; il n’y a pas de blocages.',
  'Land on an opponent on a normal square to send them back to their yard.':
    'Atterrissez sur un adversaire sur une case normale pour le renvoyer à sa base.',
  'Start squares and star squares are safe. No token can be captured there.':
    'Les cases de départ et les cases étoilées sont sûres. Aucun pion ne peut y être capturé.',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.':
    'Un 6, une capture ou un pion qui arrive à la maison donne un lancer supplémentaire. Trois 6 d’affilée passent le tour.',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.':
    'Vous avez 10 secondes pour lancer le dé et 10 secondes pour choisir un mouvement. En cas de dépassement, le jeu joue à votre place. Après {max} dépassements, le suivant vous retire de la partie et un bot prend votre place. À tour de rôle et aux tables avec un seul humain et des bots, il n’y a pas de minuteur.',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':
    'Si vous vous déconnectez, le jeu automatique joue vos tours et votre place est réservée environ 90 secondes pour que vous puissiez revenir. Si vous ne revenez pas à temps, un bot prend votre place et votre mise reste dans le prix en jeu.',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':
    'Le premier joueur à ramener ses quatre pions à la maison prend la première place et le prix. La partie continue jusqu’à ce qu’un deuxième joueur termine ; la deuxième place récupère sa mise.',

  '{name} removed from friends.': '{name} retiré de vos amis.',
  'Could not remove friend.': 'Impossible de supprimer cet ami.',
  '{name} is now your friend.': '{name} est maintenant votre ami.',
  'Request from {name} declined.': 'Demande de {name} refusée.',
  'Could not answer the friend request.': 'Impossible de répondre à la demande d’ami.',
  'Request to {name} cancelled.': 'Demande envoyée à {name} annulée.',
  'Could not cancel the request.': 'Impossible d’annuler la demande.',
  'Could not unblock player.': 'Impossible de débloquer ce joueur.',
  '{name} unblocked.': '{name} débloqué.',
  'Could not create a recovery code.': 'Impossible de créer un code de récupération.',
  'Recovery code copied.': 'Code de récupération copié.',
  'Select the code and copy it by hand.': 'Sélectionnez le code et copiez-le à la main.',
  'Enter your recovery code.': 'Saisissez votre code de récupération.',
  'Could not restore that account.': 'Impossible de restaurer ce compte.',
  'Your data file was downloaded.': 'Votre fichier de données a été téléchargé.',
  'Could not export your data.': 'Impossible d’exporter vos données.',
  'Enter your email address.': 'Saisissez votre adresse e-mail.',
  'Use at least 8 characters for your password.': 'Utilisez au moins 8 caractères pour votre mot de passe.',
  'Account created. Your progress is saved.': 'Compte créé. Votre progression est sauvegardée.',
  'Signed in.': 'Connecté.',
  'Could not continue.': 'Impossible de continuer.',
  'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.':
    'La connexion Google n’est pas encore configurée sur ce serveur. Ajoutez GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET.',
  'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.':
    'La connexion Microsoft n’est pas encore configurée sur ce serveur. Ajoutez MICROSOFT_CLIENT_ID et MICROSOFT_CLIENT_SECRET.',
  'Could not start {provider} sign-in.': 'Impossible de lancer la connexion avec {provider}.',
  'Signed out. You are now playing as a guest.': 'Déconnecté. Vous jouez maintenant en invité.',
  'Could not sign out.': 'Impossible de se déconnecter.',
  'Could not delete your account.': 'Impossible de supprimer votre compte.',
  'Display name updated.': 'Nom affiché mis à jour.',
  'Could not update your name.': 'Impossible de mettre à jour votre nom.',

  'Account suspended': 'Compte suspendu',
  'You cannot join tables or use chat until': 'Vous ne pouvez pas rejoindre de table ni chatter jusqu’au',
  'Reason: {reason}.': 'Motif : {reason}.',
  'MEMBER SINCE {date}': 'MEMBRE DEPUIS {date}',
  'Change name': 'Changer de nom',
  'PLAYER LEVEL': 'NIVEAU DE JOUEUR',
  'Top level reached': 'Niveau maximum atteint',
  '{xp} XP to reach level {level}': '{xp} XP pour atteindre le niveau {level}',
  'Next unlock: {name}': 'Prochain déblocage : {name}',
  'Keep rolling to climb the ranks.': 'Continuez de lancer pour monter en grade.',
  'Reach level {level} to earn +{amount} chips.': 'Atteignez le niveau {level} pour gagner +{amount} jetons.',
  'YOUR ACCOUNT': 'VOTRE COMPTE',
  'Signed in': 'Connecté',
  'Playing as a guest': 'Vous jouez en invité',
  'Google linked': 'Google associé',
  'Microsoft linked': 'Microsoft associé',
  'Email + password': 'E-mail + mot de passe',
  'Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.':
    'Ajoutez n’importe quelle adresse e-mail pour retrouver vos jetons, votre niveau et vos amis sur tous vos appareils. Gmail, Outlook, Yahoo, iCloud et d’autres fournisseurs fonctionnent. Votre progression d’invité est conservée.',
  'Signing out…': 'Déconnexion…',
  'Sign out': 'Se déconnecter',
  'Create account or sign in': 'Créer un compte ou se connecter',
  'Your stats': 'Vos statistiques',
  'Games played': 'Parties jouées',
  Wins: 'Victoires',
  'Win rate': 'Taux de victoire',
  'Chips won': 'Jetons gagnés',
  'Best win streak': 'Meilleure série de victoires',
  'Tokens captured': 'Pions capturés',
  'YOUR CIRCLE': 'VOTRE CERCLE',
  Friends: 'Amis',
  '{count} added': '{count} ajouté(s)',
  'None yet': 'Aucun pour l’instant',
  'Friend requests': 'Demandes d’ami',
  'Friend requests · {count} waiting': 'Demandes d’ami · {count} en attente',
  'Level {level} · wants to be your friend': 'Niveau {level} · veut être votre ami',
  'Accept friend request from {name}': 'Accepter la demande d’ami de {name}',
  Accept: 'Accepter',
  'Decline friend request from {name}': 'Refuser la demande d’ami de {name}',
  Decline: 'Refuser',
  'Remove {name} from friends': 'Retirer {name} de vos amis',
  'Removing…': 'Suppression…',
  Remove: 'Retirer',
  'No friends yet. Tap a player’s picture at a table, then choose':
    'Pas encore d’amis. Touchez la photo d’un joueur à une table, puis choisissez',
  'Add friend': 'Ajouter en ami',
  'They get a request to accept or decline here.':
    'Il reçoit une demande à accepter ou refuser ici.',
  'Sent friend requests': 'Demandes envoyées',
  'Waiting for an answer': 'En attente de réponse',
  'Request sent': 'Demande envoyée',
  'Cancel friend request to {name}': 'Annuler la demande d’ami à {name}',
  'Cancelling…': 'Annulation…',
  MODERATION: 'MODÉRATION',
  'Blocked players': 'Joueurs bloqués',
  '{count} blocked': '{count} bloqué(s)',
  'Chat hidden at your tables': 'Chat masqué à vos tables',
  'Unblock {name}': 'Débloquer {name}',
  'Unblocking…': 'Déblocage…',
  Unblock: 'Débloquer',
  'YOUR LOOK': 'VOTRE STYLE',
  'At the table': 'À la table',
  Boutique: 'Boutique',
  Board: 'Plateau',
  Dice: 'Dé',
  Avatar: 'Avatar',
  'Sound effects': 'Effets sonores',
  'Dice, captures and wins.': 'Dés, captures et victoires.',
  'Back up account': 'Sauvegarder le compte',
  'Recovery code is set. Create a new one to replace it.':
    'Le code de récupération est défini. Créez-en un nouveau pour le remplacer.',
  'Create a recovery code to open this profile on another device.':
    'Créez un code de récupération pour ouvrir ce profil sur un autre appareil.',
  'Restore account': 'Restaurer un compte',
  'Have a recovery code? Move that account to this device.':
    'Vous avez un code de récupération ? Passez ce compte sur cet appareil.',
  'Download my data': 'Télécharger mes données',
  'Preparing your file…': 'Préparation de votre fichier…',
  'Get a JSON copy of your profile and game history.':
    'Obtenez une copie JSON de votre profil et de votre historique de parties.',
  'Dice fairness': 'Équité des dés',
  'Reveal seeds and verify every roll from your past games.':
    'Révélez les graines et vérifiez chaque lancer de vos parties passées.',
  'Privacy Policy': 'Politique de confidentialité',
  'What we store, why we store it, and how to delete it.':
    'Ce que nous stockons, pourquoi, et comment le supprimer.',
  'Terms of Use': 'Conditions d’utilisation',
  'Free-play rules, fair play and purchase terms.':
    'Règles du jeu gratuit, fair-play et conditions d’achat.',
  'Play chips only': 'Jetons de jeu uniquement',
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'Les jetons n’ont aucune valeur en espèces et ne peuvent pas être encaissés. Les pauses bonus ne bloquent jamais le jeu.',
  'Delete account': 'Supprimer le compte',
  'Erase your profile, stats, friends, sign-in details and purchase history.':
    'Effacez votre profil, vos statistiques, vos amis, vos identifiants de connexion et votre historique d’achats.',
  'HOUSE RULES': 'RÈGLES DE LA MAISON',
  'How to play': 'Comment jouer',
  'PRIVACY POLICY': 'POLITIQUE DE CONFIDENTIALITÉ',
  'TERMS OF USE': 'CONDITIONS D’UTILISATION',

  'Free-play rules and fair play.': 'Règles du jeu gratuit et fair-play.',
  'Erase your profile, stats, friends and sign-in details.':
    'Effacez votre profil, vos statistiques, vos amis et vos identifiants de connexion.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.':
    'Ludo Lotus utilise un compte invité stocké sur cet appareil, ou un compte avec une adresse e-mail que vous choisissez d’ajouter. Nous conservons un ID de compte aléatoire, votre nom affiché, vos statistiques de jeu, vos amis, les joueurs bloqués, vos jetons, vos cosmétiques, l’état de vos récompenses quotidiennes et l’historique d’équité des dés.',
  'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus est un jeu gratuit, avec jetons de jeu uniquement. Les jetons et les cosmétiques n’ont aucune valeur en espèces et ne peuvent pas être échangés contre de l’argent. Vous pouvez jouer en invité ou ajouter une adresse e-mail, une connexion Google ou Microsoft pour garder votre progression.',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.':
    'Cela efface votre profil, vos statistiques, vos jetons, vos cosmétiques, vos amis, votre liste de joueurs bloqués et vos identifiants de connexion. C’est irréversible. Toute partie en cours confiera votre place à un bot.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.':
    'Ludo Lotus utilise un compte invité stocké sur cet appareil, ou un compte avec une adresse e-mail que vous choisissez d’ajouter. Nous conservons un ID de compte aléatoire, votre nom affiché, vos statistiques de jeu, vos amis, les joueurs bloqués, vos jetons, vos cosmétiques, l’état de vos récompenses quotidiennes, l’historique d’équité des dés et vos achats.',
  'If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.':
    'Si vous ajoutez une adresse e-mail ou utilisez la connexion Google ou Microsoft, nous conservons aussi votre adresse e-mail et soit un hachage à sens unique de votre mot de passe, soit votre ID de compte Google ou Microsoft. Nous conservons aussi le chat de la table pendant qu’une partie est ouverte, et les signalements de modération pour la sécurité. Nous ne collectons pas votre vrai nom, votre numéro de téléphone ni vos données bancaires.',
  'Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.':
    'Les données servent uniquement à faire fonctionner le jeu, à garantir un jeu équitable et à gérer les abus. Nous ne vendons pas de données personnelles. Vous pouvez retirer les personnes de votre liste d’amis à tout moment et supprimer tout votre compte depuis cet écran.',
  'Questions about your data can be sent to': 'Les questions sur vos données peuvent être envoyées à',
  'the support contact listed in the app': 'le contact d’assistance indiqué dans l’application',
  'This is a play-chips-only game.':
    'Ceci est un jeu avec jetons de jeu uniquement.',
  'Open the full Privacy Policy': 'Ouvrir la Politique de confidentialité complète',
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'Ludo Lotus est un jeu gratuit, avec jetons de jeu uniquement. Les jetons, les cosmétiques et les objets du Jardin de Lotus n’ont aucune valeur en espèces et ne peuvent pas être échangés contre de l’argent. Vous pouvez jouer en invité ou ajouter une adresse e-mail, une connexion Google ou Microsoft pour garder votre progression.',
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':
    'Jouez fair-play. N’utilisez pas de bots, de scripts, de comptes multiples pour exploiter les tables, ni de chat abusif. Nous pouvons retirer les joueurs qui enfreignent les règles. Les temps écoulés et les déconnexions sont régis par les règles du jeu : après plusieurs temps écoulés, ou à la fin du délai de reconnexion, un bot termine la place et la mise reste dans le prix en jeu.',
  'Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.':
    'Les lancers de dés utilisent une graine serveur engagée et une graine client publique. Vous pouvez vérifier chaque lancer passé dans Équité des dés. Le jeu est fourni tel quel, sans garantie de service ininterrompu ni de résultat particulier.',
  'Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.':
    'Les prix des packs de jetons et le moyen de paiement sont indiqués avant le paiement. Les achats de jetons et de cosmétiques sont définitifs, sauf si la loi exige un remboursement. Les cosmétiques n’ont aucune valeur en espèces.',
  'We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to':
    'Nous pouvons suspendre les comptes qui enfreignent ces règles. Un joueur suspendu ne peut pas rejoindre de table ni utiliser le chat. Les questions peuvent être envoyées à',
  'Open the full Terms of Use': 'Ouvrir les Conditions d’utilisation complètes',

  'DELETE ACCOUNT': 'SUPPRIMER LE COMPTE',
  'Delete this account?': 'Supprimer ce compte ?',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.':
    'Cela efface votre profil, vos statistiques, vos jetons, vos cosmétiques, vos amis, votre liste de joueurs bloqués, vos identifiants de connexion et votre historique d’achats. C’est irréversible. Toute partie ou salon en cours confiera votre place à un bot.',
  'Keep account': 'Garder le compte',
  'Deleting…': 'Suppression…',
  'Delete for good': 'Supprimer définitivement',
  'ACCOUNT RECOVERY': 'RÉCUPÉRATION DE COMPTE',
  'Back up this account': 'Sauvegarder ce compte',
  'A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.':
    'Un code de récupération vous permet d’ouvrir ce profil sur un autre appareil. Gardez-le secret : toute personne qui a le code peut prendre le contrôle de ce compte. Créer un nouveau code remplace l’ancien.',
  'Write this code down now. It is not shown again. Restoring the account signs out the old device.':
    'Notez ce code maintenant. Il ne sera plus affiché. Restaurer le compte déconnecte l’ancien appareil.',
  'Copy code': 'Copier le code',
  'Creating…': 'Création…',
  'Replace code': 'Remplacer le code',
  'Create code': 'Créer un code',
  'RESTORE ACCOUNT': 'RESTAURER UN COMPTE',
  'Move an account to this device': 'Déplacer un compte sur cet appareil',
  'Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.':
    'Saisissez le code de récupération de votre autre appareil. Cet appareil passe à ce profil, et l’ancien appareil est déconnecté et redémarre en nouvel invité.',
  'Recovery code': 'Code de récupération',
  'Restoring…': 'Restauration…',

  'Create your account': 'Créez votre compte',
  'Welcome back': 'Bon retour',
  'Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.':
    'Utilisez n’importe quelle adresse e-mail et un mot de passe pour retrouver vos jetons, votre niveau et vos amis sur tous vos appareils. Votre progression d’invité vous suit.',
  'Sign in with your email and password to open your account on this device.':
    'Connectez-vous avec votre e-mail et votre mot de passe pour ouvrir votre compte sur cet appareil.',
  'Account option': 'Option de compte',
  'Create account': 'Créer un compte',
  'Sign in': 'Se connecter',
  'Continue with Google': 'Continuer avec Google',
  'Google sign-in is not available on this server yet.':
    'La connexion Google n’est pas encore disponible sur ce serveur.',
  'Continue with Microsoft': 'Continuer avec Microsoft',
  'Microsoft sign-in is not available on this server yet. Email works with every provider.':
    'La connexion Microsoft n’est pas encore disponible sur ce serveur. L’e-mail fonctionne avec tous les fournisseurs.',
  'or use any email address': 'ou utilisez n’importe quelle adresse e-mail',
  'Email address': 'Adresse e-mail',
  Password: 'Mot de passe',
  'At least 8 characters': 'Au moins 8 caractères',
  'Your password': 'Votre mot de passe',
  'Hide password': 'Masquer le mot de passe',
  'Show password': 'Afficher le mot de passe',
  'Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.':
    'Fonctionne avec tous les fournisseurs d’e-mail. Utilisez au moins 8 caractères et un mot de passe que vous n’utilisez nulle part ailleurs.',
  'Please wait…': 'Veuillez patienter…',
  'Not now': 'Pas maintenant',
  'By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.':
    'En continuant, vous acceptez les Conditions d’utilisation et la Politique de confidentialité dans Profil. Nous utilisons votre e-mail uniquement pour la connexion et l’assistance du compte.',
  'DISPLAY NAME': 'NOM AFFICHÉ',
  'What should the table call you?': 'Comment voulez-vous qu’on vous appelle à la table ?',
  'Display name': 'Nom affiché',
  'Your name': 'Votre nom',
  '2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.':
    '2 à 16 caractères. Lettres, chiffres, espaces et ponctuation simple. Pas de mots offensants ni de coordonnées.',
  'Saving…': 'Enregistrement…',
  'Save name': 'Enregistrer le nom',
  'Notifications are off.': 'Les notifications sont désactivées.',
  'Notifications are on for this device.': 'Les notifications sont activées sur cet appareil.',
  'Notifications': 'Notifications',
  'This browser cannot show notifications. On iPhone, add the app to your Home Screen first.': 'Ce navigateur ne peut pas afficher de notifications. Sur iPhone, ajoutez d’abord l’app à l’écran d’accueil.',
  'Notifications are blocked. Allow them in your browser settings for this site.': 'Les notifications sont bloquées. Autorisez-les dans les réglages du navigateur pour ce site.',
  'On for this device: your turn, friend requests and friends online.': 'Activées sur cet appareil : votre tour, demandes d’ami et amis en ligne.',
  'Get alerts for your turn, friend requests and when friends come online.': 'Recevez des alertes pour votre tour, les demandes d’ami et quand vos amis se connectent.',
  'This browser cannot show notifications.': 'Ce navigateur ne peut pas afficher de notifications.',
  'Notifications are blocked in your browser settings.': 'Les notifications sont bloquées dans les réglages de votre navigateur.',
  'Notifications were not allowed.': 'Les notifications n’ont pas été autorisées.',
  'Notifications are not available right now.': 'Les notifications ne sont pas disponibles pour le moment.',
  'Notifications are not ready yet. Reload the app and try again.': 'Les notifications ne sont pas encore prêtes. Rechargez l’app et réessayez.',
  'Could not turn on notifications.': 'Impossible d’activer les notifications.',
  'Send test notification': 'Envoyer une notification de test',
  'Test notification sent. Check your device.': 'Notification de test envoyée. Vérifiez votre appareil.',
  'Turn on notifications on this device first.': 'Activez d’abord les notifications sur cet appareil.',
  'Could not send the test notification.': 'Impossible d’envoyer la notification de test.',
};

export default dict;
