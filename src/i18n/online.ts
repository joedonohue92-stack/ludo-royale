import type { Dict } from './types';

type TranslatedLang = 'es' | 'fr' | 'pt' | 'hi' | 'bn' | 'mr' | 'te' | 'ta' | 'gu' | 'kn' | 'ml' | 'pa';

/** Lobby online count strings, translated for every app language. */
export const ONLINE_DICTS: Record<TranslatedLang, Dict> = {
  es: {
    '{count} players online': '{count} jugadores en línea',
    '1 player online': '1 jugador en línea'
  },
  fr: {
    '{count} players online': '{count} joueurs en ligne',
    '1 player online': '1 joueur en ligne'
  },
  pt: {
    '{count} players online': '{count} jogadores on-line',
    '1 player online': '1 jogador on-line'
  },
  hi: {
    '{count} players online': '{count} खिलाड़ी ऑनलाइन',
    '1 player online': '1 खिलाड़ी ऑनलाइन'
  },
  bn: {
    '{count} players online': '{count} জন খেলোয়াড় অনলাইনে',
    '1 player online': '1 জন খেলোয়াড় অনলাইনে'
  },
  mr: {
    '{count} players online': '{count} खेळाडू ऑनलाइन',
    '1 player online': '1 खेळाडू ऑनलाइन'
  },
  te: {
    '{count} players online': '{count} మంది ఆటగాళ్లు ఆన్‌లైన్‌లో ఉన్నారు',
    '1 player online': '1 ఆటగాడు ఆన్‌లైన్‌లో ఉన్నారు'
  },
  ta: {
    '{count} players online': '{count} வீரர்கள் ஆன்லைனில் உள்ளனர்',
    '1 player online': '1 வீரர் ஆன்லைனில் உள்ளார்'
  },
  gu: {
    '{count} players online': '{count} ખેલાડીઓ ઑનલાઇન છે',
    '1 player online': '1 ખેલાડી ઑનલાઇન છે'
  },
  kn: {
    '{count} players online': '{count} ಆಟಗಾರರು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದಾರೆ',
    '1 player online': '1 ಆಟಗಾರ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದಾರೆ'
  },
  ml: {
    '{count} players online': '{count} കളിക്കാർ ഓൺലൈനിലുണ്ട്',
    '1 player online': '1 കളിക്കാരൻ ഓൺലൈനിലുണ്ട്'
  },
  pa: {
    '{count} players online': '{count} ਖਿਡਾਰੀ ਆਨਲਾਈਨ ਹਨ',
    '1 player online': '1 ਖਿਡਾਰੀ ਆਨਲਾਈਨ ਹੈ'
  }
};
