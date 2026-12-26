import type { Dict } from '../types';

/** French strings for the private room and dice fairness screens. */
const dict: Dict = {
  'Invite link copied. Send it to a friend.': 'Lien d’invitation copié. Envoyez-le à un ami.',
  'Share this room code: {code}': 'Partagez ce code de salon : {code}',
  'Room code copied.': 'Code de salon copié.',
  'Room code: {code}': 'Code de salon : {code}',
  'Leave room': 'Quitter le salon',
  'PRIVATE TABLE': 'TABLE PRIVÉE',
  'Ludo Table': 'Table de Ludo',
  'Copy invite link': 'Copier le lien d’invitation',
  'ROOM CODE': 'CODE DU SALON',
  'Room code {code}': 'Code du salon {code}',
  'Copy code': 'Copier le code',
  'Friends who open the link join this free table. No entry fee, no XP and no chip rewards.':
    'Les amis qui ouvrent le lien rejoignent cette table gratuite. Pas de frais d’entrée, pas d’XP et pas de récompense en jetons.',
  ENTRY: 'ENTRÉE',
  REWARDS: 'RÉCOMPENSES',
  None: 'Aucune',
  SEATS: 'PLACES',
  'THE TABLE': 'LA TABLE',
  Players: 'Joueurs',
  '2–4 seats': '2–4 places',
  Host: 'Hôte',
  Bot: 'Bot',
  'Reconnecting…': 'Reconnexion…',
  Seated: 'Installé',
  'Open seat': 'Place libre',
  'Invite a friend or add a bot': 'Invitez un ami ou ajoutez un bot',
  'Shuffling the deck…': 'Préparation de la table…',
  'Start game': 'Démarrer la partie',
  'Seating the bot…': 'Installation du bot…',
  'Add a bot': 'Ajouter un bot',
  'You need at least two seats to start. Add a bot or invite a friend.':
    'Il faut au moins deux joueurs pour commencer. Ajoutez un bot ou invitez un ami.',
  'Private games are just for fun. No entry fee, no XP and no chips are won or lost.':
    'Les parties privées sont juste pour le plaisir. Pas de frais d’entrée, on ne gagne ni ne perd d’XP ni de jetons.',
  'Waiting for {name}': 'En attente de {name}',
  'the host': 'l’hôte',
  'The game starts when the host deals you in.': 'La partie commence quand l’hôte vous fait entrer.',

  'Could not verify this proof.': 'Impossible de vérifier cette preuve.',
  Latest: 'Dernière',
  'Ludo table': 'Table de Ludo',
  'You won': 'Vous avez gagné',
  '{players} players · {rolls} rolls · {seeds}': '{players} joueurs · {rolls} lancers · {seeds}',
  '{count} player seed mixed': '{count} graine de joueur mélangée',
  '{count} player seeds mixed': '{count} graines de joueurs mélangées',
  'server fallback client seed': 'graine client de repli du serveur',
  Verified: 'Vérifié',
  Failed: 'Échec',
  'Proof ready': 'Preuve prête',
  'Game ID': 'ID de partie',
  'Seed fingerprint (SHA-256, shown before roll 1)':
    'Empreinte de la graine (SHA-256, affichée avant le 1er lancer)',
  'Server seed (revealed after the game)': 'Graine serveur (révélée après la partie)',
  'Client seed (locked before roll 1)': 'Graine client (fixée avant le 1er lancer)',
  'Show all {count} rolled numbers': 'Afficher les {count} numéros tirés',
  'Roll {number}': 'Lancer {number}',
  'Verified: the fingerprint matches the revealed seed, and all {count} rolls match the formula.':
    'Vérifié : l’empreinte correspond à la graine révélée et les {count} lancers suivent la formule.',
  'This record did not match.': 'Ce relevé ne correspond pas.',
  'The fingerprint does not match the revealed server seed.':
    'L’empreinte ne correspond pas à la graine serveur révélée.',
  'Rolls {list} differed.': 'Les lancers {list} diffèrent.',
  'Checking…': 'Vérification…',
  'Verify again': 'Vérifier à nouveau',
  'Verify all rolls': 'Vérifier tous les lancers',
  'Proof copied': 'Preuve copiée',
  'Copy proof': 'Copier la preuve',
  'Could not load your proofs.': 'Impossible de charger vos preuves.',
  'Back to profile': 'Retour au profil',
  'PROVABLY FAIR': 'ÉQUITÉ VÉRIFIABLE',
  'Dice fairness': 'Équité des dés',
  'HOW A ROLL IS MADE': 'COMMENT SE FAIT UN LANCER',
  'Open proof for every roll.': 'Preuve ouverte pour chaque lancer.',
  'Before roll 1, the server locks a secret seed and shows you its SHA-256 fingerprint. Player devices also add random seeds. When the game ends, the server reveals its secret seed.':
    'Avant le 1er lancer, le serveur fixe une graine secrète et vous montre son empreinte SHA-256. Les appareils des joueurs ajoutent aussi des graines aléatoires. À la fin de la partie, le serveur révèle sa graine secrète.',
  'You can then recompute every roll from those seeds and compare it with what you saw. Board positions, players, turns and chip amounts are never used in the roll.':
    'Vous pouvez ensuite recalculer chaque lancer à partir de ces graines et le comparer à ce que vous avez vu. Les positions du plateau, les joueurs, les tours et les montants de jetons ne sont jamais utilisés dans le lancer.',
  'This page lets you check the maths for yourself. It is not a third-party gaming licence or audit certificate.':
    'Cette page vous permet de vérifier les calculs vous-même. Ce n’est ni une licence de jeu tierce ni un certificat d’audit.',
  'THE FORMULA · {algorithm}': 'LA FORMULE · {algorithm}',
  'Key = the revealed server seed. Text =': 'Clé = la graine serveur révélée. Texte =',
  ', starting with attempt 0.': ', en commençant par la tentative 0.',
  'Read the first 4 bytes of the result as a big-endian number from 0 to 4,294,967,295.':
    'Lisez les 4 premiers octets du résultat comme un nombre big-endian de 0 à 4 294 967 295.',
  'If the number is under {limit}, the die is': 'Si le nombre est inférieur à {limit}, le dé est',
  'Otherwise add 1 to': 'Sinon, ajoutez 1 à',
  'and try again.': 'et réessayez.',
  'The fingerprint check uses SHA-256. It proves that the revealed server seed is the same seed that was committed before the first roll.':
    'La vérification de l’empreinte utilise SHA-256. Elle prouve que la graine serveur révélée est la même que celle fixée avant le premier lancer.',
  'REVEALED GAMES': 'PARTIES RÉVÉLÉES',
  'Your last games': 'Vos dernières parties',
  'Last 12': '12 dernières',
  'Loading your proofs…': 'Chargement de vos preuves…',
  'No finished games yet.': 'Aucune partie terminée pour le moment.',
  'Finish a game, then come back here. Its server seed will be revealed, and you can verify every roll.':
    'Terminez une partie, puis revenez ici. Sa graine serveur sera révélée et vous pourrez vérifier chaque lancer.'
};

export default dict;
