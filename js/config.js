// =========================================================================
// SITE CONFIGURATION (CENTRALIZED ADMIN FILE)
// Edit URLs, university details, team members, photos, social links,
// and 3D scene settings here without touching HTML or CSS.
// =========================================================================

const SITE_CONFIG = {
  // Default language on first visit: 'kz', 'ru', or 'en'
  defaultLanguage: "kz",

  // Official Korkyt Ata University page links (automatically switched with language)
  universityUrls: {
    kz: "https://korkyt.edu.kz/page/131",
    ru: "https://korkyt.edu.kz/ru/page/131",
    en: "https://korkyt.edu.kz/en/page/131"
  },

  // Official IT Helpdesk portal URL
  helpdeskUrl: "https://help-desk.korkyt.kz/",

  // Official university logo path (extracted from regulation document)
  logoPath: "assets/korkyt-logo.png",

  // Optional verified contact info (leave empty "" to keep hidden)
  contact: {
    email: "",
    phone: "",
    address: ""
  },

  // Department gallery photographs (used in editorial showcase)
  galleryPhotos: [
    {
      src: "photos/gal2.jpg",
      altKey: "gallery.alt2"
    },
    {
      src: "photos/gal1.jpg",
      altKey: "gallery.alt1"
    },
    {
      src: "photos/gal3.jpg",
      altKey: "gallery.alt3"
    }
  ]
};

// =========================================================================
// TEAM MEMBERS CONFIGURATION
// Edit photos, names, experience, or social links here.
// All 5 icons (Instagram, Facebook, WhatsApp, Telegram, Email) appear on cards;
// add full URLs / email addresses below to activate clickable links.
// =========================================================================
const teamMembers = [
  {
    id: 1,
    name: "Жұмаділла Б.Р.",
    position: "Бөлім басшысы",
    roleKey: "head",
    experience: 10,
    isHead: true,
    imageFront: "photos/Bakytzhan-1.jpg",
    imageBack: "photos/Bakytzhan-2.jpg",
    instagram: "",
    facebook: "",
    whatsapp: "",
    telegram: "",
    email: ""
  },
  {
    id: 2,
    name: "Қуатов Р.Ж.",
    position: "Маман",
    roleKey: "specialist",
    experience: 28,
    isHead: false,
    imageFront: "photos/Ruslan-1.jpg",
    imageBack: "photos/Ruslan-2.jpg",
    instagram: "",
    facebook: "",
    whatsapp: "",
    telegram: "",
    email: ""
  },
  {
    id: 3,
    name: "Кеуілтай Ә.",
    position: "Маман",
    roleKey: "specialist",
    experience: 9,
    isHead: false,
    imageFront: "photos/Abu-1.jpg",
    imageBack: "photos/Abu-2.jpg",
    instagram: "",
    facebook: "",
    whatsapp: "",
    telegram: "",
    email: ""
  },
  {
    id: 4,
    name: "Ыбрашев П.Б.",
    position: "Маман",
    roleKey: "specialist",
    experience: 5,
    isHead: false,
    imageFront: "photos/Parasat-1.jpg",
    imageBack: "photos/Parasat-2.jpg",
    instagram: "",
    facebook: "",
    whatsapp: "",
    telegram: "",
    email: ""
  },
  {
    id: 5,
    name: "Деріпсалы Е.",
    position: "Маман",
    roleKey: "specialist",
    experience: 5,
    isHead: false,
    imageFront: "photos/Erzhan-1.jpg",
    imageBack: "photos/Erzhan-2.jpg",
    instagram: "",
    facebook: "",
    whatsapp: "",
    telegram: "",
    email: ""
  },
  {
    id: 6,
    name: "Боханов Н.К.",
    position: "Маман",
    roleKey: "specialist",
    experience: 5,
    isHead: false,
    imageFront: "photos/Nurlan-1.jpg",
    imageBack: "photos/Nurlan-2.jpg",
    instagram: "",
    facebook: "",
    whatsapp: "",
    telegram: "",
    email: ""
  }
];

// =========================================================================
// THREE.JS VISUAL SETTINGS
// Adjust 3D LiDAR wave, binary 0/1 matrix, and neural ornament colors.
// =========================================================================
const THREE_CONFIG = {
  colors: {
    navy: 0x113060,
    deepNavy: 0x091a33,
    gold: 0xdbc38f,
    accentBlue: 0x3b6cb7,
    softCyan: 0x7aa4e8
  },
  desktop: {
    lidarCols: 28,
    lidarRows: 18,
    binaryCount: 36,
    neuralNodes: 26
  },
  mobile: {
    lidarCols: 16,
    lidarRows: 12,
    binaryCount: 16,
    neuralNodes: 14
  },
  mouseParallaxStrength: 0.35
};
