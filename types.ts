export type Theme = 'default' | 'light' | 'hacker' | 'crimson' | 'royal';

export type Language = 'en' | 'ar' | 'tn' | 'fr' | 'es' | 'de' | 'it' | 'tr' | 'ru' | 'zh' | 'jp';

export interface User {
  username: string;
  isAuthenticated: boolean;
}

export interface Attachment {
  type: 'image' | 'file' | 'audio';
  mimeType: string;
  data: string; // Base64
  name?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  type: 'text' | 'image' | 'code';
  timestamp: number;
  imageUrl?: string;
  attachments?: Attachment[];
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  lastModified: number;
}

export interface Settings {
  theme: Theme;
  language: Language;
  preferredName: string;
  creativeMode: boolean; // Activated by code 12345
}

export interface Feedback {
  id: string;
  username: string;
  text: string;
  rating: number;
  date: number;
}

export const LANGUAGES: Record<Language, string> = {
  en: 'English',
  ar: 'العربية (Fusha)',
  tn: 'Tounsi (Tunisian)',
  fr: 'Français',
  es: 'Español',
  de: 'Deutsch',
  it: 'Italiano',
  tr: 'Türkçe',
  ru: 'Русский',
  zh: '中文',
  jp: '日本語'
};

export const THEMES: Record<Theme, { name: string; bg: string; primary: string; text: string }> = {
  default: { name: 'Dark Nebula', bg: 'bg-slate-900', primary: 'bg-blue-600', text: 'text-white' },
  light: { name: 'Clean Light', bg: 'bg-gray-50', primary: 'bg-indigo-600', text: 'text-gray-900' },
  hacker: { name: 'Matrix Code', bg: 'bg-black', primary: 'bg-green-600', text: 'text-green-400' },
  crimson: { name: 'Cyber Red', bg: 'bg-gray-950', primary: 'bg-rose-600', text: 'text-rose-100' },
  royal: { name: 'Royal Gold', bg: 'bg-indigo-950', primary: 'bg-amber-500', text: 'text-amber-50' },
};

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    welcome: "Welcome back,",
    loginTitle: "Secure Login",
    username: "Username",
    password: "Password",
    loginBtn: "Access Database",
    registerBtn: "Create New Identity",
    chat: "Chat",
    buildStudio: "Build Studio",
    imageGen: "Image Generator",
    settings: "Settings",
    placeholder: "Ask AI Tounsi (Text, Photo, PDF, Audio)...",
    send: "Send",
    generating: "Thinking...",
    codePlaceholder: "Describe the app or component you want to build...",
    runCode: "Generate & Run",
    preview: "Live Preview",
    logout: "Logout",
    poweredBy: "Powered by Iyed Harrabi",
    theme: "Interface Theme",
    language: "System Language",
    accessGranted: "Access Granted",
    newChat: "New Chat",
    history: "History",
    noHistory: "No previous chats",
    prefName: "Preferred Name",
    activationCode: "Activation Code",
    creativeMode: "Outside the Box Mode",
    active: "ACTIVE",
    inactive: "INACTIVE",
    saveExit: "Save & Exit",
    recording: "Recording...",
    analyze: "Analyzing...",
    uploadFile: "Upload File/Image",
    feedback: "Feedback & Advice",
    feedbackTitle: "Community Feedback",
    leaveFeedback: "Share your experience or advice",
    submit: "Post Comment",
    rating: "Rating",
    noFeedback: "No feedback yet.",
    readAloud: "Read Aloud",
    stopReading: "Stop",
    live: "Live Face-to-Face",
    startLive: "Start Conversation",
    endLive: "End Call",
    liveConnecting: "Connecting to AI Core...",
    liveActive: "Live Connection Active",
  },
  ar: {
    welcome: "مرحباً بك،",
    loginTitle: "تسجيل دخول آمن",
    username: "اسم المستخدم",
    password: "كلمة المرور",
    loginBtn: "دخول للقاعدة",
    registerBtn: "إنشاء هوية جديدة",
    chat: "المحادثة",
    buildStudio: "استوديو البناء",
    imageGen: "توليد الصور",
    settings: "الإعدادات",
    placeholder: "اسأل الذكاء الاصطناعي (نص، صورة، PDF، صوت)...",
    send: "إرسال",
    generating: "جاري التفكير...",
    codePlaceholder: "وصف التطبيق أو المكون الذي تريد بناءه...",
    runCode: "توليد وتشغيل",
    preview: "معاينة حية",
    logout: "خروج",
    poweredBy: "تطوير إياد الهرابي",
    theme: "سمة الواجهة",
    language: "لغة النظام",
    accessGranted: "تم منح الصلاحية",
    newChat: "محادثة جديدة",
    history: "السجل",
    noHistory: "لا يوجد سجل",
    prefName: "الاسم المفضل",
    activationCode: "كود التفعيل",
    creativeMode: "التفكير خارج الصندوق",
    active: "مفعل",
    inactive: "غير مفعل",
    saveExit: "حفظ وخروج",
    recording: "جاري التسجيل...",
    analyze: "جاري التحليل...",
    uploadFile: "رفع ملف/صورة",
    feedback: "الآراء والنصائح",
    feedbackTitle: "مجتمع التطبيق",
    leaveFeedback: "شارك رأيك أو نصيحتك",
    submit: "نشر التعليق",
    rating: "التقييم",
    noFeedback: "لا توجد تعليقات بعد.",
    readAloud: "قراءة النص",
    stopReading: "توقف",
    live: "محادثة مباشرة",
    startLive: "بدء المحادثة",
    endLive: "إنهاء المكالمة",
    liveConnecting: "جاري الاتصال بالنواة...",
    liveActive: "الاتصال المباشر نشط",
  },
  tn: {
    welcome: "أهلاً بيك،",
    loginTitle: "تسجيل دخول",
    username: "اسمك",
    password: "كلمة السر",
    loginBtn: "ادخل",
    registerBtn: "عمل كونت جديد",
    chat: "تحدث معانا",
    buildStudio: "ستوديو الكود",
    imageGen: "تصاور",
    settings: "إعدادات",
    placeholder: "اسألني (كتبة، تصويرة، PDF، صوت)...",
    send: "ابعث",
    generating: "نخمم...",
    codePlaceholder: "شنوة تحب تبرمج ليوم؟...",
    runCode: "خدم الكود",
    preview: "شوف النتيجة",
    logout: "اخرج",
    poweredBy: "بواسطة إياد الهرابي",
    theme: "اللون",
    language: "اللغة",
    accessGranted: "تعدى",
    newChat: "حديث جديد",
    history: "الأرشيف",
    noHistory: "ما فماش أرشيف",
    prefName: "شنوة نعيطلك",
    activationCode: "كود سري",
    creativeMode: "تفكير هارب (خارج الصندوق)",
    active: "يخدم",
    inactive: "محبس",
    saveExit: "سجل واخرج",
    recording: "نسجل...",
    analyze: "نحلل...",
    uploadFile: "حط ملف/تصويرة",
    feedback: "تعليقات ونصائح",
    feedbackTitle: "آراء الجماعة",
    leaveFeedback: "أعطينا رايك ولا نصيحة",
    submit: "هبط التعليق",
    rating: "الجو",
    noFeedback: "ما فماش تعليقات.",
    readAloud: "اقرالي",
    stopReading: "يزي",
    live: "لايف فيديو",
    startLive: "كلمني فيديو",
    endLive: "علق",
    liveConnecting: "نركح في الريزو...",
    liveActive: "اللايف يخدم جوك باهي",
  },
  fr: {
    welcome: "Bienvenue,",
    loginTitle: "Connexion Sécurisée",
    username: "Nom d'utilisateur",
    password: "Mot de passe",
    loginBtn: "Accéder",
    registerBtn: "Créer un compte",
    chat: "Discussion",
    buildStudio: "Studio de Code",
    imageGen: "Générateur d'images",
    settings: "Paramètres",
    placeholder: "Posez une question (Texte, Photo, PDF, Audio)...",
    send: "Envoyer",
    generating: "Réflexion...",
    codePlaceholder: "Décrivez l'application à créer...",
    runCode: "Générer & Exécuter",
    preview: "Aperçu en direct",
    logout: "Déconnexion",
    poweredBy: "Créé par Iyed Harrabi",
    theme: "Thème",
    language: "Langue",
    accessGranted: "Accès Autorisé",
    newChat: "Nouveau Chat",
    history: "Historique",
    noHistory: "Aucun historique",
    prefName: "Nom préféré",
    activationCode: "Code d'activation",
    creativeMode: "Mode Créatif",
    active: "ACTIF",
    inactive: "INACTIF",
    saveExit: "Sauvegarder & Quitter",
    recording: "Enregistrement...",
    analyze: "Analyse...",
    uploadFile: "Upload Fichier/Image",
    feedback: "Avis & Conseils",
    feedbackTitle: "Avis de la communauté",
    leaveFeedback: "Partagez votre avis",
    submit: "Publier",
    rating: "Note",
    noFeedback: "Aucun avis.",
    readAloud: "Lire",
    stopReading: "Arrêter",
    live: "Chat Vidéo Live",
    startLive: "Démarrer l'appel",
    endLive: "Terminer",
    liveConnecting: "Connexion...",
    liveActive: "En Direct",
  },
  es: { welcome: "Bienvenido", loginTitle: "Acceso Seguro", username: "Usuario", password: "Password", loginBtn: "Entrar", registerBtn: "Registro", chat: "Chat", buildStudio: "Estudio", imageGen: "Imágenes", settings: "Ajustes", placeholder: "Pregunta algo...", send: "Enviar", generating: "Pensando...", codePlaceholder: "Describe tu app...", runCode: "Ejecutar", preview: "Vista previa", logout: "Salir", poweredBy: "Iyed Harrabi", theme: "Tema", language: "Idioma", accessGranted: "Acceso Permitido", newChat: "Nuevo Chat", history: "Historial", noHistory: "Sin historial", prefName: "Nombre", activationCode: "Código", creativeMode: "Modo Creativo", active: "ACTIVO", inactive: "INACTIVO", saveExit: "Guardar y Salir", recording: "Grabando...", analyze: "Analizando...", uploadFile: "Subir archivo", feedback: "Comentarios", feedbackTitle: "Comunidad", leaveFeedback: "Dejar comentario", submit: "Publicar", rating: "Valoración", noFeedback: "Sin comentarios.", readAloud: "Leer", stopReading: "Parar", live: "En Vivo", startLive: "Iniciar", endLive: "Terminar", liveConnecting: "Conectando...", liveActive: "Conectado" },
  de: { welcome: "Willkommen", loginTitle: "Sicherer Login", username: "Nutzer", password: "Passwort", loginBtn: "Einloggen", registerBtn: "Registrieren", chat: "Chat", buildStudio: "Build Studio", imageGen: "Bildgenerator", settings: "Einstellungen", placeholder: "Frage etwas...", send: "Senden", generating: "Denken...", codePlaceholder: "Beschreibe die App...", runCode: "Ausführen", preview: "Vorschau", logout: "Ausloggen", poweredBy: "Iyed Harrabi", theme: "Thema", language: "Sprache", accessGranted: "Zugriff gewährt", newChat: "Neuer Chat", history: "Verlauf", noHistory: "Kein Verlauf", prefName: "Name", activationCode: "Code", creativeMode: "Kreativmodus", active: "AKTIV", inactive: "INAKTIV", saveExit: "Speichern & Beenden", recording: "Aufnahme...", analyze: "Analysieren...", uploadFile: "Datei hochladen", feedback: "Feedback", feedbackTitle: "Community", leaveFeedback: "Kommentar hinterlassen", submit: "Senden", rating: "Bewertung", noFeedback: "Kein Feedback.", readAloud: "Vorlesen", stopReading: "Stopp", live: "Live Video", startLive: "Starten", endLive: "Beenden", liveConnecting: "Verbinde...", liveActive: "Verbunden" },
  it: { welcome: "Benvenuto", loginTitle: "Login Sicuro", username: "Utente", password: "Password", loginBtn: "Accedi", registerBtn: "Registrati", chat: "Chat", buildStudio: "Studio", imageGen: "Immagini", settings: "Impostazioni", placeholder: "Chiedi qualcosa...", send: "Invia", generating: "Pensando...", codePlaceholder: "Descrivi l'app...", runCode: "Esegui", preview: "Anteprima", logout: "Esci", poweredBy: "Iyed Harrabi", theme: "Tema", language: "Lingua", accessGranted: "Accesso Consentito", newChat: "Nuova Chat", history: "Cronologia", noHistory: "Nessuna cronologia", prefName: "Nome", activationCode: "Codice", creativeMode: "Modo Creativo", active: "ATTIVO", inactive: "INATTIVO", saveExit: "Salva ed Esci", recording: "Registrazione...", analyze: "Analisi...", uploadFile: "Carica file", feedback: "Feedback", feedbackTitle: "Community", leaveFeedback: "Lascia un commento", submit: "Invia", rating: "Voto", noFeedback: "Nessun feedback.", readAloud: "Leggi", stopReading: "Stop", live: "Dal Vivo", startLive: "Inizia", endLive: "Termina", liveConnecting: "Connessione...", liveActive: "Connesso" },
  tr: { welcome: "Hoş geldiniz", loginTitle: "Güvenli Giriş", username: "Kullanıcı Adı", password: "Şifre", loginBtn: "Giriş", registerBtn: "Kayıt Ol", chat: "Sohbet", buildStudio: "Stüdyo", imageGen: "Resim Üret", settings: "Ayarlar", placeholder: "Bir şey sor...", send: "Gönder", generating: "Düşünüyor...", codePlaceholder: "Uygulamayı tarif et...", runCode: "Çalıştır", preview: "Önizleme", logout: "Çıkış", poweredBy: "Iyed Harrabi", theme: "Tema", language: "Dil", accessGranted: "Erişim İzni", newChat: "Yeni Sohbet", history: "Geçmiş", noHistory: "Geçmiş yok", prefName: "İsim", activationCode: "Kod", creativeMode: "Yaratıcı Mod", active: "AKTİF", inactive: "PASİF", saveExit: "Kaydet ve Çık", recording: "Kaydediliyor...", analyze: "Analiz ediliyor...", uploadFile: "Dosya Yükle", feedback: "Geri Bildirim", feedbackTitle: "Topluluk", leaveFeedback: "Yorum yap", submit: "Gönder", rating: "Puan", noFeedback: "Yorum yok.", readAloud: "Oku", stopReading: "Dur", live: "Canlı", startLive: "Başla", endLive: "Bitir", liveConnecting: "Bağlanıyor...", liveActive: "Bağlı" },
  ru: { welcome: "Добро пожаловать", loginTitle: "Безопасный вход", username: "Имя", password: "Пароль", loginBtn: "Войти", registerBtn: "Регистрация", chat: "Чат", buildStudio: "Студия", imageGen: "Изображения", settings: "Настройки", placeholder: "Спроси что-нибудь...", send: "Отправить", generating: "Думаю...", codePlaceholder: "Опишите приложение...", runCode: "Запуск", preview: "Просмотр", logout: "Выйти", poweredBy: "Iyed Harrabi", theme: "Тема", language: "Язык", accessGranted: "Доступ разрешен", newChat: "Новый чат", history: "История", noHistory: "Нет истории", prefName: "Имя", activationCode: "Код", creativeMode: "Креативный режим", active: "АКТИВЕН", inactive: "НЕАКТИВЕН", saveExit: "Сохранить и выйти", recording: "Запись...", analyze: "Анализ...", uploadFile: "Загрузить файл", feedback: "Отзывы", feedbackTitle: "Сообщество", leaveFeedback: "Оставить отзыв", submit: "Отправить", rating: "Рейтинг", noFeedback: "Нет отзывов.", readAloud: "Читать", stopReading: "Стоп", live: "Live", startLive: "Start", endLive: "Stop", liveConnecting: "Connecting...", liveActive: "Active" },
  zh: { welcome: "欢迎", loginTitle: "安全登录", username: "用户名", password: "密码", loginBtn: "登录", registerBtn: "注册", chat: "聊天", buildStudio: "构建工作室", imageGen: "图像生成", settings: "设置", placeholder: "问点什么...", send: "发送", generating: "思考中...", codePlaceholder: "描述应用...", runCode: "运行", preview: "预览", logout: "登出", poweredBy: "Iyed Harrabi", theme: "主题", language: "语言", accessGranted: "允许访问", newChat: "新聊天", history: "历史", noHistory: "无历史", prefName: "姓名", activationCode: "代码", creativeMode: "创意模式", active: "激活", inactive: "未激活", saveExit: "保存并退出", recording: "录音中...", analyze: "分析中...", uploadFile: "上传文件", feedback: "反馈", feedbackTitle: "社区", leaveFeedback: "发表评论", submit: "提交", rating: "评分", noFeedback: "暂无反馈", readAloud: "朗读", stopReading: "停止", live: "直播", startLive: "开始", endLive: "结束", liveConnecting: "连接中...", liveActive: "已连接" },
  jp: { welcome: "ようこそ", loginTitle: "安全なログイン", username: "ユーザー名", password: "パスワード", loginBtn: "ログイン", registerBtn: "登録", chat: "チャット", buildStudio: "ビルドスタジオ", imageGen: "画像生成", settings: "設定", placeholder: "何か聞いて...", send: "送信", generating: "考え中...", codePlaceholder: "アプリを説明して...", runCode: "実行", preview: "プレビュー", logout: "ログアウト", poweredBy: "Iyed Harrabi", theme: "テーマ", language: "言語", accessGranted: "アクセス許可", newChat: "新しいチャット", history: "履歴", noHistory: "履歴なし", prefName: "名前", activationCode: "コード", creativeMode: "クリエイティブモード", active: "アクティブ", inactive: "非アクティブ", saveExit: "保存して終了", recording: "録音中...", analyze: "分析中...", uploadFile: "ファイルをアップロード", feedback: "フィードバック", feedbackTitle: "コミュニティ", leaveFeedback: "コメントを残す", submit: "送信", rating: "評価", noFeedback: "フィードバックなし", readAloud: "読み上げ", stopReading: "停止", live: "ライブ", startLive: "開始", endLive: "終了", liveConnecting: "接続中...", liveActive: "接続済み" }
};
