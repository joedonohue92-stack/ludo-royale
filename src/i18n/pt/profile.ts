import type { Dict } from '../types';

/** Profile screen (Brazilian Portuguese). */
const dict: Dict = {
  'Each player starts with four tokens in their yard.':
    'Cada jogador começa com quatro peças na sua base.',
  'Roll a 6 to move a token onto your coloured start square.':
    'Tire um 6 para mover uma peça até a sua casa de saída colorida.',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.':
    'Ande no sentido horário pelo número do dado. As peças podem dividir uma casa; não há bloqueios.',
  'Land on an opponent on a normal square to send them back to their yard.':
    'Pare em um adversário em uma casa normal para mandá-lo de volta à base.',
  'Start squares and star squares are safe. No token can be captured there.':
    'Casas de saída e casas de estrela são seguras. Nenhuma peça pode ser capturada ali.',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.':
    'Um 6, uma captura ou uma peça que chega em casa dá outra rolagem. Três 6 seguidos passam a vez.',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.':
    'Você tem 10 segundos para rolar e 10 segundos para escolher um movimento. Se o tempo acabar, o jogo age por você. Depois de {max} tempos esgotados, o próximo remove você do jogo e um bot assume. No passe e jogue e em mesas com um só humano e bots não há cronômetro de turno.',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.':
    'Se você se desconectar, o jogo automático cobre as suas vezes e o seu lugar fica guardado por cerca de 90 segundos para você voltar. Se não voltar a tempo, um bot assume o seu lugar e a sua entrada fica no prêmio acumulado.',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.':
    'O primeiro jogador que levar as quatro peças para casa ganha o primeiro lugar e o prêmio. O jogo continua até um segundo jogador terminar; o segundo lugar recebe a entrada de volta.',

  '{name} removed from friends.': '{name} não está mais na sua lista de amigos.',
  'Could not remove friend.': 'Não foi possível remover o amigo.',
  '{name} is now your friend.': '{name} agora é seu amigo.',
  'Request from {name} declined.': 'Pedido de {name} recusado.',
  'Could not answer the friend request.': 'Não foi possível responder ao pedido de amizade.',
  'Request to {name} cancelled.': 'Pedido para {name} cancelado.',
  'Could not cancel the request.': 'Não foi possível cancelar o pedido.',
  'Could not unblock player.': 'Não foi possível desbloquear o jogador.',
  '{name} unblocked.': '{name} foi desbloqueado.',
  'Could not create a recovery code.': 'Não foi possível criar o código de recuperação.',
  'Recovery code copied.': 'Código de recuperação copiado.',
  'Select the code and copy it by hand.': 'Selecione o código e copie manualmente.',
  'Enter your recovery code.': 'Digite o seu código de recuperação.',
  'Could not restore that account.': 'Não foi possível restaurar essa conta.',
  'Your data file was downloaded.': 'O arquivo dos seus dados foi baixado.',
  'Could not export your data.': 'Não foi possível exportar os seus dados.',
  'Enter your email address.': 'Digite o seu e-mail.',
  'Use at least 8 characters for your password.': 'Use pelo menos 8 caracteres na sua senha.',
  'Account created. Your progress is saved.': 'Conta criada. O seu progresso está salvo.',
  'Signed in.': 'Login feito.',
  'Could not continue.': 'Não foi possível continuar.',
  'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.':
    'O login com Google ainda não está configurado neste servidor. Adicione GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET.',
  'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.':
    'O login com Microsoft ainda não está configurado neste servidor. Adicione MICROSOFT_CLIENT_ID e MICROSOFT_CLIENT_SECRET.',
  'Could not start {provider} sign-in.': 'Não foi possível iniciar o login com {provider}.',
  'Signed out. You are now playing as a guest.': 'Você saiu da conta. Agora está jogando como convidado.',
  'Could not sign out.': 'Não foi possível sair da conta.',
  'Could not delete your account.': 'Não foi possível excluir a sua conta.',
  'Display name updated.': 'Nome de exibição atualizado.',
  'Could not update your name.': 'Não foi possível atualizar o seu nome.',

  'Account suspended': 'Conta suspensa',
  'You cannot join tables or use chat until': 'Você não pode entrar em mesas nem usar o chat até',
  'Reason: {reason}.': 'Motivo: {reason}.',
  'MEMBER SINCE {date}': 'MEMBRO DESDE {date}',
  'Change name': 'Mudar nome',
  'PLAYER LEVEL': 'NÍVEL DE JOGADOR',
  'Top level reached': 'Nível máximo alcançado',
  '{xp} XP to reach level {level}': '{xp} XP para chegar ao nível {level}',
  'Next unlock: {name}': 'Próximo desbloqueio: {name}',
  'Keep rolling to climb the ranks.': 'Continue rolando para subir de posição.',
  'Reach level {level} to earn +{amount} chips.': 'Chegue ao nível {level} para ganhar +{amount} fichas.',
  'YOUR ACCOUNT': 'SUA CONTA',
  'Signed in': 'Sessão iniciada',
  'Playing as a guest': 'Jogando como convidado',
  'Google linked': 'Google vinculado',
  'Microsoft linked': 'Microsoft vinculado',
  'Email + password': 'E-mail + senha',
  'Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.':
    'Adicione qualquer e-mail para manter suas fichas, nível e amigos em qualquer aparelho. Gmail, Outlook, Yahoo, iCloud e outros provedores funcionam. O seu progresso de convidado continua com você.',
  'Signing out…': 'Saindo da conta…',
  'Sign out': 'Sair da conta',
  'Create account or sign in': 'Criar conta ou entrar',
  'Your stats': 'Suas estatísticas',
  'Games played': 'Partidas jogadas',
  Wins: 'Vitórias',
  'Win rate': 'Taxa de vitórias',
  'Chips won': 'Fichas ganhas',
  'Best win streak': 'Melhor sequência de vitórias',
  'Tokens captured': 'Peças capturadas',
  'YOUR CIRCLE': 'SEU CÍRCULO',
  Friends: 'Amigos',
  '{count} added': '{count} adicionados',
  'None yet': 'Nenhum ainda',
  'Friend requests': 'Pedidos de amizade',
  'Friend requests · {count} waiting': 'Pedidos de amizade · {count} aguardando',
  'Level {level} · wants to be your friend': 'Nível {level} · quer ser seu amigo',
  'Accept friend request from {name}': 'Aceitar pedido de amizade de {name}',
  Accept: 'Aceitar',
  'Decline friend request from {name}': 'Recusar pedido de amizade de {name}',
  Decline: 'Recusar',
  'Remove {name} from friends': 'Remover {name} dos amigos',
  'Removing…': 'Removendo…',
  Remove: 'Remover',
  'No friends yet. Tap a player’s picture at a table, then choose':
    'Nenhum amigo ainda. Toque na foto de um jogador em uma mesa e escolha',
  'Add friend': 'Adicionar amigo',
  'They get a request to accept or decline here.':
    'A pessoa recebe um pedido para aceitar ou recusar aqui.',
  'Sent friend requests': 'Pedidos enviados',
  'Waiting for an answer': 'Aguardando resposta',
  'Request sent': 'Pedido enviado',
  'Cancel friend request to {name}': 'Cancelar pedido de amizade para {name}',
  'Cancelling…': 'Cancelando…',
  MODERATION: 'MODERAÇÃO',
  'Blocked players': 'Jogadores bloqueados',
  '{count} blocked': '{count} bloqueados',
  'Chat hidden at your tables': 'Chat oculto nas suas mesas',
  'Unblock {name}': 'Desbloquear {name}',
  'Unblocking…': 'Desbloqueando…',
  Unblock: 'Desbloquear',
  'YOUR LOOK': 'SEU VISUAL',
  'At the table': 'Na mesa',
  Boutique: 'Boutique',
  Board: 'Tabuleiro',
  Dice: 'Dado',
  Avatar: 'Avatar',
  'Sound effects': 'Efeitos sonoros',
  'Dice, captures and wins.': 'Dados, capturas e vitórias.',
  'Back up account': 'Fazer backup da conta',
  'Recovery code is set. Create a new one to replace it.':
    'O código de recuperação está ativo. Crie um novo para substituí-lo.',
  'Create a recovery code to open this profile on another device.':
    'Crie um código de recuperação para abrir este perfil em outro aparelho.',
  'Restore account': 'Restaurar conta',
  'Have a recovery code? Move that account to this device.':
    'Tem um código de recuperação? Traga essa conta para este aparelho.',
  'Download my data': 'Baixar meus dados',
  'Preparing your file…': 'Preparando o seu arquivo…',
  'Get a JSON copy of your profile and game history.':
    'Receba uma cópia em JSON do seu perfil e do seu histórico de jogos.',
  'Dice fairness': 'Transparência dos dados',
  'Reveal seeds and verify every roll from your past games.':
    'Revele as sementes e verifique cada rolagem das suas partidas anteriores.',
  'Privacy Policy': 'Política de Privacidade',
  'What we store, why we store it, and how to delete it.':
    'O que guardamos, por que guardamos e como apagar.',
  'Terms of Use': 'Termos de Uso',
  'Free-play rules, fair play and purchase terms.':
    'Regras de jogo grátis, jogo limpo e condições de compra.',
  'Play chips only': 'Só fichas de jogo',
  'Chips have no cash value and cannot be cashed out. Bonus breaks never block play.': 'As fichas não têm valor em dinheiro e não podem ser sacadas. As pausas bônus nunca bloqueiam o jogo.',
  'Delete account': 'Excluir conta',
  'Erase your profile, stats, friends, sign-in details and purchase history.':
    'Apaga seu perfil, estatísticas, amigos, dados de login e histórico de compras.',
  'HOUSE RULES': 'REGRAS DA CASA',
  'How to play': 'Como jogar',
  'PRIVACY POLICY': 'POLÍTICA DE PRIVACIDADE',
  'TERMS OF USE': 'TERMOS DE USO',

  'Free-play rules and fair play.': 'Regras de jogo grátis e jogo limpo.',
  'Erase your profile, stats, friends and sign-in details.':
    'Apaga seu perfil, estatísticas, amigos e dados de login.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.':
    'O Ludo Lotus usa uma conta de convidado guardada neste aparelho, ou uma conta com um e-mail que você decida adicionar. Guardamos um ID de conta aleatório, seu nome de exibição, estatísticas de jogo, amigos, jogadores bloqueados, fichas, itens, status das recompensas diárias e histórico de transparência dos dados.',
  'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'O Ludo Lotus é um jogo gratuito, só de fichas. Fichas e itens não têm valor em dinheiro e não podem ser trocados por dinheiro. Você pode jogar como convidado ou adicionar um e-mail, login com Google ou login com Microsoft para manter o seu progresso.',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.':
    'Isto apaga o seu perfil, estatísticas, fichas, itens, amigos, lista de bloqueados e dados de login. Não é possível desfazer. Qualquer jogo em que você esteja passará o seu lugar para um bot.',
  'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.':
    'O Ludo Lotus usa uma conta de convidado guardada neste aparelho, ou uma conta com um e-mail que você decida adicionar. Guardamos um ID de conta aleatório, seu nome de exibição, estatísticas de jogo, amigos, jogadores bloqueados, fichas, itens, status das recompensas diárias, histórico de transparência dos dados e registros de compra.',
  'If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.':
    'Se você adicionar um e-mail ou usar o login com Google ou Microsoft, também guardamos o seu e-mail e um hash de mão única da sua senha ou o ID da sua conta Google ou Microsoft. Também guardamos o chat da mesa enquanto um jogo está aberto e denúncias de moderação por segurança. Não coletamos seu nome real, telefone nem dados de cartão.',
  'Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.':
    'Os dados são usados apenas para operar o jogo, manter o jogo limpo e tratar abusos. Não vendemos dados pessoais. Você pode remover pessoas da sua lista de amigos a qualquer momento e pode excluir a sua conta inteira nesta tela.',
  'Questions about your data can be sent to': 'Dúvidas sobre os seus dados podem ser enviadas para',
  'the support contact listed in the app': 'o contato de suporte indicado no app',
  'This is a play-chips-only game.': 'Este é um jogo só de fichas.',
  'Open the full Privacy Policy': 'Abrir a Política de Privacidade completa',
  'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.':
    'O Ludo Lotus é um jogo gratuito, só de fichas. Fichas, itens e objetos do Jardim de Lótus não têm valor em dinheiro e não podem ser trocados por dinheiro. Você pode jogar como convidado ou adicionar um e-mail, login com Google ou login com Microsoft para manter o seu progresso.',
  'Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.':
    'Jogue limpo. Não use bots, scripts, várias contas para explorar mesas nem chat abusivo. Podemos remover jogadores que quebrarem as regras. Tempos esgotados e desconexões seguem as regras do jogo: após vários tempos esgotados, ou quando o tempo de reconexão termina, um bot completa o lugar e a entrada fica no prêmio acumulado.',
  'Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.':
    'As rolagens de dados usam uma semente do servidor comprometida e uma semente pública do cliente. Você pode conferir cada rolagem anterior em Transparência dos dados. O jogo é fornecido como está, sem garantia de serviço ininterrupto nem de qualquer resultado específico.',
  'Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.':
    'Os preços dos pacotes de fichas e a forma de pagamento são mostrados antes de você pagar. Compras de fichas e itens são finais, exceto quando a lei exigir reembolso. Itens não têm valor em dinheiro.',
  'We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to':
    'Podemos suspender contas que quebrarem estas regras. Um jogador suspenso não pode entrar em mesas nem usar o chat. Dúvidas podem ser enviadas para',
  'Open the full Terms of Use': 'Abrir os Termos de Uso completos',

  'DELETE ACCOUNT': 'EXCLUIR CONTA',
  'Delete this account?': 'Excluir esta conta?',
  'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.':
    'Isto apaga o seu perfil, estatísticas, fichas, itens, amigos, lista de bloqueados, dados de login e histórico de compras. Não é possível desfazer. Qualquer jogo ou sala em que você esteja passará o seu lugar para um bot.',
  'Keep account': 'Manter conta',
  'Deleting…': 'Excluindo…',
  'Delete for good': 'Excluir de vez',
  'ACCOUNT RECOVERY': 'RECUPERAÇÃO DE CONTA',
  'Back up this account': 'Faça backup desta conta',
  'A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.':
    'Um código de recuperação permite abrir este perfil em outro aparelho. Mantenha-o em segredo: qualquer pessoa com o código pode assumir esta conta. Criar um código novo substitui o antigo.',
  'Write this code down now. It is not shown again. Restoring the account signs out the old device.':
    'Anote este código agora. Ele não será mostrado de novo. Restaurar a conta desconecta o aparelho antigo.',
  'Copy code': 'Copiar código',
  'Creating…': 'Criando…',
  'Replace code': 'Substituir código',
  'Create code': 'Criar código',
  'RESTORE ACCOUNT': 'RESTAURAR CONTA',
  'Move an account to this device': 'Trazer uma conta para este aparelho',
  'Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.':
    'Digite o código de recuperação do seu outro aparelho. Este aparelho passará para esse perfil, e o aparelho antigo será desconectado e começará como um novo convidado.',
  'Recovery code': 'Código de recuperação',
  'Restoring…': 'Restaurando…',

  'Create your account': 'Crie a sua conta',
  'Welcome back': 'Bem-vindo de volta',
  'Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.':
    'Use qualquer e-mail e uma senha para manter suas fichas, nível e amigos em qualquer aparelho. O seu progresso de convidado vai junto.',
  'Sign in with your email and password to open your account on this device.':
    'Entre com o seu e-mail e senha para abrir a sua conta neste aparelho.',
  'Account option': 'Opção de conta',
  'Create account': 'Criar conta',
  'Sign in': 'Entrar',
  'Continue with Google': 'Continuar com Google',
  'Google sign-in is not available on this server yet.':
    'O login com Google ainda não está disponível neste servidor.',
  'Continue with Microsoft': 'Continuar com Microsoft',
  'Microsoft sign-in is not available on this server yet. Email works with every provider.':
    'O login com Microsoft ainda não está disponível neste servidor. O e-mail funciona com qualquer provedor.',
  'or use any email address': 'ou use qualquer e-mail',
  'Email address': 'E-mail',
  Password: 'Senha',
  'At least 8 characters': 'Pelo menos 8 caracteres',
  'Your password': 'Sua senha',
  'Hide password': 'Ocultar senha',
  'Show password': 'Mostrar senha',
  'Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.':
    'Funciona com qualquer provedor de e-mail. Use pelo menos 8 caracteres e uma senha que você não use em outros lugares.',
  'Please wait…': 'Aguarde um momento…',
  'Not now': 'Agora não',
  'By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.':
    'Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade no Perfil. Usamos o seu e-mail apenas para login e suporte da conta.',
  'DISPLAY NAME': 'NOME DE EXIBIÇÃO',
  'What should the table call you?': 'Como a mesa deve te chamar?',
  'Display name': 'Nome de exibição',
  'Your name': 'Seu nome',
  '2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.':
    'De 2 a 16 caracteres. Letras, números, espaços e pontuação simples. Sem palavras ofensivas nem dados de contato.',
  'Saving…': 'Salvando…',
  'Save name': 'Salvar nome',
  'Notifications are off.': 'As notificações estão desativadas.',
  'Notifications are on for this device.': 'As notificações estão ativadas neste aparelho.',
  Notifications: 'Notificações',
  'This browser cannot show notifications. On iPhone, add the app to your Home Screen first.': 'Este navegador não pode mostrar notificações. No iPhone, adicione o app à Tela de Início primeiro.',
  'Notifications are blocked. Allow them in your browser settings for this site.': 'As notificações estão bloqueadas. Permita-as nas configurações do navegador para este site.',
  'On for this device: your turn, friend requests and friends online.': 'Ativadas neste aparelho: sua vez, pedidos de amizade e amigos on-line.',
  'Get alerts for your turn, friend requests and when friends come online.': 'Receba avisos da sua vez, de pedidos de amizade e quando amigos ficarem on-line.',
  'This browser cannot show notifications.': 'Este navegador não pode mostrar notificações.',
  'Notifications are blocked in your browser settings.': 'As notificações estão bloqueadas nas configurações do navegador.',
  'Notifications were not allowed.': 'As notificações não foram permitidas.',
  'Notifications are not available right now.': 'As notificações não estão disponíveis no momento.',
  'Notifications are not ready yet. Reload the app and try again.': 'As notificações ainda não estão prontas. Recarregue o app e tente de novo.',
  'Could not turn on notifications.': 'Não foi possível ativar as notificações.',
  'Send test notification': 'Enviar notificação de teste',
  'Test notification sent. Check your device.': 'Notificação de teste enviada. Verifique seu aparelho.',
  'Turn on notifications on this device first.': 'Ative as notificações neste aparelho primeiro.',
  'Could not send the test notification.': 'Não foi possível enviar a notificação de teste.',
};

export default dict;
