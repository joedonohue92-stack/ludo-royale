/**
 * Text for Web Push notifications in every app language. The server builds
 * each notification in the language saved with the player's subscription, so
 * the tables live in shared code instead of the screen translation files.
 */

export const PUSH_LANGUAGES = [
  'en',
  'es',
  'fr',
  'pt',
  'hi',
  'bn',
  'mr',
  'te',
  'ta',
  'gu',
  'kn',
  'ml',
  'pa'
] as const;

export type PushLanguage = (typeof PUSH_LANGUAGES)[number];

export type PushKind =
  | 'turn'
  | 'friend-online'
  | 'friend-request'
  | 'friend-accepted'
  | 'test'
  | 'daily-bonus';

type PushTranslations = Record<Exclude<PushLanguage, 'en'>, Record<PushKind, string>>;

const ENGLISH: Record<PushKind, string> = {
  turn: 'It is your turn at the Ludo table. Come back within 90 seconds before a bot takes your seat.',
  'friend-online': '{name} is online. Tap to play a game.',
  'friend-request': '{name} sent you a friend request.',
  'friend-accepted': '{name} accepted your friend request.',
  test: 'Test notification. Push is on for this device.',
  'daily-bonus': 'Your daily bonus is still waiting. Claim it before the day resets.'
};

const TRANSLATIONS: PushTranslations = {
  es: {
    turn: 'Es tu turno en la mesa de Ludo. Vuelve dentro de 90 segundos, antes de que un bot ocupe tu asiento.',
    'friend-online': '{name} está en línea. Toca para jugar una partida.',
    'friend-request': '{name} te envió una solicitud de amistad.',
    'friend-accepted': '{name} aceptó tu solicitud de amistad.',
    test: 'Notificación de prueba. Las notificaciones están activadas en este dispositivo.',
    'daily-bonus': 'Tu bono diario sigue esperando. Reclámalo antes de que se reinicie el día.'
  },
  fr: {
    turn: 'C’est à vous de jouer à la table de Ludo. Revenez dans les 90 secondes avant qu’un bot ne prenne votre place.',
    'friend-online': '{name} est en ligne. Touchez pour jouer une partie.',
    'friend-request': '{name} vous a envoyé une demande d’ami.',
    'friend-accepted': '{name} a accepté votre demande d’ami.',
    test: 'Notification de test. Les notifications sont activées sur cet appareil.',
    'daily-bonus': 'Votre bonus quotidien vous attend encore. Récupérez-le avant la remise à zéro du jour.'
  },
  pt: {
    turn: 'É a sua vez na mesa de Ludo. Volte em até 90 segundos antes que um bot assuma a sua cadeira.',
    'friend-online': '{name} está on-line. Toque para jogar uma partida.',
    'friend-request': '{name} enviou um pedido de amizade.',
    'friend-accepted': '{name} aceitou seu pedido de amizade.',
    test: 'Notificação de teste. As notificações estão ativadas neste aparelho.',
    'daily-bonus': 'Seu bônus diário ainda está esperando. Resgate antes que o dia reinicie.'
  },
  hi: {
    turn: 'लूडो टेबल पर आपकी बारी है। बॉट आपकी सीट लेने से पहले 90 सेकंड में वापस आएँ।',
    'friend-online': '{name} ऑनलाइन है। गेम खेलने के लिए टैप करें।',
    'friend-request': '{name} ने आपको दोस्ती की रिक्वेस्ट भेजी है।',
    'friend-accepted': '{name} ने आपकी दोस्ती की रिक्वेस्ट स्वीकार कर ली।',
    test: 'टेस्ट सूचना। इस डिवाइस पर सूचनाएँ चालू हैं।',
    'daily-bonus': 'आपका दैनिक बोनस अभी भी इंतज़ार कर रहा है। दिन रीसेट होने से पहले इसे प्राप्त करें।'
  },
  bn: {
    turn: 'লুডো টেবিলে এখন আপনার পালা। বট আপনার সিট নেওয়ার আগে ৯০ সেকেন্ডের মধ্যে ফিরে আসুন।',
    'friend-online': '{name} অনলাইনে আছে। গেম খেলতে ট্যাপ করুন।',
    'friend-request': '{name} আপনাকে বন্ধুত্বের অনুরোধ পাঠিয়েছে।',
    'friend-accepted': '{name} আপনার বন্ধুত্বের অনুরোধ গ্রহণ করেছে।',
    test: 'পরীক্ষামূলক নোটিফিকেশন। এই ডিভাইসে নোটিফিকেশন চালু আছে।',
    'daily-bonus': 'আপনার দৈনিক বোনাস এখনও অপেক্ষা করছে। দিন রিসেট হওয়ার আগে এটি নিন।'
  },
  mr: {
    turn: 'लुडो टेबलवर आता तुमची पाळी आहे. बॉट तुमची जागा घेण्यापूर्वी 90 सेकंदांत परत या.',
    'friend-online': '{name} ऑनलाइन आहे. गेम खेळण्यासाठी टॅप करा.',
    'friend-request': '{name} ने तुम्हाला मैत्री विनंती पाठवली आहे.',
    'friend-accepted': '{name} ने तुमची मैत्री विनंती स्वीकारली.',
    test: 'चाचणी सूचना. या डिव्हाइसवर सूचना चालू आहेत.',
    'daily-bonus': 'तुमचा दैनिक बोनस अजूनही वाट पाहत आहे. दिवस रीसेट होण्यापूर्वी तो मिळवा.'
  },
  te: {
    turn: 'లూడో టేబుల్‌లో ఇది మీ వంతు. బాట్ మీ సీటును తీసుకునే ముందు 90 సెకన్లలోపు తిరిగి రండి.',
    'friend-online': '{name} ఆన్‌లైన్‌లో ఉన్నారు. గేమ్ ఆడటానికి ట్యాప్ చేయండి.',
    'friend-request': '{name} మీకు ఫ్రెండ్ రిక్వెస్ట్ పంపారు.',
    'friend-accepted': '{name} మీ ఫ్రెండ్ రిక్వెస్ట్‌ను అంగీకరించారు.',
    test: 'పరీక్ష నోటిఫికేషన్. ఈ పరికరంలో నోటిఫికేషన్‌లు ఆన్‌లో ఉన్నాయి.',
    'daily-bonus': 'మీ డైలీ బోనస్ ఇంకా వేచి ఉంది. రోజు రీసెట్ కాకముందే దాన్ని పొందండి.'
  },
  ta: {
    turn: 'லூடோ மேசையில் உங்கள் முறை. போட் உங்கள் இடத்தைப் பெறுவதற்கு முன் 90 வினாடிகளுக்குள் திரும்ப வாருங்கள்.',
    'friend-online': '{name} ஆன்லைனில் உள்ளார். கேம் விளையாட தட்டவும்.',
    'friend-request': '{name} உங்களுக்கு நண்பர் கோரிக்கை அனுப்பியுள்ளார்.',
    'friend-accepted': '{name} உங்கள் நண்பர் கோரிக்கையை ஏற்றுக்கொண்டார்.',
    test: 'சோதனை அறிவிப்பு. இந்த சாதனத்தில் அறிவிப்புகள் இயக்கத்தில் உள்ளன.',
    'daily-bonus': 'உங்கள் தினசரி போனஸ் இன்னும் காத்திருக்கிறது. நாள் மீட்டமைக்கப்படுவதற்கு முன் அதைப் பெறுங்கள்.'
  },
  gu: {
    turn: 'લુડો ટેબલ પર તમારી વારી છે. બોટ તમારી સીટ લે તે પહેલાં 90 સેકન્ડમાં પાછા આવો.',
    'friend-online': '{name} ઓનલાઇન છે. ગેમ રમવા ટૅપ કરો.',
    'friend-request': '{name} એ તમને મિત્રતા વિનંતી મોકલી છે.',
    'friend-accepted': '{name} એ તમારી મિત્રતા વિનંતી સ્વીકારી.',
    test: 'પરીક્ષણ નોટિફિકેશન. આ ઉપકરણ પર નોટિફિકેશન ચાલુ છે.',
    'daily-bonus': 'તમારું દૈનિક બોનસ હજી રાહ જોઈ રહ્યું છે. દિવસ રીસેટ થાય તે પહેલાં તે મેળવો.'
  },
  kn: {
    turn: 'ಲುಡೋ ಮೇಜಿನಲ್ಲಿ ಇದು ನಿಮ್ಮ ಸರದಿ. ಬಾಟ್ ನಿಮ್ಮ ಸೀಟನ್ನು ತೆಗೆದುಕೊಳ್ಳುವ ಮೊದಲು 90 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಮತ್ತೆ ಬನ್ನಿ.',
    'friend-online': '{name} ಆನ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದಾರೆ. ಆಟ ಆಡಲು ಟ್ಯಾಪ್ ಮಾಡಿ.',
    'friend-request': '{name} ನಿಮಗೆ ಫ್ರೆಂಡ್ ರಿಕ್ವೆಸ್ಟ್ ಕಳುಹಿಸಿದ್ದಾರೆ.',
    'friend-accepted': '{name} ನಿಮ್ಮ ಫ್ರೆಂಡ್ ರಿಕ್ವೆಸ್ಟ್ ಸ್ವೀಕರಿಸಿದ್ದಾರೆ.',
    test: 'ಪರೀಕ್ಷಣಾ ಅಧಿಸೂಚನೆ. ಈ ಸಾಧನದಲ್ಲಿ ಅಧಿಸೂಚನೆಗಳು ಆನ್ ಆಗಿವೆ.',
    'daily-bonus': 'ನಿಮ್ಮ ದೈನಂದಿನ ಬೋನಸ್ ಇನ್ನೂ ಕಾಯುತ್ತಿದೆ. ದಿನ ಮರುಹೊಂದಿಸುವ ಮೊದಲು ಅದನ್ನು ಪಡೆಯಿರಿ.'
  },
  ml: {
    turn: 'ലൂഡോ മേശയിൽ ഇത് നിങ്ങളുടെ ഊഴമാണ്. ബോട്ട് നിങ്ങളുടെ സീറ്റ് ഏൽക്കുന്നതിന് മുമ്പ് 90 സെക്കൻഡിനുള്ളിൽ തിരികെ വരിക.',
    'friend-online': '{name} ഓൺലൈനിലുണ്ട്. ഗെയിം കളിക്കാൻ ടാപ്പ് ചെയ്യുക.',
    'friend-request': '{name} നിങ്ങൾക്ക് ഒരു ഫ്രണ്ട് റിക്വസ്റ്റ് അയച്ചു.',
    'friend-accepted': '{name} നിങ്ങളുടെ ഫ്രണ്ട് റിക്വസ്റ്റ് സ്വീകരിച്ചു.',
    test: 'ടെസ്റ്റ് അറിയിപ്പ്. ഈ ഉപകരണത്തിൽ അറിയിപ്പുകൾ ഓണാണ്.',
    'daily-bonus': 'നിങ്ങളുടെ ഡെയിലി ബോണസ് ഇപ്പോഴും കാത്തിരിക്കുന്നു. ദിവസം റീസെറ്റ് ആകുന്നതിന് മുമ്പ് അത് ക്ലെയിം ചെയ്യുക.'
  },
  pa: {
    turn: 'ਲੂਡੋ ਮੇਜ਼ ’ਤੇ ਤੁਹਾਡੀ ਵਾਰੀ ਹੈ। ਬੌਟ ਤੁਹਾਡੀ ਸੀਟ ਲੈਣ ਤੋਂ ਪਹਿਲਾਂ 90 ਸਕਿੰਟਾਂ ਵਿੱਚ ਵਾਪਸ ਆਓ।',
    'friend-online': '{name} ਆਨਲਾਈਨ ਹੈ। ਗੇਮ ਖੇਡਣ ਲਈ ਟੈਪ ਕਰੋ।',
    'friend-request': '{name} ਨੇ ਤੁਹਾਨੂੰ ਦੋਸਤੀ ਦੀ ਬੇਨਤੀ ਭੇਜੀ ਹੈ।',
    'friend-accepted': '{name} ਨੇ ਤੁਹਾਡੀ ਦੋਸਤੀ ਦੀ ਬੇਨਤੀ ਸਵੀਕਾਰ ਕਰ ਲਈ ਹੈ।',
    test: 'ਟੈਸਟ ਨੋਟੀਫਿਕੇਸ਼ਨ। ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਨੋਟੀਫਿਕੇਸ਼ਨ ਚਾਲੂ ਹਨ।',
    'daily-bonus': 'ਤੁਹਾਡਾ ਰੋਜ਼ਾਨਾ ਬੋਨਸ ਅਜੇ ਵੀ ਉਡੀਕ ਰਿਹਾ ਹੈ। ਦਿਨ ਰੀਸੈਟ ਹੋਣ ਤੋਂ ਪਹਿਲਾਂ ਇਸਨੂੰ ਪ੍ਰਾਪਤ ਕਰੋ।'
  }
};

/** True when value is a language code the app supports. */
export function isPushLanguage(value: unknown): value is PushLanguage {
  return typeof value === 'string' && (PUSH_LANGUAGES as readonly string[]).includes(value);
}

/** Saved language for push text; a missing or unknown value uses English. */
export function pushLanguage(value: unknown): PushLanguage {
  return isPushLanguage(value) ? value : 'en';
}

/** One notification body in the given language. {name} is filled from vars.name. */
export function pushMessage(lang: PushLanguage, kind: PushKind, vars?: { name?: string }): string {
  const template = lang === 'en' ? ENGLISH[kind] : TRANSLATIONS[lang][kind];
  if (!vars || vars.name === undefined) return template;
  const name = String(vars.name);
  return template.replace(/\{name\}/g, () => name);
}
