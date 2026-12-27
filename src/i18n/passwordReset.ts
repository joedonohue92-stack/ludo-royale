import type { Dict } from './types';

type TranslatedLang = 'es' | 'fr' | 'pt' | 'hi' | 'bn' | 'mr' | 'te' | 'ta' | 'gu' | 'kn' | 'ml' | 'pa';

/** Password reset and email delivery strings, translated for every app language. */
export const PASSWORD_RESET_DICTS: Record<TranslatedLang, Dict> = {
  es: {
    // UI
    'Forgot password?': '¿Olvidaste tu contraseña?',
    'Enter your email address. We will send you a link to reset your password.':
      'Escribe tu correo electrónico. Te enviaremos un enlace para restablecer tu contraseña.',
    'Send reset link': 'Enviar enlace',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'Si existe una cuenta con ese correo, enviamos un enlace para restablecer la contraseña. Revisa tu bandeja de entrada y spam. El enlace funciona durante 30 minutos.',
    'Back to sign in': 'Volver a iniciar sesión',
    'Choose a new password': 'Elige una contraseña nueva',
    'New password': 'Contraseña nueva',
    'Confirm new password': 'Confirma la contraseña nueva',
    'Passwords do not match.': 'Las contraseñas no coinciden.',
    'Update password': 'Actualizar contraseña',
    'Password updated. You are signed in.': 'Contraseña actualizada. Sesión iniciada.',
    // Server messages
    'Password reset by email is not available on this server yet.':
      'El restablecimiento de contraseña por correo aún no está disponible en este servidor.',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'Demasiadas solicitudes de restablecimiento de contraseña. Espera unos minutos e inténtalo de nuevo.',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'Demasiados intentos de restablecimiento de contraseña. Espera unos minutos e inténtalo de nuevo.',
    'That password reset link is not valid or has expired. Request a new one.':
      'Ese enlace para restablecer la contraseña no es válido o ha caducado. Solicita uno nuevo.'
  },
  fr: {
    'Forgot password?': 'Mot de passe oublié ?',
    'Enter your email address. We will send you a link to reset your password.':
      'Saisissez votre adresse e-mail. Nous vous enverrons un lien pour réinitialiser votre mot de passe.',
    'Send reset link': 'Envoyer le lien',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'Si un compte existe pour cette adresse, un lien de réinitialisation a été envoyé. Vérifiez votre boîte de réception et vos courriers indésirables. Le lien est valable 30 minutes.',
    'Back to sign in': 'Retour à la connexion',
    'Choose a new password': 'Choisissez un nouveau mot de passe',
    'New password': 'Nouveau mot de passe',
    'Confirm new password': 'Confirmez le nouveau mot de passe',
    'Passwords do not match.': 'Les mots de passe ne correspondent pas.',
    'Update password': 'Mettre à jour le mot de passe',
    'Password updated. You are signed in.': 'Mot de passe mis à jour. Vous êtes connecté.',
    'Password reset by email is not available on this server yet.':
      'La réinitialisation du mot de passe par e-mail n’est pas encore disponible sur ce serveur.',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'Trop de demandes de réinitialisation du mot de passe. Patientez quelques minutes puis réessayez.',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'Trop de tentatives de réinitialisation du mot de passe. Patientez quelques minutes puis réessayez.',
    'That password reset link is not valid or has expired. Request a new one.':
      'Ce lien de réinitialisation du mot de passe n’est pas valide ou a expiré. Demandez-en un nouveau.'
  },
  pt: {
    'Forgot password?': 'Esqueceu a senha?',
    'Enter your email address. We will send you a link to reset your password.':
      'Digite o seu e-mail. Vamos enviar um link para redefinir sua senha.',
    'Send reset link': 'Enviar link',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'Se existir uma conta com esse e-mail, enviamos um link de redefinição. Verifique a caixa de entrada e o spam. O link funciona por 30 minutos.',
    'Back to sign in': 'Voltar para entrar',
    'Choose a new password': 'Escolha uma nova senha',
    'New password': 'Nova senha',
    'Confirm new password': 'Confirme a nova senha',
    'Passwords do not match.': 'As senhas não coincidem.',
    'Update password': 'Atualizar senha',
    'Password updated. You are signed in.': 'Senha atualizada. Você entrou na conta.',
    'Password reset by email is not available on this server yet.':
      'A redefinição de senha por e-mail ainda não está disponível neste servidor.',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'Muitas solicitações de redefinição de senha. Aguarde alguns minutos e tente de novo.',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'Muitas tentativas de redefinição de senha. Aguarde alguns minutos e tente de novo.',
    'That password reset link is not valid or has expired. Request a new one.':
      'Esse link de redefinição de senha não é válido ou expirou. Peça um novo.'
  },
  hi: {
    'Forgot password?': 'पासवर्ड भूल गए?',
    'Enter your email address. We will send you a link to reset your password.':
      'अपना ईमेल पता डालें। हम आपको पासवर्ड रीसेट करने का लिंक भेजेंगे।',
    'Send reset link': 'रीसेट लिंक भेजें',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'अगर इस ईमेल से कोई खाता है, तो हमने रीसेट लिंक भेजा है। अपना इनबॉक्स और स्पैम देखें। लिंक 30 मिनट तक काम करता है।',
    'Back to sign in': 'साइन इन पर वापस जाएँ',
    'Choose a new password': 'नया पासवर्ड चुनें',
    'New password': 'नया पासवर्ड',
    'Confirm new password': 'नए पासवर्ड की पुष्टि करें',
    'Passwords do not match.': 'दोनों पासवर्ड मेल नहीं खाते।',
    'Update password': 'पासवर्ड अपडेट करें',
    'Password updated. You are signed in.': 'पासवर्ड अपडेट हो गया। आप साइन इन हैं।',
    'Password reset by email is not available on this server yet.':
      'इस सर्वर पर ईमेल से पासवर्ड रीसेट अभी उपलब्ध नहीं है।',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'पासवर्ड रीसेट के बहुत ज़्यादा अनुरोध आए। कुछ मिनट रुककर फिर से कोशिश करें।',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'पासवर्ड रीसेट के बहुत ज़्यादा प्रयास हुए। कुछ मिनट रुककर फिर से कोशिश करें।',
    'That password reset link is not valid or has expired. Request a new one.':
      'यह पासवर्ड रीसेट लिंक मान्य नहीं है या इसकी समय सीमा खत्म हो गई है। नया लिंक माँगें।'
  },
  bn: {
    'Forgot password?': 'পাসওয়ার্ড ভুলে গেছেন?',
    'Enter your email address. We will send you a link to reset your password.':
      'আপনার ইমেল ঠিকানা দিন। আমরা পাসওয়ার্ড রিসেটের লিংক পাঠাব।',
    'Send reset link': 'রিসেট লিংক পাঠান',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'এই ইমেলে কোনো অ্যাকাউন্ট থাকলে আমরা একটি রিসেট লিংক পাঠিয়েছি। ইনবক্স ও স্প্যাম দেখুন। লিংকটি ৩০ মিনিট কাজ করে।',
    'Back to sign in': 'সাইন ইনে ফিরুন',
    'Choose a new password': 'নতুন পাসওয়ার্ড বাছুন',
    'New password': 'নতুন পাসওয়ার্ড',
    'Confirm new password': 'নতুন পাসওয়ার্ড নিশ্চিত করুন',
    'Passwords do not match.': 'দুটি পাসওয়ার্ড মিলছে না।',
    'Update password': 'পাসওয়ার্ড আপডেট করুন',
    'Password updated. You are signed in.': 'পাসওয়ার্ড আপডেট হয়েছে। আপনি সাইন ইন করেছেন।',
    'Password reset by email is not available on this server yet.':
      'এই সার্ভারে ইমেল দিয়ে পাসওয়ার্ড রিসেট এখনো চালু হয়নি।',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'পাসওয়ার্ড রিসেটের অনেক অনুরোধ এসেছে। কয়েক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'পাসওয়ার্ড রিসেটের অনেক চেষ্টা হয়েছে। কয়েক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।',
    'That password reset link is not valid or has expired. Request a new one.':
      'এই পাসওয়ার্ড রিসেট লিংকটি বৈধ নয় বা সময় শেষ হয়ে গেছে। নতুন একটি চান।'
  },
  mr: {
    'Forgot password?': 'पासवर्ड विसरलात?',
    'Enter your email address. We will send you a link to reset your password.':
      'तुमचा ईमेल पत्ता टाका. आम्ही पासवर्ड रीसेट करण्याची लिंक पाठवू.',
    'Send reset link': 'रीसेट लिंक पाठवा',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'या ईमेलचे खाते असल्यास आम्ही रीसेट लिंक पाठवली आहे. तुमचा इनबॉक्स आणि स्पॅम तपासा. लिंक 30 मिनिटे चालते.',
    'Back to sign in': 'साइन इनवर परत जा',
    'Choose a new password': 'नवीन पासवर्ड निवडा',
    'New password': 'नवीन पासवर्ड',
    'Confirm new password': 'नवीन पासवर्डची खात्री करा',
    'Passwords do not match.': 'दोन्ही पासवर्ड जुळत नाहीत.',
    'Update password': 'पासवर्ड अपडेट करा',
    'Password updated. You are signed in.': 'पासवर्ड अपडेट झाला. तुम्ही साइन इन आहात.',
    'Password reset by email is not available on this server yet.':
      'या सर्व्हरवर ईमेलद्वारे पासवर्ड रीसेट अजून उपलब्ध नाही.',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'पासवर्ड रीसेटच्या खूप विनंत्या आल्या. काही मिनिटे थांबा आणि पुन्हा प्रयत्न करा.',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'पासवर्ड रीसेटचे खूप प्रयत्न झाले. काही मिनिटे थांबा आणि पुन्हा प्रयत्न करा.',
    'That password reset link is not valid or has expired. Request a new one.':
      'ही पासवर्ड रीसेट लिंक वैध नाही किंवा तिची मुदत संपली आहे. नवीन लिंक मागा.'
  },
  te: {
    'Forgot password?': 'పాస్‌వర్డ్ మర్చిపోయారా?',
    'Enter your email address. We will send you a link to reset your password.':
      'మీ ఇమెయిల్ చిరునామాను నమోదు చేయండి. పాస్‌వర్డ్ రీసెట్ చేయడానికి లింక్ పంపుతాము.',
    'Send reset link': 'రీసెట్ లింక్ పంపండి',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'ఈ ఇమెయిల్‌తో ఖాతా ఉంటే, మేము రీసెట్ లింక్ పంపాము. మీ ఇన్‌బాక్స్ మరియు స్పామ్ చూడండి. లింక్ 30 నిమిషాలు పనిచేస్తుంది.',
    'Back to sign in': 'సైన్ ఇన్‌కు తిరిగి వెళ్లండి',
    'Choose a new password': 'కొత్త పాస్‌వర్డ్ ఎంచుకోండి',
    'New password': 'కొత్త పాస్‌వర్డ్',
    'Confirm new password': 'కొత్త పాస్‌వర్డ్‌ను నిర్ధారించండి',
    'Passwords do not match.': 'పాస్‌వర్డ్‌లు సరిపోలడం లేదు.',
    'Update password': 'పాస్‌వర్డ్ నవీకరించండి',
    'Password updated. You are signed in.': 'పాస్‌వర్డ్ నవీకరించబడింది. మీరు సైన్ ఇన్ అయ్యారు.',
    'Password reset by email is not available on this server yet.':
      'ఈ సర్వర్‌లో ఇమెయిల్ ద్వారా పాస్‌వర్డ్ రీసెట్ ఇంకా అందుబాటులో లేదు.',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'పాస్‌వర్డ్ రీసెట్ అభ్యర్థనలు చాలా ఎక్కువ వచ్చాయి. కొన్ని నిమిషాలు ఆగి మళ్లీ ప్రయత్నించండి.',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'పాస్‌వర్డ్ రీసెట్ ప్రయత్నాలు చాలా ఎక్కువ అయ్యాయి. కొన్ని నిమిషాలు ఆగి మళ్లీ ప్రయత్నించండి.',
    'That password reset link is not valid or has expired. Request a new one.':
      'ఈ పాస్‌వర్డ్ రీసెట్ లింక్ చెల్లదు లేదా గడువు ముగిసింది. కొత్తది అడగండి.'
  },
  ta: {
    'Forgot password?': 'கடவுச்சொல்லை மறந்துவிட்டீர்களா?',
    'Enter your email address. We will send you a link to reset your password.':
      'உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடவும். கடவுச்சொல்லை மீட்டமைக்க ஒரு இணைப்பை அனுப்புவோம்.',
    'Send reset link': 'மீட்டமைப்பு இணைப்பை அனுப்பு',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'இந்த மின்னஞ்சலுக்குக் கணக்கு இருந்தால், மீட்டமைப்பு இணைப்பை அனுப்பியுள்ளோம். உங்கள் இன்பாக்ஸ் மற்றும் ஸ்பேமைப் பார்க்கவும். இணைப்பு 30 நிமிடங்கள் வேலை செய்யும்.',
    'Back to sign in': 'உள்நுழைவுக்குத் திரும்பு',
    'Choose a new password': 'புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்',
    'New password': 'புதிய கடவுச்சொல்',
    'Confirm new password': 'புதிய கடவுச்சொல்லை உறுதிப்படுத்தவும்',
    'Passwords do not match.': 'கடவுச்சொற்கள் பொருந்தவில்லை.',
    'Update password': 'கடவுச்சொல்லைப் புதுப்பி',
    'Password updated. You are signed in.': 'கடவுச்சொல் புதுப்பிக்கப்பட்டது. நீங்கள் உள்நுழைந்துள்ளீர்கள்.',
    'Password reset by email is not available on this server yet.':
      'இந்த சர்வரில் மின்னஞ்சல் மூலம் கடவுச்சொல் மீட்டமைப்பு இன்னும் கிடைக்கவில்லை.',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'கடவுச்சொல் மீட்டமைப்பு கோரிக்கைகள் அதிகம் வந்தன. சில நிமிடங்கள் காத்திருந்து மீண்டும் முயற்சிக்கவும்.',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'கடவுச்சொல் மீட்டமைப்பு முயற்சிகள் அதிகம் ஆனது. சில நிமிடங்கள் காத்திருந்து மீண்டும் முயற்சிக்கவும்.',
    'That password reset link is not valid or has expired. Request a new one.':
      'இந்த கடவுச்சொல் மீட்டமைப்பு இணைப்பு செல்லாது அல்லது காலாவதியானது. புதியதைக் கோருங்கள்.'
  },
  gu: {
    'Forgot password?': 'પાસવર્ડ ભૂલી ગયા?',
    'Enter your email address. We will send you a link to reset your password.':
      'તમારું ઇમેઇલ સરનામું દાખલ કરો. અમે પાસવર્ડ રીસેટ કરવાની લિંક મોકલીશું.',
    'Send reset link': 'રીસેટ લિંક મોકલો',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'આ ઇમેઇલ માટે ખાતું હોય તો અમે રીસેટ લિંક મોકલી છે. તમારું ઇનબોક્સ અને સ્પામ તપાસો. લિંક 30 મિનિટ ચાલે છે.',
    'Back to sign in': 'સાઇન ઇન પર પાછા જાઓ',
    'Choose a new password': 'નવો પાસવર્ડ પસંદ કરો',
    'New password': 'નવો પાસવર્ડ',
    'Confirm new password': 'નવા પાસવર્ડની પુષ્ટિ કરો',
    'Passwords do not match.': 'બંને પાસવર્ડ મેળ ખાતા નથી.',
    'Update password': 'પાસવર્ડ અપડેટ કરો',
    'Password updated. You are signed in.': 'પાસવર્ડ અપડેટ થયો. તમે સાઇન ઇન છો.',
    'Password reset by email is not available on this server yet.':
      'આ સર્વર પર ઇમેઇલથી પાસવર્ડ રીસેટ હજી ઉપલબ્ધ નથી.',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'પાસવર્ડ રીસેટની ઘણી વિનંતીઓ આવી. થોડી મિનિટ રાહ જોઈને ફરી પ્રયાસ કરો.',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'પાસવર્ડ રીસેટના ઘણા પ્રયાસો થયા. થોડી મિનિટ રાહ જોઈને ફરી પ્રયાસ કરો.',
    'That password reset link is not valid or has expired. Request a new one.':
      'આ પાસવર્ડ રીસેટ લિંક માન્ય નથી અથવા સમય પૂરો થઈ ગયો છે. નવી લિંક માગો.'
  },
  kn: {
    'Forgot password?': 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?',
    'Enter your email address. We will send you a link to reset your password.':
      'ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ. ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಲು ಲಿಂಕ್ ಕಳುಹಿಸುತ್ತೇವೆ.',
    'Send reset link': 'ಮರುಹೊಂದಿಕೆ ಲಿಂಕ್ ಕಳುಹಿಸಿ',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'ಈ ಇಮೇಲ್‌ಗೆ ಖಾತೆ ಇದ್ದರೆ, ನಾವು ಮರುಹೊಂದಿಕೆ ಲಿಂಕ್ ಕಳುಹಿಸಿದ್ದೇವೆ. ನಿಮ್ಮ ಇನ್‌ಬಾಕ್ಸ್ ಮತ್ತು ಸ್ಪ್ಯಾಮ್ ನೋಡಿ. ಲಿಂಕ್ 30 ನಿಮಿಷ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
    'Back to sign in': 'ಸೈನ್ ಇನ್‌ಗೆ ಹಿಂತಿರುಗಿ',
    'Choose a new password': 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಆಯ್ಕೆಮಾಡಿ',
    'New password': 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್',
    'Confirm new password': 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ',
    'Passwords do not match.': 'ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.',
    'Update password': 'ಪಾಸ್‌ವರ್ಡ್ ನವೀಕರಿಸಿ',
    'Password updated. You are signed in.': 'ಪಾಸ್‌ವರ್ಡ್ ನವೀಕರಿಸಲಾಗಿದೆ. ನೀವು ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ.',
    'Password reset by email is not available on this server yet.':
      'ಈ ಸರ್ವರ್‌ನಲ್ಲಿ ಇಮೇಲ್ ಮೂಲಕ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಕೆ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ.',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಕೆಗೆ ತುಂಬಾ ವಿನಂತಿಗಳು ಬಂದಿವೆ. ಕೆಲವು ನಿಮಿಷ ಕಾಯಿರಿ ಮತ್ತು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಕೆಗೆ ತುಂಬಾ ಪ್ರಯತ್ನಗಳಾಗಿವೆ. ಕೆಲವು ನಿಮಿಷ ಕಾಯಿರಿ ಮತ್ತು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    'That password reset link is not valid or has expired. Request a new one.':
      'ಈ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಕೆ ಲಿಂಕ್ ಮಾನ್ಯವಲ್ಲ ಅಥವಾ ಅವಧಿ ಮುಗಿದಿದೆ. ಹೊಸದನ್ನು ಕೇಳಿ.'
  },
  ml: {
    'Forgot password?': 'പാസ്‌വേഡ് മറന്നുപോയോ?',
    'Enter your email address. We will send you a link to reset your password.':
      'നിങ്ങളുടെ ഇമെയിൽ വിലാസം നൽകുക. പാസ്‌വേഡ് പുനഃസജ്ജീകരിക്കാനുള്ള ലിങ്ക് ഞങ്ങൾ അയയ്ക്കും.',
    'Send reset link': 'റീസെറ്റ് ലിങ്ക് അയയ്ക്കുക',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'ഈ ഇമെയിലിന് അക്കൗണ്ട് ഉണ്ടെങ്കിൽ, ഞങ്ങൾ ഒരു റീസെറ്റ് ലിങ്ക് അയച്ചിട്ടുണ്ട്. നിങ്ങളുടെ ഇൻബോക്സും സ്പാമും പരിശോധിക്കുക. ലിങ്ക് 30 മിനിറ്റ് പ്രവർത്തിക്കും.',
    'Back to sign in': 'സൈൻ ഇന്നിലേക്ക് മടങ്ങുക',
    'Choose a new password': 'പുതിയ പാസ്‌വേഡ് തിരഞ്ഞെടുക്കുക',
    'New password': 'പുതിയ പാസ്‌വേഡ്',
    'Confirm new password': 'പുതിയ പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക',
    'Passwords do not match.': 'പാസ്‌വേഡുകൾ പൊരുത്തപ്പെടുന്നില്ല.',
    'Update password': 'പാസ്‌വേഡ് പുതുക്കുക',
    'Password updated. You are signed in.': 'പാസ്‌വേഡ് പുതുക്കി. നിങ്ങൾ സൈൻ ഇൻ ചെയ്തിട്ടുണ്ട്.',
    'Password reset by email is not available on this server yet.':
      'ഈ സർവറിൽ ഇമെയിൽ വഴിയുള്ള പാസ്‌വേഡ് പുനഃസജ്ജീകരണം ഇതുവരെ ലഭ്യമല്ല.',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'പാസ്‌വേഡ് പുനഃസജ്ജീകരണത്തിന് ഒരുപാട് അഭ്യർത്ഥനകൾ വന്നു. കുറച്ച് മിനിറ്റ് കാത്തിരുന്ന് വീണ്ടും ശ്രമിക്കുക.',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'പാസ്‌വേഡ് പുനഃസജ്ജീകരണത്തിന് ഒരുപാട് ശ്രമങ്ങൾ നടന്നു. കുറച്ച് മിനിറ്റ് കാത്തിരുന്ന് വീണ്ടും ശ്രമിക്കുക.',
    'That password reset link is not valid or has expired. Request a new one.':
      'ഈ പാസ്‌വേഡ് പുനഃസജ്ജീകരണ ലിങ്ക് സാധുവല്ല അല്ലെങ്കിൽ കാലഹരണപ്പെട്ടു. പുതിയത് അഭ്യർത്ഥിക്കുക.'
  },
  pa: {
    'Forgot password?': 'ਪਾਸਵਰਡ ਭੁੱਲ ਗਏ?',
    'Enter your email address. We will send you a link to reset your password.':
      'ਆਪਣਾ ਈਮੇਲ ਪਤਾ ਲਿਖੋ। ਅਸੀਂ ਪਾਸਵਰਡ ਰੀਸੈਟ ਕਰਨ ਦਾ ਲਿੰਕ ਭੇਜਾਂਗੇ।',
    'Send reset link': 'ਰੀਸੈਟ ਲਿੰਕ ਭੇਜੋ',
    'If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.':
      'ਜੇ ਇਸ ਈਮੇਲ ਦਾ ਖਾਤਾ ਹੈ, ਤਾਂ ਅਸੀਂ ਰੀਸੈਟ ਲਿੰਕ ਭੇਜਿਆ ਹੈ। ਆਪਣਾ ਇਨਬਾਕਸ ਅਤੇ ਸਪੈਮ ਵੇਖੋ। ਲਿੰਕ 30 ਮਿੰਟ ਕੰਮ ਕਰਦਾ ਹੈ।',
    'Back to sign in': 'ਸਾਈਨ ਇਨ ’ਤੇ ਵਾਪਸ ਜਾਓ',
    'Choose a new password': 'ਨਵਾਂ ਪਾਸਵਰਡ ਚੁਣੋ',
    'New password': 'ਨਵਾਂ ਪਾਸਵਰਡ',
    'Confirm new password': 'ਨਵੇਂ ਪਾਸਵਰਡ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ',
    'Passwords do not match.': 'ਦੋਵੇਂ ਪਾਸਵਰਡ ਮੇਲ ਨਹੀਂ ਖਾਂਦੇ।',
    'Update password': 'ਪਾਸਵਰਡ ਅੱਪਡੇਟ ਕਰੋ',
    'Password updated. You are signed in.': 'ਪਾਸਵਰਡ ਅੱਪਡੇਟ ਹੋ ਗਿਆ। ਤੁਸੀਂ ਸਾਈਨ ਇਨ ਹੋ।',
    'Password reset by email is not available on this server yet.':
      'ਇਸ ਸਰਵਰ ’ਤੇ ਈਮੇਲ ਰਾਹੀਂ ਪਾਸਵਰਡ ਰੀਸੈਟ ਅਜੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।',
    'Too many password reset requests. Please wait a few minutes and try again.':
      'ਪਾਸਵਰਡ ਰੀਸੈਟ ਦੀਆਂ ਬਹੁਤ ਬੇਨਤੀਆਂ ਆਈਆਂ। ਕੁਝ ਮਿੰਟ ਉਡੀਕ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    'Too many password reset attempts. Please wait a few minutes and try again.':
      'ਪਾਸਵਰਡ ਰੀਸੈਟ ਦੀਆਂ ਬਹੁਤ ਕੋਸ਼ਿਸ਼ਾਂ ਹੋਈਆਂ। ਕੁਝ ਮਿੰਟ ਉਡੀਕ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    'That password reset link is not valid or has expired. Request a new one.':
      'ਇਹ ਪਾਸਵਰਡ ਰੀਸੈਟ ਲਿੰਕ ਵੈਧ ਨਹੀਂ ਹੈ ਜਾਂ ਇਸ ਦੀ ਮਿਆਦ ਖਤਮ ਹੋ ਗਈ ਹੈ। ਨਵਾਂ ਲਿੰਕ ਮੰਗੋ।'
  }
};
