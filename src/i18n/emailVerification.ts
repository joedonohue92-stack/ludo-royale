import type { Dict } from './types';

type TranslatedLang = 'es' | 'fr' | 'pt' | 'hi' | 'bn' | 'mr' | 'te' | 'ta' | 'gu' | 'kn' | 'ml' | 'pa';

/** Email verification strings, translated for every app language. */
export const EMAIL_VERIFICATION_DICTS: Record<TranslatedLang, Dict> = {
  es: {
    // UI
    'Email verified': 'Correo verificado',
    'Email not verified': 'Correo sin verificar',
    'Verify your email address so we can send you receipts and account notices.':
      'Verifica tu correo electrónico para que podamos enviarte recibos y avisos de la cuenta.',
    'Send verification email': 'Enviar correo de verificación',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'Correo de verificación enviado. Revisa tu bandeja de entrada y spam. El enlace funciona durante 24 horas.',
    'Email verified. Thank you.': 'Correo verificado. Gracias.',
    // Server messages
    'Email verification is not available on this server yet.':
      'La verificación de correo aún no está disponible en este servidor.',
    'That verification link is not valid or has expired. Request a new one.':
      'Ese enlace de verificación no es válido o ha caducado. Solicita uno nuevo.',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'Demasiadas solicitudes de verificación de correo. Espera unos minutos e inténtalo de nuevo.',
    'Add an email address first.': 'Primero añade un correo electrónico.'
  },
  fr: {
    'Email verified': 'E-mail vérifié',
    'Email not verified': 'E-mail non vérifié',
    'Verify your email address so we can send you receipts and account notices.':
      'Vérifiez votre adresse e-mail pour que nous puissions vous envoyer des reçus et des avis concernant votre compte.',
    'Send verification email': 'Envoyer l’e-mail de vérification',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'E-mail de vérification envoyé. Vérifiez votre boîte de réception et vos courriers indésirables. Le lien est valable 24 heures.',
    'Email verified. Thank you.': 'E-mail vérifié. Merci.',
    'Email verification is not available on this server yet.':
      'La vérification par e-mail n’est pas encore disponible sur ce serveur.',
    'That verification link is not valid or has expired. Request a new one.':
      'Ce lien de vérification n’est pas valide ou a expiré. Demandez-en un nouveau.',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'Trop de demandes de vérification par e-mail. Patientez quelques minutes puis réessayez.',
    'Add an email address first.': 'Ajoutez d’abord une adresse e-mail.'
  },
  pt: {
    'Email verified': 'E-mail verificado',
    'Email not verified': 'E-mail não verificado',
    'Verify your email address so we can send you receipts and account notices.':
      'Verifique seu e-mail para que possamos enviar recibos e avisos da conta.',
    'Send verification email': 'Enviar e-mail de verificação',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'E-mail de verificação enviado. Verifique a caixa de entrada e o spam. O link funciona por 24 horas.',
    'Email verified. Thank you.': 'E-mail verificado. Obrigado.',
    'Email verification is not available on this server yet.':
      'A verificação por e-mail ainda não está disponível neste servidor.',
    'That verification link is not valid or has expired. Request a new one.':
      'Esse link de verificação não é válido ou expirou. Peça um novo.',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'Muitas solicitações de verificação de e-mail. Aguarde alguns minutos e tente de novo.',
    'Add an email address first.': 'Adicione um e-mail primeiro.'
  },
  hi: {
    'Email verified': 'ईमेल सत्यापित',
    'Email not verified': 'ईमेल सत्यापित नहीं',
    'Verify your email address so we can send you receipts and account notices.':
      'अपना ईमेल पता सत्यापित करें ताकि हम आपको रसीदें और खाते की सूचनाएँ भेज सकें।',
    'Send verification email': 'सत्यापन ईमेल भेजें',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'सत्यापन ईमेल भेजा गया। अपना इनबॉक्स और स्पैम देखें। लिंक 24 घंटे तक काम करता है।',
    'Email verified. Thank you.': 'ईमेल सत्यापित हो गया। धन्यवाद।',
    'Email verification is not available on this server yet.':
      'इस सर्वर पर ईमेल सत्यापन अभी उपलब्ध नहीं है।',
    'That verification link is not valid or has expired. Request a new one.':
      'यह सत्यापन लिंक मान्य नहीं है या इसकी समय सीमा खत्म हो गई है। नया लिंक माँगें।',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'ईमेल सत्यापन के बहुत ज़्यादा अनुरोध आए। कुछ मिनट रुककर फिर से कोशिश करें।',
    'Add an email address first.': 'पहले एक ईमेल पता जोड़ें।'
  },
  bn: {
    'Email verified': 'ইমেল যাচাই হয়েছে',
    'Email not verified': 'ইমেল যাচাই হয়নি',
    'Verify your email address so we can send you receipts and account notices.':
      'আপনার ইমেল ঠিকানা যাচাই করুন, যাতে আমরা রসিদ ও অ্যাকাউন্টের নোটিশ পাঠাতে পারি।',
    'Send verification email': 'যাচাইয়ের ইমেল পাঠান',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'যাচাইয়ের ইমেল পাঠানো হয়েছে। ইনবক্স ও স্প্যাম দেখুন। লিংকটি 24 ঘণ্টা কাজ করে।',
    'Email verified. Thank you.': 'ইমেল যাচাই হয়েছে। ধন্যবাদ।',
    'Email verification is not available on this server yet.':
      'এই সার্ভারে ইমেল যাচাই এখনো চালু হয়নি।',
    'That verification link is not valid or has expired. Request a new one.':
      'এই যাচাইয়ের লিংকটি বৈধ নয় বা সময় শেষ হয়ে গেছে। নতুন একটি চান।',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'ইমেল যাচাইয়ের অনেক অনুরোধ এসেছে। কয়েক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।',
    'Add an email address first.': 'আগে একটি ইমেল ঠিকানা যোগ করুন।'
  },
  mr: {
    'Email verified': 'ईमेल सत्यापित',
    'Email not verified': 'ईमेल सत्यापित नाही',
    'Verify your email address so we can send you receipts and account notices.':
      'तुमचा ईमेल पत्ता सत्यापित करा, जेणेकरून आम्ही तुम्हाला पावत्या आणि खात्याच्या सूचना पाठवू शकू.',
    'Send verification email': 'सत्यापन ईमेल पाठवा',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'सत्यापन ईमेल पाठवले. तुमचा इनबॉक्स आणि स्पॅम तपासा. लिंक 24 तास चालते.',
    'Email verified. Thank you.': 'ईमेल सत्यापित झाला. धन्यवाद.',
    'Email verification is not available on this server yet.':
      'या सर्व्हरवर ईमेल सत्यापन अजून उपलब्ध नाही.',
    'That verification link is not valid or has expired. Request a new one.':
      'ही सत्यापन लिंक वैध नाही किंवा तिची मुदत संपली आहे. नवीन लिंक मागा.',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'ईमेल सत्यापनाच्या खूप विनंत्या आल्या. काही मिनिटे थांबा आणि पुन्हा प्रयत्न करा.',
    'Add an email address first.': 'आधी ईमेल पत्ता जोडा.'
  },
  te: {
    'Email verified': 'ఇమెయిల్ ధృవీకరించబడింది',
    'Email not verified': 'ఇమెయిల్ ధృవీకరించబడలేదు',
    'Verify your email address so we can send you receipts and account notices.':
      'మేము మీకు రసీదులు మరియు ఖాతా సూచనలు పంపగలిగేలా మీ ఇమెయిల్ చిరునామాను ధృవీకరించండి.',
    'Send verification email': 'ధృవీకరణ ఇమెయిల్ పంపండి',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'ధృవీకరణ ఇమెయిల్ పంపబడింది. మీ ఇన్‌బాక్స్ మరియు స్పామ్ చూడండి. లింక్ 24 గంటలు పనిచేస్తుంది.',
    'Email verified. Thank you.': 'ఇమెయిల్ ధృవీకరించబడింది. ధన్యవాదాలు.',
    'Email verification is not available on this server yet.':
      'ఈ సర్వర్‌లో ఇమెయిల్ ధృవీకరణ ఇంకా అందుబాటులో లేదు.',
    'That verification link is not valid or has expired. Request a new one.':
      'ఈ ధృవీకరణ లింక్ చెల్లదు లేదా గడువు ముగిసింది. కొత్తది అడగండి.',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'ఇమెయిల్ ధృవీకరణ అభ్యర్థనలు చాలా ఎక్కువ వచ్చాయి. కొన్ని నిమిషాలు ఆగి మళ్లీ ప్రయత్నించండి.',
    'Add an email address first.': 'మొదట ఇమెయిల్ చిరునామా జోడించండి.'
  },
  ta: {
    'Email verified': 'மின்னஞ்சல் சரிபார்க்கப்பட்டது',
    'Email not verified': 'மின்னஞ்சல் சரிபார்க்கப்படவில்லை',
    'Verify your email address so we can send you receipts and account notices.':
      'ரசீதுகளையும் கணக்கு அறிவிப்புகளையும் உங்களுக்கு அனுப்ப, உங்கள் மின்னஞ்சல் முகவரியைச் சரிபார்க்கவும்.',
    'Send verification email': 'சரிபார்ப்பு மின்னஞ்சலை அனுப்பு',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'சரிபார்ப்பு மின்னஞ்சல் அனுப்பப்பட்டது. உங்கள் இன்பாக்ஸ் மற்றும் ஸ்பேமைப் பார்க்கவும். இணைப்பு 24 மணி நேரம் வேலை செய்யும்.',
    'Email verified. Thank you.': 'மின்னஞ்சல் சரிபார்க்கப்பட்டது. நன்றி.',
    'Email verification is not available on this server yet.':
      'இந்த சர்வரில் மின்னஞ்சல் சரிபார்ப்பு இன்னும் கிடைக்கவில்லை.',
    'That verification link is not valid or has expired. Request a new one.':
      'இந்த சரிபார்ப்பு இணைப்பு செல்லாது அல்லது காலாவதியானது. புதியதைக் கோருங்கள்.',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'மின்னஞ்சல் சரிபார்ப்பு கோரிக்கைகள் அதிகம் வந்தன. சில நிமிடங்கள் காத்திருந்து மீண்டும் முயற்சிக்கவும்.',
    'Add an email address first.': 'முதலில் ஒரு மின்னஞ்சல் முகவரியைச் சேர்க்கவும்.'
  },
  gu: {
    'Email verified': 'ઇમેઇલ ચકાસાયેલ છે',
    'Email not verified': 'ઇમેઇલ ચકાસાયેલ નથી',
    'Verify your email address so we can send you receipts and account notices.':
      'અમે તમને રસીદો અને ખાતાની સૂચનાઓ મોકલી શકીએ તે માટે તમારું ઇમેઇલ સરનામું ચકાસો.',
    'Send verification email': 'ચકાસણી ઇમેઇલ મોકલો',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'ચકાસણી ઇમેઇલ મોકલાયું. તમારું ઇનબોક્સ અને સ્પામ તપાસો. લિંક 24 કલાક ચાલે છે.',
    'Email verified. Thank you.': 'ઇમેઇલ ચકાસાયેલ છે. આભાર.',
    'Email verification is not available on this server yet.':
      'આ સર્વર પર ઇમેઇલ ચકાસણી હજી ઉપલબ્ધ નથી.',
    'That verification link is not valid or has expired. Request a new one.':
      'આ ચકાસણી લિંક માન્ય નથી અથવા સમય પૂરો થઈ ગયો છે. નવી લિંક માગો.',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'ઇમેઇલ ચકાસણીની ઘણી વિનંતીઓ આવી. થોડી મિનિટ રાહ જોઈને ફરી પ્રયાસ કરો.',
    'Add an email address first.': 'પહેલાં ઇમેઇલ સરનામું ઉમેરો.'
  },
  kn: {
    'Email verified': 'ಇಮೇಲ್ ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    'Email not verified': 'ಇಮೇಲ್ ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ',
    'Verify your email address so we can send you receipts and account notices.':
      'ನಾವು ನಿಮಗೆ ರಸೀದಿಗಳು ಮತ್ತು ಖಾತೆಯ ಸೂಚನೆಗಳನ್ನು ಕಳುಹಿಸಲು ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ಪರಿಶೀಲಿಸಿ.',
    'Send verification email': 'ಪರಿಶೀಲನೆ ಇಮೇಲ್ ಕಳುಹಿಸಿ',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'ಪರಿಶೀಲನೆ ಇಮೇಲ್ ಕಳುಹಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಇನ್‌ಬಾಕ್ಸ್ ಮತ್ತು ಸ್ಪ್ಯಾಮ್ ನೋಡಿ. ಲಿಂಕ್ 24 ಗಂಟೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
    'Email verified. Thank you.': 'ಇಮೇಲ್ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಧನ್ಯವಾದಗಳು.',
    'Email verification is not available on this server yet.':
      'ಈ ಸರ್ವರ್‌ನಲ್ಲಿ ಇಮೇಲ್ ಪರಿಶೀಲನೆ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ.',
    'That verification link is not valid or has expired. Request a new one.':
      'ಈ ಪರಿಶೀಲನೆ ಲಿಂಕ್ ಮಾನ್ಯವಲ್ಲ ಅಥವಾ ಅವಧಿ ಮುಗಿದಿದೆ. ಹೊಸದನ್ನು ಕೇಳಿ.',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'ಇಮೇಲ್ ಪರಿಶೀಲನೆಗೆ ತುಂಬಾ ವಿನಂತಿಗಳು ಬಂದಿವೆ. ಕೆಲವು ನಿಮಿಷ ಕಾಯಿರಿ ಮತ್ತು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    'Add an email address first.': 'ಮೊದಲು ಇಮೇಲ್ ವಿಳಾಸ ಸೇರಿಸಿ.'
  },
  ml: {
    'Email verified': 'ഇമെയിൽ പരിശോധിച്ചു',
    'Email not verified': 'ഇമെയിൽ പരിശോധിച്ചിട്ടില്ല',
    'Verify your email address so we can send you receipts and account notices.':
      'ഞങ്ങൾക്ക് നിങ്ങൾക്ക് രസീതുകളും അക്കൗണ്ട് അറിയിപ്പുകളും അയയ്ക്കാൻ, നിങ്ങളുടെ ഇമെയിൽ വിലാസം പരിശോധിക്കുക.',
    'Send verification email': 'പരിശോധന ഇമെയിൽ അയയ്ക്കുക',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'പരിശോധന ഇമെയിൽ അയച്ചു. നിങ്ങളുടെ ഇൻബോക്സും സ്പാമും പരിശോധിക്കുക. ലിങ്ക് 24 മണിക്കൂർ പ്രവർത്തിക്കും.',
    'Email verified. Thank you.': 'ഇമെയിൽ പരിശോധിച്ചു. നന്ദി.',
    'Email verification is not available on this server yet.':
      'ഈ സർവറിൽ ഇമെയിൽ പരിശോധന ഇതുവരെ ലഭ്യമല്ല.',
    'That verification link is not valid or has expired. Request a new one.':
      'ഈ പരിശോധന ലിങ്ക് സാധുവല്ല അല്ലെങ്കിൽ കാലഹരണപ്പെട്ടു. പുതിയത് അഭ്യർത്ഥിക്കുക.',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'ഇമെയിൽ പരിശോധനയ്ക്ക് ഒരുപാട് അഭ്യർത്ഥനകൾ വന്നു. കുറച്ച് മിനിറ്റ് കാത്തിരുന്ന് വീണ്ടും ശ്രമിക്കുക.',
    'Add an email address first.': 'ആദ്യം ഒരു ഇമെയിൽ വിലാസം ചേർക്കുക.'
  },
  pa: {
    'Email verified': 'ਈਮੇਲ ਤਸਦੀਕ ਹੋਈ',
    'Email not verified': 'ਈਮੇਲ ਤਸਦੀਕ ਨਹੀਂ ਹੋਈ',
    'Verify your email address so we can send you receipts and account notices.':
      'ਆਪਣਾ ਈਮੇਲ ਪਤਾ ਤਸਦੀਕ ਕਰੋ ਤਾਂ ਜੋ ਅਸੀਂ ਤੁਹਾਨੂੰ ਰਸੀਦਾਂ ਅਤੇ ਖਾਤੇ ਦੀਆਂ ਸੂਚਨਾਵਾਂ ਭੇਜ ਸਕੀਏ।',
    'Send verification email': 'ਤਸਦੀਕ ਈਮੇਲ ਭੇਜੋ',
    'Verification email sent. Check your inbox and spam folder. The link works for 24 hours.':
      'ਤਸਦੀਕ ਈਮੇਲ ਭੇਜੀ ਗਈ। ਆਪਣਾ ਇਨਬਾਕਸ ਅਤੇ ਸਪੈਮ ਵੇਖੋ। ਲਿੰਕ 24 ਘੰਟੇ ਕੰਮ ਕਰਦਾ ਹੈ।',
    'Email verified. Thank you.': 'ਈਮੇਲ ਤਸਦੀਕ ਹੋ ਗਈ। ਧੰਨਵਾਦ।',
    'Email verification is not available on this server yet.':
      'ਇਸ ਸਰਵਰ ’ਤੇ ਈਮੇਲ ਤਸਦੀਕ ਅਜੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।',
    'That verification link is not valid or has expired. Request a new one.':
      'ਇਹ ਤਸਦੀਕ ਲਿੰਕ ਵੈਧ ਨਹੀਂ ਹੈ ਜਾਂ ਇਸ ਦੀ ਮਿਆਦ ਖਤਮ ਹੋ ਗਈ ਹੈ। ਨਵਾਂ ਲਿੰਕ ਮੰਗੋ।',
    'Too many email verification requests. Please wait a few minutes and try again.':
      'ਈਮੇਲ ਤਸਦੀਕ ਦੀਆਂ ਬਹੁਤ ਬੇਨਤੀਆਂ ਆਈਆਂ। ਕੁਝ ਮਿੰਟ ਉਡੀਕ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    'Add an email address first.': 'ਪਹਿਲਾਂ ਇੱਕ ਈਮੇਲ ਪਤਾ ਜੋੜੋ।'
  }
};
