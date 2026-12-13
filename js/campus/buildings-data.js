// =========================================================================
// KORKYT ATA DIGITAL CAMPUS — 23 OBJECTS DATASET & CONFIGURATION
// Source: "здание сооружение 12.10.2026г.xlsx" + Phase 2 verified research.
// RULE: All 23 objects remain strictly independent (never merged).
// Exact real (lat, lon) coordinates & 2GIS URLs are preserved for every
// building; `scenePos` provides clean non-overlapping 3D diorama spacing.
// =========================================================================

(function (global) {
  "use strict";

  const CAMPUS_CONFIG = {
    // -----------------------------------------------------------------------
    // 2GIS MAPGL API KEY (Optional)
    // Get a key at https://platform.2gis.ru/ (MapGL JS API) and paste below.
    // -----------------------------------------------------------------------
    twoGisApiKey: "",

    dracoDecoderPath: "https://www.gstatic.com/draco/versioned/decoders/1.5.6/",

    geoOrigin: {
      lat: 44.8285,
      lon: 65.5110
    },

    coordinateOverrides: {},

    performancePresets: {
      HIGH: {
        maxDpr: 2.0,
        shadows: true,
        antialias: true,
        lodDistance: 150,
        networkPulses: 32,
        particles: 160,
        maxFps: 60
      },
      BALANCED: {
        maxDpr: 1.5,
        shadows: false,
        antialias: true,
        lodDistance: 100,
        networkPulses: 18,
        particles: 90,
        maxFps: 45
      },
      PERFORMANCE: {
        maxDpr: 1.0,
        shadows: false,
        antialias: false,
        lodDistance: 60,
        networkPulses: 8,
        particles: 35,
        maxFps: 30
      }
    }
  };

  // =========================================================================
  // ALL 23 CAMPUS OBJECTS (UNIQUE IDs 1–23, ZERO COLLISION SCENE POSITIONS)
  // =========================================================================
  const CAMPUS_BUILDINGS = [
    {
      id: 1,
      category: "admin",
      name: { kz: "Бас әкімшілік корпус", ru: "Главный административный корпус", en: "Main Administrative Building" },
      address: { kz: "Әйтеке би көш., 29А", ru: "Айтеке би зд.29А", en: "29A Aiteke bi St." },
      lat: 44.843573, lon: 65.504638,
      coordStatus: "VERIFIED", status: "VERIFIED", floors: 5, footprint: [26, 13],
      modelType: "main-rectorate", scenePos: [-8, -32],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001062561358/tab/inside",
      glbUrl: "", photo: "",
      institutes: {
        kz: ["Экономика және құқық институты"],
        ru: ["Институт экономики и права"],
        en: ["Institute of Economics and Law"]
      },
      sources: ["Excel SRC-01", "2GIS", "korkyt.edu.kz", "Yandex Maps"],
      description: {
        kz: "Қорқыт Ата атындағы Қызылорда университетінің 5 қабатты бас ғимараты: ректорат, проректорлар кабинеттері, әкімшілік қызметтер және ғылыми кітапхана залы.",
        ru: "5-этажное главное здание университета: ректорат, офисы проректоров, административные службы и центральный читальный зал.",
        en: "5-story flagship university building housing the Rectorate, Vice-Rectors, central administration, and main reading hall."
      }
    },
    {
      id: 2,
      category: "academic",
      name: { kz: "№1 оқу корпусы", ru: "Учебный корпус№1", en: "Academic Building No. 1" },
      address: { kz: "Әбілқайыр хан көш., 50А", ru: "ул.Абулхаир Хан,зд.50А", en: "50A Abulkhair Khan St." },
      lat: 44.836992, lon: 65.502425,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 4, footprint: [20, 10],
      modelType: "academic-classic", scenePos: [-28, -14],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001063229935/65.502425%2C44.836992?m=65.503547%2C44.837412%2F17.07",
      glbUrl: "", photo: "",
      institutes: {
        kz: ["Гуманитарлық-педагогикалық институты"],
        ru: ["Гуманитарно-педагогический институт"],
        en: ["Institute of Humanities and Pedagogy"]
      },
      sources: ["Excel SRC-01", "2GIS", "korkyt.edu.kz"],
      description: {
        kz: "Мультимедиалық аудиториялар мен оқу зертханалары орналасқан №1 оқу корпусы.",
        ru: "Учебный корпус №1 с мультимедийными аудиториями и лабораториями.",
        en: "Academic Building No. 1 with multimedia classrooms and study spaces."
      }
    },
    {
      id: 3,
      category: "academic",
      name: { kz: "№2 оқу корпусы", ru: "Учебный корпус№2", en: "Academic Building No. 2" },
      address: { kz: "Ыбырай Жахаев көш., 3", ru: "ул.Ыбырай Жахаева ,зд.3", en: "3 Ybyrai Zhakhaev St." },
      lat: 44.839443, lon: 65.505345,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 4, footprint: [18, 10],
      modelType: "academic-wing", scenePos: [-12, -18],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001063229935/65.502425%2C44.836992?m=65.505345%2C44.839443%2F18.09",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Ы. Жахаев көшесіндегі оқу кешенінің құрамындағы №2 оқу корпусы.",
        ru: "Учебный корпус №2 в составе академического кластера на ул. Ыбырая Жахаева, 3.",
        en: "Academic Building No. 2 within the Zhakhaev St. academic cluster."
      }
    },
    {
      id: 4,
      category: "academic",
      name: { kz: "№3 оқу корпусы", ru: "Учебный корпус№3", en: "Academic Building No. 3" },
      address: { kz: "Ыбырай Жахаев көш., 3", ru: "ул.Ыбырай Жахаева ,зд.3", en: "3 Ybyrai Zhakhaev St." },
      lat: 44.8395, lon: 65.50473,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 3, footprint: [17, 9],
      modelType: "academic-classic", scenePos: [2, -18],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076374391350/65.50473%2C44.8395?m=65.505345%2C44.839443%2F18.09",
      glbUrl: "", photo: "",
      institutes: {
        kz: ["Әскери кафедра"],
        ru: ["Военная кафедра"],
        en: ["Military Department"]
      },
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Ы. Жахаев, 3 мекенжайындағы №3 дербес оқу корпусы.",
        ru: "Самостоятельный учебный корпус №3 по адресу ул. Ы. Жахаева, 3.",
        en: "Independent Academic Building No. 3 at 3 Zhakhaev St."
      }
    },
    {
      id: 5,
      category: "academic",
      name: { kz: "№4 оқу корпусы", ru: "Учебный корпус№4", en: "Academic Building No. 4" },
      address: { kz: "Ыбырай Жахаев көш., 3", ru: "ул.Ыбырай Жахаева ,зд.3", en: "3 Ybyrai Zhakhaev St." },
      lat: 44.838914, lon: 65.504992,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 4, footprint: [19, 10],
      modelType: "academic-modern", scenePos: [16, -18],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001062791221/65.504992%2C44.838914?m=65.505345%2C44.839443%2F18.09",
      glbUrl: "", photo: "",
      institutes: {
        kz: ["Инженерлі-технологиялық институт"],
        ru: ["Инженерно-технологический институт"],
        en: ["Institute of Engineering and Technology"]
      },
      sources: ["Excel SRC-01", "2GIS", "korkyt.edu.kz"],
      description: {
        kz: "Инженерлік-технологиялық бағыттағы физика және қолданбалы зертханалар орналасқан №4 оқу корпусы.",
        ru: "Учебный корпус №4, в котором размещены физические и профильные лаборатории Инженерно-технологического института.",
        en: "Academic Building No. 4 housing physics and engineering laboratories."
      }
    },
    {
      id: 6,
      category: "academic",
      name: { kz: "№5 оқу корпусы", ru: "Учебный корпус№5", en: "Academic Building No. 5" },
      address: { kz: "Н. Назарбаев даңғ., 15", ru: "проспект Н.Назарбаева,15", en: "15 N. Nazarbayev Ave." },
      lat: 44.814948, lon: 65.515799,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 4, footprint: [21, 11],
      modelType: "academic-wing", scenePos: [-6, 22],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076373351295/65.515799%2C44.814948?m=65.518063%2C44.817476%2F16.03",
      glbUrl: "", photo: "",
      institutes: {
        kz: ["Жасанды интеллект институты", "Инженерлі-технологиялық институт"],
        ru: ["Институт искусственного интеллекта", "Инженерно-технологический институт"],
        en: ["Institute of Artificial Intelligence", "Institute of Engineering and Technology"]
      },
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Н. Назарбаев даңғылы, 15 кампусындағы №5 оқу корпусы.",
        ru: "Учебный корпус №5 на территории кампуса по проспекту Н. Назарбаева, 15.",
        en: "Academic Building No. 5 located on the Nazarbayev Ave. 15 campus."
      }
    },
    {
      id: 7,
      category: "academic",
      name: { kz: "№6 оқу корпусы", ru: "Учебный корпус№6", en: "Academic Building No. 6" },
      address: { kz: "Ыбырай Жахаев көш., 11", ru: "ул.Ыбырай Жахаева ,зд.11", en: "11 Ybyrai Zhakhaev St." },
      lat: 44.836474, lon: 65.505456,
      coordStatus: "VERIFIED", status: "VERIFIED", floors: 3, footprint: [18, 9.5],
      modelType: "academic-classic", scenePos: [-12, -5],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001063286424/65.505456%2C44.836474?m=65.506471%2C44.836083%2F17.76",
      glbUrl: "", photo: "",
      institutes: {
        kz: ["Жаратылыстану институты"],
        ru: ["Институт естествознания"],
        en: ["Institute of Natural Sciences"]
      },
      sources: ["Excel SRC-01", "2GIS (3 floors)", "jsprav.ru"],
      description: {
        kz: "Ы. Жахаев, 11 мекенжайында орналасқан 3 қабатты №6 оқу корпусы.",
        ru: "3-этажный учебный корпус №6 по адресу ул. Ыбырая Жахаева, 11.",
        en: "3-story Academic Building No. 6 located at 11 Zhakhaev St."
      }
    },
    {
      id: 8,
      category: "academic",
      name: { kz: "№7 оқу корпусы", ru: "Учебный корпус№7", en: "Academic Building No. 7" },
      address: { kz: "Төле би көш., 36", ru: "ул.Төле би,36", en: "36 Tole bi St." },
      lat: 44.835236, lon: 65.506579,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 4, footprint: [17, 9.5],
      modelType: "academic-modern", scenePos: [-26, 4],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001063286556/65.506579%2C44.835236?m=65.506795%2C44.83543%2F17.76",
      glbUrl: "", photo: "",
      institutes: {
        kz: ["Педагогика және дәстүрлі өнер институты"],
        ru: ["Институт педагогики и традиционного искусства"],
        en: ["Institute of Pedagogy and Traditional Arts"]
      },
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Төле би, 36 студенттік кешеніндегі №7 оқу корпусы.",
        ru: "Учебный корпус №7 в составе университетского комплекса на ул. Толе би, 36.",
        en: "Academic Building No. 7 within the Tole bi St. 36 university complex."
      }
    },
    {
      id: 9,
      category: "academic",
      name: { kz: "№8 оқу корпусы", ru: "Учебный корпус№8", en: "Academic Building No. 8" },
      address: { kz: "Төле би көш., 36", ru: "ул.Төле би,36", en: "36 Tole bi St." },
      lat: 44.835178, lon: 65.505862,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 3, footprint: [16, 9],
      modelType: "academic-classic", scenePos: [-12, 7],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001069341425/65.505862%2C44.835178?m=65.506801%2C44.835421%2F17.76",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Төле би, 36 мекенжайындағы №8 оқу корпусы.",
        ru: "Учебный корпус №8 по адресу ул. Толе би, 36.",
        en: "Academic Building No. 8 at 36 Tole bi St."
      }
    },
    {
      id: 10,
      category: "academic",
      name: { kz: "№9 оқу корпусы", ru: "Учебный корпус№9", en: "Academic Building No. 9" },
      address: { kz: "Амангелді Иманов көш., 60", ru: "ул.Амангельды Иманов ,60", en: "60 Amangeldy Imanov St." },
      lat: 44.830749, lon: 65.514659,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 4, footprint: [20, 10],
      modelType: "academic-wing", scenePos: [30, -6],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001063238084/65.514659%2C44.830749?m=65.515139%2C44.830496%2F18.01",
      glbUrl: "", photo: "",
      institutes: {
        kz: ["Жаратылыстану институты"],
        ru: ["Институт естествознания"],
        en: ["Institute of Natural Sciences"]
      },
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Амангелді Иманов көшесі, 60 мекенжайындағы №9 оқу корпусы.",
        ru: "Учебный корпус №9 по адресу ул. Амангельды Иманова, 60.",
        en: "Academic Building No. 9 located at 60 Amangeldy Imanov St."
      }
    },
    {
      id: 11,
      category: "dormitory",
      name: { kz: "№1 жатақхана", ru: "Общежитие№1", en: "Dormitory No. 1" },
      address: { kz: "Төле би көш., 36", ru: "ул.Төле би,36", en: "36 Tole bi St." },
      lat: 44.834979, lon: 65.506813,
      coordStatus: "VERIFIED", status: "VERIFIED", floors: 5, footprint: [19, 8.5],
      modelType: "dormitory", scenePos: [4, 8],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076374361076/65.506813%2C44.834979?m=65.506877%2C44.834825%2F18.33",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS (5 floors)", "korkyt.edu.kz"],
      description: {
        kz: "Төле би, 36 аумағындағы 5 қабатты №1 студенттер жатақханасы.",
        ru: "5-этажное студенческое общежитие №1 в комплексе по ул. Толе би, 36.",
        en: "5-story Student Dormitory No. 1 at the 36 Tole bi St. residential block."
      }
    },
    {
      id: 12,
      category: "dormitory",
      name: { kz: "№2 жатақхана", ru: "Общежитие№2", en: "Dormitory No. 2" },
      address: { kz: "Төле би көш., 36", ru: "ул.Төле би,36", en: "36 Tole bi St." },
      lat: 44.834432, lon: 65.505924,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 5, footprint: [19, 8.5],
      modelType: "dormitory", scenePos: [18, 8],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076374357413/65.505924%2C44.834432?m=65.507045%2C44.835127%2F17.68",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Оқу залдары мен бейнебақылау жүйесі бар №2 студенттер жатақханасы.",
        ru: "Студенческое общежитие №2 с читальным залом и системой контроля доступа.",
        en: "Student Dormitory No. 2 equipped with study rooms and access control."
      }
    },
    {
      id: 13,
      category: "dormitory",
      name: { kz: "№3 жатақхана", ru: "Общежитие№3", en: "Dormitory No. 3" },
      address: { kz: "Н. Назарбаев даңғ., 15", ru: "проспект Н.Назарбаева,15", en: "15 N. Nazarbayev Ave." },
      lat: 44.812725, lon: 65.517009,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 5, footprint: [20, 8.5],
      modelType: "dormitory", scenePos: [8, 35],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076373349353/65.517009%2C44.812725?m=65.51807%2C44.812198%2F17.67",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Н. Назарбаев даңғылы, 15 студенттік кешеніндегі №3 жатақхана.",
        ru: "Общежитие №3 на территории кампуса по проспекту Н. Назарбаева, 15.",
        en: "Dormitory No. 3 on the 15 Nazarbayev Ave. campus."
      }
    },
    {
      id: 14,
      category: "dormitory",
      name: { kz: "№4 жатақхана (Ғалымдар үйі)", ru: "Общежитие№4 Дом ученых", en: "Dormitory No. 4 (House of Scientists)" },
      address: { kz: "Н. Назарбаев даңғ., 15", ru: "проспект Н.Назарбаева,15", en: "15 N. Nazarbayev Ave." },
      lat: 44.81227, lon: 65.517617,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 5, footprint: [19, 9],
      modelType: "dormitory", scenePos: [22, 35],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076373349313/65.517617%2C44.81227?m=65.51807%2C44.812198%2F17.67",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Ғалымдар үйі — №4 жатақхана ғимараты (Н. Назарбаев даңғылы, 15).",
        ru: "Общежитие №4 «Дом ученых» по проспекту Н. Назарбаева, 15.",
        en: "Dormitory No. 4 — House of Scientists at 15 Nazarbayev Ave."
      }
    },
    {
      id: 15,
      category: "dormitory",
      name: { kz: "№5 жатақхана", ru: "Общежитие№5", en: "Dormitory No. 5" },
      address: { kz: "Қ. Ажаров көш., 34", ru: "ул.К.Ажарова,34", en: "34 K. Azharov St." },
      lat: 44.815287, lon: 65.521342,
      coordStatus: "VERIFIED", status: "VERIFIED", floors: 5, footprint: [20, 9],
      modelType: "dormitory", scenePos: [36, 18],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001101555924/65.521342%2C44.815287?m=65.520989%2C44.814867%2F17.66",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS", "korkyt.edu.kz"],
      description: {
        kz: "Қ. Ажаров, 34 мекенжайындағы №5 студенттер үйі.",
        ru: "Студенческий дом №5 по ул. Курмангали Ажарова, 34.",
        en: "Student Dormitory No. 5 located at 34 K. Azharov St."
      }
    },
    {
      id: 16,
      category: "campus",
      name: { kz: "«Жігер» асханасы", ru: 'Столовая "Жигер"', en: 'Canteen "Zhiger"' },
      address: { kz: "Н. Назарбаев даңғ., 15", ru: "проспект Н.Назарбаева,15", en: "15 N. Nazarbayev Ave." },
      lat: 44.813058, lon: 65.516598,
      coordStatus: "VERIFIED", status: "CONCEPTUAL", floors: 2, footprint: [15, 11],
      modelType: "dining-pavilion", scenePos: [-6, 35],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076373346274/65.516598%2C44.813058?m=65.516821%2C44.813553%2F18.73",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Университет кампусындағы «Жігер» қоғамдық тамақтану павильоны.",
        ru: "Студенческая столовая «Жигер» на территории кампуса.",
        en: "Campus dining pavilion 'Zhiger' at 15 Nazarbayev Ave."
      }
    },
    {
      id: 17,
      category: "campus",
      name: { kz: "Материалдық-техникалық қойма", ru: "Материальный-технический Склад", en: "Material & Technical Warehouse" },
      address: { kz: "Н. Назарбаев даңғ., 15", ru: "проспект Н.Назарбаева,15", en: "15 N. Nazarbayev Ave." },
      lat: 44.813047, lon: 65.515726,
      coordStatus: "VERIFIED", status: "CONCEPTUAL", floors: 1, footprint: [18, 10],
      modelType: "warehouse", scenePos: [-20, 34],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076373346073/65.515726%2C44.813047?m=65.516821%2C44.813553%2F18.73",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Университеттің материалдық-техникалық жабдықтау және сақтау нысаны.",
        ru: "Объект материально-технического снабжения и хранения университета.",
        en: "University material and technical logistics warehouse."
      }
    },
    {
      id: 18,
      category: "science",
      name: { kz: "Кітапхана", ru: "Библиотека", en: "Scientific Library" },
      address: { kz: "К. Байсейітова көш., 100", ru: "ул.Байсеитова ,100", en: "100 K. Baiseitova St." },
      lat: 44.8434, lon: 65.500638,
      coordStatus: "VERIFIED", status: "VERIFIED", floors: 3, footprint: [21, 12],
      modelType: "library", scenePos: [-30, -30],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076408785504/65.500638%2C44.8434?m=65.500729%2C44.843255%2F20",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS", "Yandex Maps", "korkyt.edu.kz"],
      description: {
        kz: "Қорқыт Ата университетінің ғылыми кітапханасы, оқу залдары және электрондық ресурстар орталығы.",
        ru: "Научная библиотека Университета Коркыт Ата, читальные залы и центр электронных ресурсов.",
        en: "Korkyt Ata University Scientific Library, reading halls, and digital archive center."
      }
    },
    {
      id: 19,
      category: "sport",
      name: { kz: "«Сейхун» спорт-сауықтыру кешені", ru: 'Спортивно-оздоровительный комплекс "Сейхун"', en: 'Sports & Wellness Complex "Seykhun"' },
      address: { kz: "Қ. Ажаров көш., 34", ru: "ул.К.Ажарова,34", en: "34 K. Azharov St." },
      lat: 44.814537, lon: 65.521217,
      coordStatus: "VERIFIED", status: "VERIFIED", floors: 2, footprint: [24, 15],
      modelType: "sports-arena", scenePos: [36, 30],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001062702476/65.521217%2C44.814537?m=65.520989%2C44.814867%2F17.66",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS", "korkyt.edu.kz"],
      description: {
        kz: "Жүзу бассейні, спорт залдары және студенттік спорт инфрақұрылымы бар «Сейхун» кешені.",
        ru: "Спортивно-оздоровительный комплекс «Сейхун» с бассейном и спортивными залами.",
        en: "Seykhun Sports & Wellness Complex featuring a swimming pool and athletic halls."
      }
    },
    {
      id: 20,
      category: "science",
      name: { kz: "Ботаникалық бақ", ru: "Ботанический сад", en: "Botanical Garden" },
      address: { kz: "Қ. Ажаров көш., 23", ru: "ул.К.Ажарова,23", en: "23 K. Azharov St." },
      lat: 44.813445, lon: 65.521441,
      coordStatus: "VERIFIED", status: "VERIFIED", floors: 1, footprint: [22, 14],
      modelType: "botanical-dome", scenePos: [36, 43],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001101923712/65.521441%2C44.813445?m=65.519957%2C44.813659%2F17.64",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS", "korkyt.edu.kz"],
      description: {
        kz: "Университеттің ғылыми-тәжірибелік ботаникалық бағы және жылыжай шаруашылығы.",
        ru: "Научно-экспериментальный ботанический сад и тепличное хозяйство университета.",
        en: "University botanical garden and ecological greenhouse research complex."
      }
    },
    {
      id: 21,
      category: "campus",
      name: { kz: "Студенттер сарайы", ru: "Студенческий сарай", en: "Student Palace" },
      address: { kz: "Ыбырай Жахаев көш., 11", ru: "ул.Ыбырай Жахаева ,зд.11", en: "11 Ybyrai Zhakhaev St." },
      lat: 44.836474, lon: 65.505456,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 3, footprint: [20, 12],
      modelType: "student-palace", scenePos: [6, -5],
      url2gis: "https://2gis.kz/kyzylorda/firm/70000001063286424/65.505456%2C44.836474?m=65.506471%2C44.836083%2F17.76",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS", "korkyt.edu.kz (460-seat hall)"],
      description: {
        kz: "Концерт залы мен жастар мәдени орталығы бар Студенттер сарайы.",
        ru: "Студенческий дворец (культурно-молодежный центр и концертный зал).",
        en: "Student Palace cultural & assembly complex."
      }
    },
    {
      id: 22,
      category: "science",
      name: { kz: "Инженерлік парк", ru: "инженерный парк", en: "Engineering Park" },
      address: { kz: "Н. Назарбаев даңғ., 15", ru: "проспект Н.Назарбаева,15", en: "15 N. Nazarbayev Ave." },
      lat: 44.814948, lon: 65.515799,
      coordStatus: "VERIFIED", status: "PARTIALLY VERIFIED", floors: 3, footprint: [22, 12],
      modelType: "engineering-park", scenePos: [10, 22],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076373351295/65.515799%2C44.814948?m=65.518063%2C44.817476%2F16.03",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS", "gov.kz", "korkyt.edu.kz"],
      description: {
        kz: "Заманауи ғылыми-зерттеу зертханалары мен жоғары технологиялық R&D орталығы — Инженерлік парк.",
        ru: "Инженерный парк — высокотехнологичная площадка с современными научно-исследовательскими лабораториями.",
        en: "Engineering Park — high-tech R&D innovation hub and scientific laboratory center."
      }
    },
    {
      id: 23,
      category: "campus",
      name: { kz: "Студенттік қалашық", ru: "студенческий городок", en: "Student Campus Town" },
      address: { kz: "Төле би көш., 36", ru: "ул.Төле би,36", en: "36 Tole bi St." },
      lat: 44.834979, lon: 65.506813,
      coordStatus: "VERIFIED", status: "CONCEPTUAL", floors: 3, footprint: [20, 12],
      modelType: "campus-hub", scenePos: [-18, 17],
      url2gis: "https://2gis.kz/kyzylorda/geo/70030076374361076/65.506813%2C44.834979?m=65.506877%2C44.834825%2F18.33",
      glbUrl: "", photo: "",
      sources: ["Excel SRC-01", "2GIS"],
      description: {
        kz: "Төле би, 36 аумағындағы студенттік қалашық инфрақұрылымдық аймағы.",
        ru: "Студенческий городок на территории комплекса по ул. Толе би, 36.",
        en: "Student Campus Town hub at the 36 Tole bi St. complex."
      }
    }
  ];

  function getResolvedBuildings() {
    const overrides = CAMPUS_CONFIG.coordinateOverrides || {};
    return CAMPUS_BUILDINGS.map((b) => {
      const ov = overrides[b.id];
      if (ov && typeof ov.lat === "number" && typeof ov.lon === "number") {
        return Object.assign({}, b, { lat: ov.lat, lon: ov.lon, coordStatus: "VERIFIED" });
      }
      return b;
    });
  }

  global.CAMPUS_CONFIG = CAMPUS_CONFIG;
  global.CAMPUS_BUILDINGS = getResolvedBuildings();
})(window);
