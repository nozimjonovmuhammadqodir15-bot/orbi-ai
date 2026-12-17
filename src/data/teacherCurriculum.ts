import { Language, Stage, LessonData } from '../types/teacher';

export const LANGUAGES: Language[] = [
  {
    id: 'en',
    name: 'Ingliz tili',
    nativeName: 'English',
    flag: '🇬🇧',
    description: "Dunyo bo'ylab eng ko'p talab qilinadigan xalqaro muloqot, IT va biznes tili.",
    speakers: '1.5 mlrd+',
    difficulty: 'Oson',
    speechLang: 'en-US',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    id: 'ru',
    name: 'Rus tili',
    nativeName: 'Русский',
    flag: '🇷🇺',
    description: 'MDH va Yevroosiyo hududida keng tarqalgan adabiy va amaliy til.',
    speakers: '260 mln+',
    difficulty: "O'rtacha",
    speechLang: 'ru-RU',
    color: 'from-sky-500 to-blue-700',
  },
  {
    id: 'tr',
    name: 'Turk tili',
    nativeName: 'Türkçe',
    flag: '🇹🇷',
    description: "O'zbek tiliga eng yaqin qardosh turkiy til. O'rganish juda tez va oson.",
    speakers: '85 mln+',
    difficulty: 'Oson',
    speechLang: 'tr-TR',
    color: 'from-rose-500 to-red-600',
  },
  {
    id: 'ko',
    name: 'Koreys tili',
    nativeName: '한국어 (Hangugeo)',
    flag: '🇰🇷',
    description: "Hangul alifbosi, zamonaviy madaniyat (K-pop, K-drama) va biznes tili.",
    speakers: '80 mln+',
    difficulty: "O'rtacha",
    speechLang: 'ko-KR',
    color: 'from-violet-500 to-purple-700',
  },
  {
    id: 'ja',
    name: 'Yapon tili',
    nativeName: '日本語 (Nihongo)',
    flag: '🇯🇵',
    description: 'Yuksak texnologiyalar, anime va qadimiy Sharq ananalari tili.',
    speakers: '125 mln+',
    difficulty: 'Qiyinroq',
    speechLang: 'ja-JP',
    color: 'from-pink-500 to-rose-700',
  },
  {
    id: 'ar',
    name: 'Arab tili',
    nativeName: 'العربية (Al-Arabiyya)',
    flag: '🇸🇦',
    description: "Qur'on tili, boy tarix va Yaqin Sharqning asosiy savdo tili.",
    speakers: '400 mln+',
    difficulty: "O'rtacha",
    speechLang: 'ar-SA',
    color: 'from-emerald-500 to-teal-700',
  },
  {
    id: 'de',
    name: 'Nemis tili',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    description: 'Yevropaning iqtisodiy markazi, muhandislik va oliy taʼlim tili.',
    speakers: '135 mln+',
    difficulty: "O'rtacha",
    speechLang: 'de-DE',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'zh',
    name: 'Xitoy tili',
    nativeName: '中文 (Zhongwen)',
    flag: '🇨🇳',
    description: 'Dunyodagi eng yirik aholi soʻzlashadigan, global iqtisodiyot tili.',
    speakers: '1.3 mlrd+',
    difficulty: 'Qiyinroq',
    speechLang: 'zh-CN',
    color: 'from-red-500 to-yellow-600',
  },
];

export const STAGES: Stage[] = [
  {
    id: 1,
    title: '1-bosqich: Alifbo va tovushlar',
    subtitle: 'Harflar, asosiy tovushlar va o‘qilish qoidalari',
    description: "Tilning poydevori. Har bir tovushning o'zbekcha harflardagi aniq talaffuzi va o'qilish namunasi.",
    iconName: 'BookOpen',
  },
  {
    id: 2,
    title: '2-bosqich: Salomlashish va tanishuv',
    subtitle: 'Kun davomida muloqot va o‘zini tanishtirish',
    description: 'Oddiy muloqotni boshlash, ismni aytish, hol-ahvol so‘rash va xayrlashish so‘zlari.',
    iconName: 'Smile',
  },
  {
    id: 3,
    title: '3-bosqich: Sonlar, ranglar, oila',
    subtitle: 'Baza tushunchalari va atrofdagi olam',
    description: '1 dan 10 gacha sonlar, asosiy ranglar va oila aʼzolarining nomlari.',
    iconName: 'Shapes',
  },
  {
    id: 4,
    title: '4-bosqich: Kundalik iboralar va oddiy gaplar',
    subtitle: 'Do‘kon, ko‘cha va do‘stlar bilan so‘zlashuv',
    description: 'Rahmat aytish, iltimos qilish, qayerdaligini so‘rash va kundalik zarur jumlalar.',
    iconName: 'MessageCircle',
  },
  {
    id: 5,
    title: '5-bosqich: Sodda grammatika',
    subtitle: 'Gap tuzish qoidalari va zamonlar asoslari',
    description: 'Ot, sifat va feʼllarni to‘g‘ri bog‘lash orqali mustaqil gap tuza olish ko‘nikmasi.',
    iconName: 'Sparkles',
  },
];

// Fallback curated lesson data to guarantee instant, 100% reliable interactive lessons
export const CURATED_LESSONS: Record<string, Record<number, LessonData>> = {
  en: {
    1: {
      languageId: 'en',
      stageId: 1,
      stageTitle: '1-bosqich: Alifbo va tovushlar (Alphabet & Sounds)',
      explanation:
        "Ingliz tili lotin alifbosidagi 26 ta harfdan iborat (5 ta unli: A, E, I, O, U va 21 ta undosh). Ingliz tilida harflar alifbodagiga qaraganda so'z ichida boshqacha o'qilishi mumkin. Masalan, 'A' harfi ba'zan [ey], ba'zan [e] yoki [a] deb o'qiladi.",
      tips: "Har bir so'zning o'qilishini yodlash uchun transkripsiyaga va o'zbekcha yozilgan fonetik talaffuzga diqqat qiling. Doim ovoz chiqarib takrorlang!",
      vocabulary: [
        {
          word: 'Apple',
          translation: 'Olma',
          pronunciation: '[Ep-pl]',
          example: 'An apple is sweet. (Olma shirin.)',
        },
        {
          word: 'Book',
          translation: 'Kitob',
          pronunciation: '[Buk]',
          example: 'I have a book. (Menda kitob bor.)',
        },
        {
          word: 'Cat',
          translation: 'Mushuk',
          pronunciation: '[Ket]',
          example: 'The cat is sleeping. (Mushuk uxlayapti.)',
        },
        {
          word: 'Dog',
          translation: 'It',
          pronunciation: '[Dog]',
          example: 'The dog is friendly. (It do‘stona.)',
        },
        {
          word: 'Sun',
          translation: 'Quyosh',
          pronunciation: '[San]',
          example: 'The sun is shining. (Quyosh charqlamoqda.)',
        },
        {
          word: 'Tree',
          translation: 'Daraxt',
          pronunciation: '[Trii]',
          example: 'A green tree. (Yashil daraxt.)',
        },
      ],
      quiz: [
        {
          id: 'en_1_q1',
          question: "'Cat' so‘zining o‘zbekcha maʼnosi nima?",
          options: ['Mushuk', 'It', 'Kitob', 'Quyosh'],
          correctIndex: 0,
          explanation: "'Cat' so'zi ingliz tilida 'Mushuk' degan ma'noni bildiradi va [Ket] deb talaffuz qilinadi.",
        },
        {
          id: 'en_1_q2',
          question: "'Book' so‘zi qanday talaffuz qilinadi?",
          options: ['[Bok]', '[Buk]', '[Bek]', '[Bayk]'],
          correctIndex: 1,
          explanation: "Ingliz tilidagi 'oo' harflari ko'pincha o'zbek tilidagi 'u' tovushini beradi, ya'ni [Buk].",
        },
        {
          id: 'en_1_q3',
          question: "Quyidagilardan qaysi biri 'Quyosh' so‘zining inglizcha tarjimasi?",
          options: ['Tree', 'Apple', 'Sun', 'Dog'],
          correctIndex: 2,
          explanation: "'Sun' [San] so'zi ingliz tilida 'Quyosh' demakdir.",
        },
        {
          id: 'en_1_q4',
          question: "'Apple' so‘zining to‘g‘ri o‘zbekcha talaffuz varianti qaysi?",
          options: ['[Ap-ple]', '[Ep-pl]', '[O-pl]', '[Ep-ley]'],
          correctIndex: 1,
          explanation: "'Apple' so'zi inglizcha fonetikada yumshoq [Ep-pl] deb o'qiladi.",
        },
      ],
      summary: "Barakalla! Siz ingliz tili alifbosi va ilk sodda so'zlarni muvaffaqiyatli o'zlashtirdingiz. Keyingi bosqichga o'tishga tayyorsiz!",
    },
    2: {
      languageId: 'en',
      stageId: 2,
      stageTitle: '2-bosqich: Salomlashish va tanishuv (Greetings & Introductions)',
      explanation:
        "Ingliz tilida salomlashish samimiy va oddiy. Rasmiy va norasmiy vaziyatlar uchun turli iboralar ishlatiladi. Masalan, 'Hello' barcha holatlarga to'g'ri kelsa, 'Hi' do'stlar orasida ishlatiladi.",
      tips: "Salomlashganda har doim tabassum bilan gapiring. 'Nice to meet you' iborasi yangi inson bilan tanishganda doim hurmat bildiradi.",
      vocabulary: [
        {
          word: 'Hello',
          translation: 'Salom (umumiy)',
          pronunciation: '[Hel-lou]',
          example: 'Hello! How are you? (Salom! Qalaysiz?)',
        },
        {
          word: 'Good morning',
          translation: 'Xayrli tong',
          pronunciation: '[Gud mor-ning]',
          example: 'Good morning, teacher! (Xayrli tong, ustoz!)',
        },
        {
          word: 'My name is...',
          translation: 'Mening ismim...',
          pronunciation: '[May neym iz...]',
          example: 'My name is Aziz. (Mening ismim Aziz.)',
        },
        {
          word: 'How are you?',
          translation: 'Qalaysiz? / Ishlaringiz qalay?',
          pronunciation: '[Xau ar yu?]',
          example: 'Hi, how are you today? (Salom, bugun qalaysiz?)',
        },
        {
          word: 'Nice to meet you',
          translation: 'Tanishganimdan xursandman',
          pronunciation: '[Nays tu miit yu]',
          example: 'Nice to meet you, John! (Tanishganimdan xursandman, Jon!)',
        },
        {
          word: 'Goodbye',
          translation: 'Xayr / Salomat bo‘ling',
          pronunciation: '[Gud-bay]',
          example: 'Goodbye, see you tomorrow! (Xayr, ertagacha!)',
        },
      ],
      quiz: [
        {
          id: 'en_2_q1',
          question: "Ertalab kimdir bilan uchrashganda qaysi iborani aytasiz?",
          options: ['Good morning', 'Good night', 'Goodbye', 'My name is'],
          correctIndex: 0,
          explanation: "'Good morning' ertalabki xayrli tong tilagi hisoblanadi.",
        },
        {
          id: 'en_2_q2',
          question: "'My name is...' iborasi o‘zbek tilida nima degani?",
          options: ['Yoshingiz nechida?', 'Mening ismim...', 'Qayerdansiz?', 'Xush kelibsiz'],
          correctIndex: 1,
          explanation: "'My name is...' o'zini tanishtirishda 'Mening ismim...' ma'nosini bildiradi.",
        },
        {
          id: 'en_2_q3',
          question: "'Nice to meet you' qachon aytiladi?",
          options: ['Uxlashga ketganda', 'Ovqatlanayotganda', 'Yangi inson bilan tanishganda', 'Kechirim so‘raganda'],
          correctIndex: 2,
          explanation: "'Nice to meet you' biror inson bilan ilk marta tanishganda 'Tanishganimdan xursandman' ma'nosida aytiladi.",
        },
        {
          id: 'en_2_q4',
          question: "'Goodbye' so‘zining maʼnosi qaysi?",
          options: ['Salom', 'Rahmat', 'Xayr', 'Iltimos'],
          correctIndex: 2,
          explanation: "'Goodbye' xayrlashuv so'zi bo'lib, 'Xayr' deb tarjima qilinadi.",
        },
      ],
      summary: "Ajoyib qadam! Endi siz ingliz tilida bemalol salomlasha olasiz va o'zingizni tanishtira olasiz.",
    },
    3: {
      languageId: 'en',
      stageId: 3,
      stageTitle: '3-bosqich: Sonlar, ranglar, oila (Numbers, Colors, Family)',
      explanation:
        "Atrofdagi narsalarni tasvirlash uchun sonlar va ranglar eng asosiy vosita. Oila a'zolarini o'rganish orqali esa yaqinlaringiz haqida gapirib berishni boshlaysiz.",
      tips: "Ranglarni ingliz tilida o'rganayotganda o'z xonangizdagi narsalarga qarab rangini ayting: 'a blue pen', 'a red cup'!",
      vocabulary: [
        {
          word: 'One, Two, Three',
          translation: 'Bir, Ikki, Uch',
          pronunciation: '[Uan, Tu, Sri]',
          example: 'I have two pens. (Menda ikkita ruchka bor.)',
        },
        {
          word: 'Red',
          translation: 'Qizil',
          pronunciation: '[Red]',
          example: 'A red apple. (Qizil olma.)',
        },
        {
          word: 'Blue',
          translation: 'Ko‘k',
          pronunciation: '[Blu]',
          example: 'The sky is blue. (Osmon ko‘k.)',
        },
        {
          word: 'Mother / Mom',
          translation: 'Ona / Oyijon',
          pronunciation: '[Mazer / Mam]',
          example: 'My mother is kind. (Mening onam mehribon.)',
        },
        {
          word: 'Father / Dad',
          translation: 'Ota / Dadajon',
          pronunciation: '[Fazer / Ded]',
          example: 'My father is a doctor. (Mening otam shifokor.)',
        },
        {
          word: 'Brother / Sister',
          translation: 'Aka-uka / Opa-singil',
          pronunciation: '[Brazer / Sister]',
          example: 'I have one brother. (Mening bitta ukam bor.)',
        },
      ],
      quiz: [
        {
          id: 'en_3_q1',
          question: "'Red' qaysi rangni bildiradi?",
          options: ['Yashil', 'Qizil', 'Sariq', 'Oq'],
          correctIndex: 1,
          explanation: "'Red' ingliz tilida 'Qizil' rang demakdir.",
        },
        {
          id: 'en_3_q2',
          question: "'Father' so‘zining o‘zbekcha tarjimasi nima?",
          options: ['Aka', 'Ona', 'Ota', 'Do‘st'],
          correctIndex: 2,
          explanation: "'Father' ota ma'nosini bildiradi.",
        },
        {
          id: 'en_3_q3',
          question: "Ingliz tilida '3' soni qanday yoziladi?",
          options: ['Two', 'Three', 'Four', 'Five'],
          correctIndex: 1,
          explanation: "'Three' soni 3 raqamini anglatadi.",
        },
        {
          id: 'en_3_q4',
          question: "'Brother' so‘zi kimni bildiradi?",
          options: ['Aka yoki uka', 'Opa yoki singil', 'Tog‘a', 'Bobo'],
          correctIndex: 0,
          explanation: "'Brother' ingliz tilida aka yoki uka demakdir.",
        },
      ],
      summary: "Ofarin! Sonlar, ranglar va oila a'zolarini o'rganib oldingiz. So'z boyligingiz tobora ortib bormoqda!",
    },
    4: {
      languageId: 'en',
      stageId: 4,
      stageTitle: '4-bosqich: Kundalik iboralar va oddiy gaplar (Everyday Phrases)',
      explanation:
        "Har kuni ehtiyoj tushadigan xushmuomalalik so'zlari (rahmat, iltimos, uzr) va yo'l so'rash iboralari sizni chet elda erkin his qilishingizga yordam beradi.",
      tips: "Ingliz tilida 'Please' va 'Thank you' so'zlarini qanchalik ko'p ishlatsangiz, suhbatdoshingiz shunchalik samimiy munosabatda bo'ladi.",
      vocabulary: [
        {
          word: 'Thank you',
          translation: 'Rahmat',
          pronunciation: '[Senk yu]',
          example: 'Thank you very much! (Katta rahmat!)',
        },
        {
          word: 'Please',
          translation: 'Iltimos',
          pronunciation: '[Pliiz]',
          example: 'Help me, please. (Iltimos, menga yordam bering.)',
        },
        {
          word: 'Excuse me',
          translation: 'Kechirasiz (murojaat qilganda)',
          pronunciation: '[Iks-kyuz mi]',
          example: 'Excuse me, where is the station? (Kechirasiz, bekat qayerda?)',
        },
        {
          word: "You're welcome",
          translation: 'Arzimaydi',
          pronunciation: '[Yor vel-kam]',
          example: "Thank you! — You're welcome! (Rahmat! — Arzimaydi!)",
        },
        {
          word: 'How much is this?',
          translation: 'Bu qancha turadi?',
          pronunciation: '[Xau mach iz dis?]',
          example: 'How much is this coffee? (Bu kofe qancha turadi?)',
        },
        {
          word: 'I understand / I don’t understand',
          translation: 'Tushundim / Tushunmadim',
          pronunciation: '[Ay ander-stend / Ay dont ander-stend]',
          example: 'Sorry, I don’t understand. (Kechirasiz, tushunmadim.)',
        },
      ],
      quiz: [
        {
          id: 'en_4_q1',
          question: "Kimdir sizga yordam berganda qaysi so‘zni aytasiz?",
          options: ['Excuse me', 'Thank you', 'Goodbye', 'How much'],
          correctIndex: 1,
          explanation: "'Thank you' minnatdorchilik bildirishda ishlatiladi.",
        },
        {
          id: 'en_4_q2',
          question: "Do‘konda narxni bilish uchun qaysi savol beriladi?",
          options: ['How are you?', 'Where are you?', 'How much is this?', 'What is your name?'],
          correctIndex: 2,
          explanation: "'How much is this?' bu 'Bu qancha turadi?' degan savol.",
        },
        {
          id: 'en_4_q3',
          question: "'Please' so‘zining maʼnosi nima?",
          options: ['Rahmat', 'Salom', 'Iltimos', 'Kechirasiz'],
          correctIndex: 2,
          explanation: "'Please' iltimos ma'nosini beradi.",
        },
        {
          id: 'en_4_q4',
          question: "Agar gapni tushunmasangiz, qanday javob berasiz?",
          options: ['I understand', 'I don’t understand', 'You are welcome', 'Good morning'],
          correctIndex: 1,
          explanation: "'I don’t understand' iborasi 'Men tushunmadim' degan ma'noni beradi.",
        },
      ],
      summary: "Zo'r natija! Siz kundalik muloqotda eng ko'p ishlatiladigan iboralarni to'liq o'zlashtirdingiz.",
    },
    5: {
      languageId: 'en',
      stageId: 5,
      stageTitle: '5-bosqich: Sodda grammatika (Basic Grammar: To Be & Present Simple)',
      explanation:
        "Ingliz tilida gap tuzish tartibi qat'iy: Ega (Subject) + Kesim (Verb) + Ikkinchi darajali bo'laklar. Eng muhim fe'l — 'to be' (am, is, are), u 'bo'lmoq / hisoblanmoq' degan ma'noni beradi.",
      tips: "I am (men...), You are (siz...), He/She/It is (u...). Bu formulani yodda tutsangiz, yuzlab yangi gaplarni o'zingiz tuza olasiz!",
      vocabulary: [
        {
          word: 'I am a student',
          translation: 'Men talabaman',
          pronunciation: '[Ay em e styudent]',
          example: 'I am a student at university. (Men universitetda talabaman.)',
        },
        {
          word: 'He is happy',
          translation: 'U xursand',
          pronunciation: '[Xi iz heppi]',
          example: 'Today he is very happy. (Bugun u juda xursand.)',
        },
        {
          word: 'We are friends',
          translation: 'Biz do‘stlarmiz',
          pronunciation: '[Ui ar frends]',
          example: 'We are good friends. (Biz yaxshi do‘stlarmiz.)',
        },
        {
          word: 'I like coffee',
          translation: 'Men kofeni yoqtiraman',
          pronunciation: '[Ay layk kofi]',
          example: 'I like black coffee. (Men qora kofeni yoqtiraman.)',
        },
        {
          word: 'They live in Tashkent',
          translation: 'Ular Toshkentda yashaydilar',
          pronunciation: '[Zey liv in Toshkent]',
          example: 'They live in a big house. (Ular katta uyda yashaydilar.)',
        },
      ],
      quiz: [
        {
          id: 'en_5_q1',
          question: "'I' (men) olmoshidan keyin 'to be' ning qaysi shakli ishlatiladi?",
          options: ['is', 'are', 'am', 'be'],
          correctIndex: 2,
          explanation: "Har doim 'I am' shakli ishlatiladi (I am a doctor, I am happy).",
        },
        {
          id: 'en_5_q2',
          question: "'He' (u - o‘g‘il bola) uchun qaysi shakl to‘g‘ri?",
          options: ['He are', 'He is', 'He am', 'He be'],
          correctIndex: 1,
          explanation: "Uchinchi shaxs birlik (he, she, it) uchun 'is' ishlatiladi: 'He is'.",
        },
        {
          id: 'en_5_q3',
          question: "'Biz do‘stlarmiz' gapi qanday tarjima qilinadi?",
          options: ['We am friends', 'We is friends', 'We are friends', 'They are friends'],
          correctIndex: 2,
          explanation: "'We' (biz) ko'plik bo'lgani uchun 'We are friends' bo'ladi.",
        },
        {
          id: 'en_5_q4',
          question: "'I like coffee' jumlasining maʼnosi nima?",
          options: ['Men kofe ichyapman', 'Men kofeni yoqtiraman', 'Menda kofe bor', 'Kofe juda issiq'],
          correctIndex: 1,
          explanation: "'Like' fe'li yoqtirmoq degani, shuning uchun 'Men kofeni yoqtiraman'.",
        },
      ],
      summary: "Tabriklaymiz! Siz ingliz tili asosiy poydevori va grammatikasini muvaffaqiyatli yakunladingiz! Endi AI o'qituvchi bilan chatda bemalol mashq qilishingiz mumkin.",
    },
  },
  ru: {
    1: {
      languageId: 'ru',
      stageId: 1,
      stageTitle: '1-bosqich: Alifbo va tovushlar (Русский алфавит)',
      explanation:
        "Rus alifbosi (kirillitsa) 33 ta harfdan iborat: 10 ta unli, 21 ta undosh va 2 ta tovush bildirmaydigan belgi (ъ, ь). O'zbek tiliga ko'plab harflar tanish bo'lsa-da, 'ы', 'щ', 'ъ' kabi o'ziga xos harflar bor.",
      tips: "'О' harfi urg'u tushganda [o], urg'usiz bo'lganda [a] ga yaqin o'qiladi. Masalan: 'молоко' [malako].",
      vocabulary: [
        { word: 'Дом', translation: 'Uy', pronunciation: '[Dom]', example: 'Это мой дом. (Bu mening uyim.)' },
        { word: 'Кот', translation: 'Mushuk', pronunciation: '[Kot]', example: 'Белый кот. (Oq mushuk.)' },
        { word: 'Вода', translation: 'Suv', pronunciation: '[Vada]', example: 'Чистая вода. (Toza suv.)' },
        { word: 'Хлеб', translation: 'Non', pronunciation: '[Xleb]', example: 'Свежий хлеб. (Yangi non.)' },
        { word: 'Книга', translation: 'Kitob', pronunciation: '[Kniga]', example: 'Интересная книга. (Qiziq kitob.)' },
      ],
      quiz: [
        {
          id: 'ru_1_q1',
          question: "'Дом' so‘zining tarjimasi qaysi?",
          options: ['Suv', 'Uy', 'Non', 'Kitob'],
          correctIndex: 1,
          explanation: "'Дом' o'zbek tilida 'Uy' demakdir.",
        },
        {
          id: 'ru_1_q2',
          question: "'Вода' so‘zi qanday o‘qiladi?",
          options: ['[Voda]', '[Vada]', '[Vida]', '[Vedo]'],
          correctIndex: 1,
          explanation: "Urg'u ikkinchi 'а' ga tushgani sababli birinchi 'о' harfi [a] deb o'qiladi: [Vada].",
        },
        {
          id: 'ru_1_q3',
          question: "'Кот' so‘zi kimni anglatadi?",
          options: ['It', 'Qush', 'Mushuk', 'Baliq'],
          correctIndex: 2,
          explanation: "'Кот' erkak mushuk degani.",
        },
      ],
      summary: "Barakalla! Rus tili tovushlari va ilk so'zlarni a'lo darajada o'zlashtirdingiz.",
    },
    2: {
      languageId: 'ru',
      stageId: 2,
      stageTitle: '2-bosqich: Salomlashish va tanishuv (Приветствие и знакомство)',
      explanation:
        "Rus tilida rasmiy salomlashish 'Здравствуйте', do'stona salomlashish esa 'Привет' deb ataladi. O'zini tanishtirishda 'Меня зовут...' iborasi qo'llaniladi.",
      tips: "'Здравствуйте' so'zida birinchi 'в' harfi o'qilmaydi, [Zdrastvuyte] deb talaffuz qilinadi.",
      vocabulary: [
        { word: 'Здравствуйте', translation: 'Assalomu alaykum', pronunciation: '[Zdrast-vuy-te]', example: 'Здравствуйте, доктор! (Assalomu alaykum, shifokor!)' },
        { word: 'Привет', translation: 'Salom (do‘stona)', pronunciation: '[Privet]', example: 'Привет, друг! (Salom, do‘st!)' },
        { word: 'Меня зовут...', translation: 'Mening ismim...', pronunciation: '[Menya zavut...]', example: 'Меня зовут Сардор. (Mening ismim Sardor.)' },
        { word: 'Как дела?', translation: 'Ishlar qalay?', pronunciation: '[Kak dela?]', example: 'Привет, как дела? (Salom, ishlar qalay?)' },
        { word: 'До свидания', translation: 'Xayr / Ko‘rishguncha', pronunciation: '[Da svidaniya]', example: 'До свидания, спасибо! (Xayr, rahmat!)' },
      ],
      quiz: [
        {
          id: 'ru_2_q1',
          question: "Rasmiy uchrashuvda qaysi salomlashish ishlatiladi?",
          options: ['Привет', 'Здравствуйте', 'Пока', 'Как дела'],
          correctIndex: 1,
          explanation: "'Здравствуйте' hurmat va rasmiy salomlashuv hisoblanadi.",
        },
        {
          id: 'ru_2_q2',
          question: "'Меня зовут...' qanday tarjima qilinadi?",
          options: ['Qayerdansiz?', 'Mening ismim...', 'Necha yoshdasiz?', 'Xush kelibsiz'],
          correctIndex: 1,
          explanation: "'Меня зовут...' ismni aytishda ishlatiladi.",
        },
        {
          id: 'ru_2_q3',
          question: "'Как дела?' savoliga qanday javob berish mumkin?",
          options: ['Хорошо (Yaxshi)', 'Привет', 'До свидания', 'Меня зовут'],
          correctIndex: 0,
          explanation: "'Как дела?' (Ishlar qalay?) savoliga 'Хорошо' (Yaxshi) deb javob beriladi.",
        },
      ],
      summary: "Ofarin! Rus tilida salomlashish va tanishuvni a'lo darajada o'rgandingiz.",
    },
    3: {
      languageId: 'ru',
      stageId: 3,
      stageTitle: '3-bosqich: Sonlar, ranglar, oila (Числа, цвета, семья)',
      explanation:
        "Rus tilida sonlar (один, два, три...), asosiy ranglar (красный, синий...) va oila a'zolari (мама, папа, брат, сестра) kundalik suhbatning asosidir.",
      tips: "Rus tilida otlar 3 xil jinsga bo'linadi: muzhskoy (u), zhenskiy (u ayol), sredniy (u jonsiz).",
      vocabulary: [
        { word: 'Один, Два, Три', translation: 'Bir, Ikki, Uch', pronunciation: '[Adin, Dva, Tri]', example: 'Один билет. (Bitta bilet.)' },
        { word: 'Красный', translation: 'Qizil', pronunciation: '[Krasniy]', example: 'Красный флаг. (Qizil bayroq.)' },
        { word: 'Синий', translation: 'Ko‘k', pronunciation: '[Siniy]', example: 'Синее небо. (Ko‘k osmon.)' },
        { word: 'Мама и Папа', translation: 'Ona va Ota', pronunciation: '[Mama i Papa]', example: 'Мои мама и папа. (Mening onam va otam.)' },
        { word: 'Брат и Сестра', translation: 'Aka/uka va Opa/singil', pronunciation: '[Brat i Sestra]', example: 'У меня есть брат. (Mening akam bor.)' },
      ],
      quiz: [
        {
          id: 'ru_3_q1',
          question: "'Красный' qaysi rang?",
          options: ['Sariq', 'Qizil', 'Yashil', 'Qora'],
          correctIndex: 1,
          explanation: "'Красный' - qizil rang.",
        },
        {
          id: 'ru_3_q2',
          question: "'Брат' so‘zining maʼnosi nima?",
          options: ['Opa', 'Aka yoki uka', 'Ota', 'Ona'],
          correctIndex: 1,
          explanation: "'Брат' aka yoki ukani bildiradi.",
        },
      ],
      summary: "Zo'r! Rus tilidagi sonlar va oila a'zolarini o'rganib oldingiz.",
    },
    4: {
      languageId: 'ru',
      stageId: 4,
      stageTitle: '4-bosqich: Kundalik iboralar (Повседневные фразы)',
      explanation:
        "Rahmat aytish (Спасибо), iltimos qilish (Пожалуйста) va uzr so'rash (Извините) kundalik muloqotning eng muhim bo'g'inidir.",
      tips: "'Пожалуйста' so'zi ham 'Iltimos', ham 'Rahmatga javob' (Arzimaydi) o'rnida ishlatiladi.",
      vocabulary: [
        { word: 'Спасибо', translation: 'Rahmat', pronunciation: '[Spasiba]', example: 'Большое спасибо! (Katta rahmat!)' },
        { word: 'Пожалуйста', translation: 'Iltimos / Arzimaydi', pronunciation: '[Pajalusta]', example: 'Пожалуйста, помогите. (Iltimos, yordam bering.)' },
        { word: 'Извините', translation: 'Kechirasiz', pronunciation: '[Izvinite]', example: 'Извините, где метро? (Kechirasiz, metro qayerda?)' },
        { word: 'Сколько это стоит?', translation: 'Bu qancha turadi?', pronunciation: '[Skolko eto stoit?]', example: 'Скажите, сколько это стоит? (Aytingchi, bu qancha turadi?)' },
      ],
      quiz: [
        {
          id: 'ru_4_q1',
          question: "'Спасибо' so‘ziga qanday javob qaytariladi?",
          options: ['Привет', 'Пожалуйста', 'Извините', 'До свидания'],
          correctIndex: 1,
          explanation: "'Спасибо' deb aytilganda 'Пожалуйста' (arzimaydi) deb javob beriladi.",
        },
      ],
      summary: "Ajoyib! Endi do'konda va ko'chada bemalol muomala qila olasiz.",
    },
    5: {
      languageId: 'ru',
      stageId: 5,
      stageTitle: '5-bosqich: Sodda grammatika (Простая грамматика)',
      explanation:
        "Rus tilida hozirgi zamonda 'to be' (bo'lmoq) fe'li odatda tushirib qoldiriladi: 'Я студент' (Men talabaman). Gaplar bevosita ega va otdan tuziladi.",
      tips: "Masalan: 'Я узбек' (Men o'zbekman), 'Это книга' (Bu kitob). Ko'rganingizdek, oraliq fe'l kerak emas!",
      vocabulary: [
        { word: 'Я студент', translation: 'Men talabaman', pronunciation: '[Ya student]', example: 'Я студент университета. (Men universitet talabasiman.)' },
        { word: 'Это мой друг', translation: 'Bu mening do‘stim', pronunciation: '[Eto moy drug]', example: 'Познакомьтесь, это мой друг. (Tanishib oling, bu mening do‘stim.)' },
        { word: 'Я говорю по-русски', translation: 'Men ruscha gapiraman', pronunciation: '[Ya gavaryu pa-russki]', example: 'Я немного говорю по-русски. (Men ozgina ruscha gapiraman.)' },
      ],
      quiz: [
        {
          id: 'ru_5_q1',
          question: "'Men talabaman' rus tilida qanday bo‘ladi?",
          options: ['Я есть студент', 'Я студент', 'Меня студент', 'Мой студент'],
          correctIndex: 1,
          explanation: "Rus tilida oddiygina 'Я студент' deyiladi.",
        },
      ],
      summary: "Ofarin! Rus tilining 5 ta bosqichini muvaffaqiyatli yakunladingiz!",
    },
  },
  tr: {
    1: {
      languageId: 'tr',
      stageId: 1,
      stageTitle: '1-bosqich: Alifbo va tovushlar (Türk Alfabesi)',
      explanation:
        "Turk alifbosi lotin yozuviga asoslangan 29 ta harfdan iborat. O'zbek tiliga nihoyatda o'xshash bo'lib, o'qilishi deyarli 100% yozilishiga mos keladi. Faqat 'ç' (ch), 'ş' (sh), 'ğ' (yumshoq g) harflariga e'tibor qaratish kifoya.",
      tips: "'Ğ' (yumşak g) harfi o'zi hech qachon so'z boshida kelmaydi, u o'zidan oldingi unlini cho'zib o'qish uchun xizmat qiladi. Masalan: 'dağ' [daa] (tog').",
      vocabulary: [
        { word: 'Ev', translation: 'Uy', pronunciation: '[Ev]', example: 'Güzel bir ev. (Chiroyli uy.)' },
        { word: 'Su', translation: 'Suv', pronunciation: '[Su]', example: 'Soğuk su. (Sovuq suv.)' },
        { word: 'Kitap', translation: 'Kitob', pronunciation: '[Kitap]', example: 'Bu bir kitap. (Bu kitob.)' },
        { word: 'Güneş', translation: 'Quyosh', pronunciation: '[Gunesh]', example: 'Güneş doğuyor. (Quyosh chiqmoqda.)' },
        { word: 'Arkadaş', translation: 'Do‘st / O‘rtoq', pronunciation: '[Arkadosh]', example: 'İyi bir arkadaş. (Yaxshi do‘st.)' },
      ],
      quiz: [
        {
          id: 'tr_1_q1',
          question: "'Ev' so‘zining maʼnosi nima?",
          options: ['Suv', 'Uy', 'Kitob', 'Non'],
          correctIndex: 1,
          explanation: "'Ev' o'zbek tilidagi 'Uy' demakdir.",
        },
        {
          id: 'tr_1_q2',
          question: "'Güneş' so‘zidagi 'ş' harfi qanday o‘qiladi?",
          options: ['[s]', '[sh]', '[ch]', '[j]'],
          correctIndex: 1,
          explanation: "Turk tilidagi 'ş' harfi o'zbek tilidagi 'sh' tovushini beradi.",
        },
      ],
      summary: "Ajoyib! Turk tili o'zbek tiliga judayam yaqin bo'lgani uchun uni tez va oson o'zlashtirasiz!",
    },
    2: {
      languageId: 'tr',
      stageId: 2,
      stageTitle: '2-bosqich: Salomlashish va tanishuv (Selamlaşma ve Tanışma)',
      explanation:
        "Turk xalqi juda mehmondo'st. Salomlashganda 'Merhaba', 'Günaydın' (Xayrli tong), 'Nasılsınız?' (Qalaysiz?) iboralari doim ishlatiladi.",
      tips: "'Benim adım...' o'zbek tilidagi 'Mening otim/ismim...' bilan bir xil tuzilgan!",
      vocabulary: [
        { word: 'Merhaba', translation: 'Salom', pronunciation: '[Marhabo / Merhaba]', example: 'Merhaba, nasılsın? (Salom, qalaysan?)' },
        { word: 'Günaydın', translation: 'Xayrli tong', pronunciation: '[Gunaydın]', example: 'Günaydın arkadaşlar! (Xayrli tong do‘stlar!)' },
        { word: 'Benim adım...', translation: 'Mening ismim...', pronunciation: '[Benim adım...]', example: 'Benim adım Farhod. (Mening ismim Farhod.)' },
        { word: 'Nasılsınız?', translation: 'Qalaysiz? (hurmat bilan)', pronunciation: '[Nasılsınız?]', example: 'İyiyim, teşekkürler! (Yaxshiman, rahmat!)' },
        { word: 'Görüşürüz', translation: 'Ko‘rishguncha', pronunciation: '[Gorushyuruz]', example: 'Yarın görüşürüz! (Ertaga ko‘rishguncha!)' },
      ],
      quiz: [
        {
          id: 'tr_2_q1',
          question: "Ertalab turk tilida qanday salomlashiladi?",
          options: ['İyi geceler', 'Günaydın', 'Görüşürüz', 'Merhaba'],
          correctIndex: 1,
          explanation: "'Günaydın' xayrli tong degani.",
        },
      ],
      summary: "Ofarin! Tanishuv iboralari deyarli o'zbek tiliga o'xshash va yodda qolarli!",
    },
    3: {
      languageId: 'tr',
      stageId: 3,
      stageTitle: '3-bosqich: Sonlar, ranglar, oila (Sayılar, Renkler, Aile)',
      explanation:
        "Bir, iki, üç, dört, beş... Sonlar o'zbek tili bilan deyarli egizak! Ranglar: Kırmızı (qizil), Mavi (ko'k), Beyaz (oq). Oila: Anne (ona), Baba (ota), Kardeş (uka/singil).",
      tips: "Oila a'zolarini o'rganganda: 'anne' - ona, 'baba' - ota, 'kardeş' - qardosh/uka.",
      vocabulary: [
        { word: 'Bir, İki, Üç', translation: 'Bir, Ikki, Uch', pronunciation: '[Bir, Iki, Uch]', example: 'Üç elma. (Uchta olma.)' },
        { word: 'Kırmızı', translation: 'Qizil', pronunciation: '[Kırmızı]', example: 'Kırmızı araba. (Qizil mashina.)' },
        { word: 'Anne ve Baba', translation: 'Ona va Ota', pronunciation: '[Anne ve Baba]', example: 'Canım annem. (Jonim onam.)' },
      ],
      quiz: [
        {
          id: 'tr_3_q1',
          question: "'Kırmızı' qaysi rang?",
          options: ['Yashil', 'Qizil', 'Oq', 'Qora'],
          correctIndex: 1,
          explanation: "'Kırmızı' - qizil rang.",
        },
      ],
      summary: "Zo'r! Siz turk tilidagi baza so'zlarni egallamoqdasiz.",
    },
    4: {
      languageId: 'tr',
      stageId: 4,
      stageTitle: '4-bosqich: Kundalik iboralar (Günlük İfadeler)',
      explanation:
        "'Teşekkür ederim' (Tashakkur bildiraman/Rahmat), 'Lütfen' (Iltimos), 'Özür dilerim' (Uzr so'rayman) va 'Ne kadar?' (Qancha?).",
      tips: "Turkiyada choy ichayotganda doim 'Teşekkürler' yoki 'Elinize sağlık' (Qo'lingiz dard ko'rmasin) deb aytiladi.",
      vocabulary: [
        { word: 'Teşekkür ederim', translation: 'Rahmat', pronunciation: '[Teshekkur ederim]', example: 'Çok teşekkür ederim! (Katta rahmat!)' },
        { word: 'Lütfen', translation: 'Iltimos', pronunciation: '[Lutfen]', example: 'Lütfen bana yardım edin. (Iltimos, menga yordam bering.)' },
        { word: 'Bu ne kadar?', translation: 'Bu qancha turadi?', pronunciation: '[Bu ne kadar?]', example: 'Afedersiniz, bu ne kadar? (Kechirasiz, bu qancha?)' },
      ],
      quiz: [
        {
          id: 'tr_4_q1',
          question: "'Rahmat' turk tilida qanday aytiladi?",
          options: ['Lütfen', 'Merhaba', 'Teşekkür ederim', 'Özür dilerim'],
          correctIndex: 2,
          explanation: "'Teşekkür ederim' - tashakkur / rahmat.",
        },
      ],
      summary: "A'lo darajada! Endi Turkiyada bemalol do'kon va sayohatlarda muloqot qila olasiz.",
    },
    5: {
      languageId: 'tr',
      stageId: 5,
      stageTitle: '5-bosqich: Sodda grammatika (Basit Dilbilgisi)',
      explanation:
        "Turk tili ham o'zbek tili kabi agglyutinativ (qo'shimcha qo'shiluvchi) til. So'z oxiriga qo'shimcha qo'shish orqali yangi ma'nolar yasaladi. Masalan: Ev (uy) -> Evim (uyim) -> Evimde (uyimda).",
      tips: "Gap tuzilishi o'zbek tili bilan 100% bir xil: Ega boshida, Fe'l oxirida! 'Ben seni seviyorum' (Men seni yaxshi ko'raman).",
      vocabulary: [
        { word: 'Ben öğrenciyim', translation: 'Men talabaman / o‘quvchiman', pronunciation: '[Ben oyrenjiyim]', example: 'Ben Türkçe öğreniyorum. (Men turkchani o‘rganyapman.)' },
        { word: 'Biz kardeşiz', translation: 'Biz qardoshmiz / birodarmiz', pronunciation: '[Biz kardeshiz]', example: 'Biz kardeş ülkeleriz. (Biz qardosh davlatlarmiz.)' },
      ],
      quiz: [
        {
          id: 'tr_5_q1',
          question: "'Evimde' so‘zining maʼnosi nima?",
          options: ['Uyga', 'Uyimda', 'Uydan', 'Uylar'],
          correctIndex: 1,
          explanation: "Ev (uy) + im (mening) + de (da) = Uyimda.",
        },
      ],
      summary: "Tabriklaymiz! Turk tili kursini to'liq yakunladingiz!",
    },
  },
  ko: {
    1: {
      languageId: 'ko',
      stageId: 1,
      stageTitle: '1-bosqich: Hangul alifbosi va tovushlar (한글)',
      explanation:
        "Koreys alifbosi 'Hangul' 1443-yilda Buyuk qirol Sejong tomonidan kashf etilgan bo'lib, dunyodagi eng ilmiy va mantiqiy alifbolardan biridir. Harflar kvadrat bloklar ichida (unli va undoshlar birga) yoziladi.",
      tips: "Koreys tilida har bir bo'g'in alohida blok shaklida bo'ladi: masalan, '한' (Han) = ㅎ (h) + ㅏ (a) + ㄴ (n).",
      vocabulary: [
        { word: '사람 (Saram)', translation: 'Inson / Odam', pronunciation: '[Sa-ram]', example: '좋은 사람 (Yaxshi inson)' },
        { word: '물 (Mul)', translation: 'Suv', pronunciation: '[Mul]', example: '물 주세요 (Suv bering)' },
        { word: '밥 (Bap)', translation: 'Guruch / Ovqat', pronunciation: '[Bap]', example: '밥 먹었어요? (Ovqatlandingizmi?)' },
        { word: '집 (Jip)', translation: 'Uy', pronunciation: '[Jip]', example: '우리 집 (Bizning uy)' },
        { word: '책 (Chaek)', translation: 'Kitob', pronunciation: '[Chek]', example: '재미있는 책 (Qiziqarli kitob)' },
      ],
      quiz: [
        {
          id: 'ko_1_q1',
          question: "'물' (Mul) so‘zining maʼnosi nima?",
          options: ['Non', 'Suv', 'Uy', 'Inson'],
          correctIndex: 1,
          explanation: "'물' [Mul] koreys tilida 'Suv' degan ma'noni bildiradi.",
        },
        {
          id: 'ko_1_q2',
          question: "'사람' (Saram) so‘zi qanday tarjima qilinadi?",
          options: ['Inson', 'Kitob', 'Uy', 'Shahar'],
          correctIndex: 0,
          explanation: "'사람' inson / odam deganidir.",
        },
      ],
      summary: "Barakalla! Siz sirli va chiroyli Hangul alifbosini o'rganishni boshladingiz!",
    },
    2: {
      languageId: 'ko',
      stageId: 2,
      stageTitle: '2-bosqich: Salomlashish va tanishuv (인사)',
      explanation:
        "Koreys madaniyatida hurmat eng muhim o'rinda turadi. '안녕하세요' (Annyeonghaseyo) — eng mashhur hurmatli salomlashuv iborasidir.",
      tips: "Salomlashganda biroz egilib ta'zim qilish samimiy hurmat belgisi hisoblanadi.",
      vocabulary: [
        { word: '안녕하세요 (Annyeonghaseyo)', translation: 'Assalomu alaykum / Salom', pronunciation: '[An-nyong-xa-se-yo]', example: '안녕하세요, 선생님! (Salom, ustoz!)' },
        { word: '감사합니다 (Gamsahamnida)', translation: 'Rahmat', pronunciation: '[Kam-sa-xam-ni-da]', example: '정말 감사합니다! (Katta rahmat!)' },
        { word: '제 이름은... 입니다', translation: 'Mening ismim... dir', pronunciation: '[Je ireum-eun... imnida]', example: '제 이름은 알리입니다. (Mening ismim Ali.)' },
        { word: '안녕히 계세요 (Annyeonghi gyeseyo)', translation: 'Xayr (qoluvchiga)', pronunciation: '[An-nyong-xi gye-se-yo]', example: 'Xonadan chiqib ketayotganda aytiladi.' },
      ],
      quiz: [
        {
          id: 'ko_2_q1',
          question: "Koreys tilida 'Rahmat' qanday aytiladi?",
          options: ['안녕하세요', '감사합니다', '안녕히 가세요', '죄송합니다'],
          correctIndex: 1,
          explanation: "'감사합니다' (Gamsahamnida) - Rahmat.",
        },
      ],
      summary: "Ajoyib! Koreyscha salomlashuvlar juda ohangdor va yoqimli!",
    },
    3: {
      languageId: 'ko',
      stageId: 3,
      stageTitle: '3-bosqich: Sonlar va kundalik so‘zlar',
      explanation:
        "Koreys tilida ikki xil hisoblash tizimi bor: Xitoy-koreys (Il, I, Sam, Sa...) va sof koreys (Hana, Dul, Set...).",
      tips: "Telefon raqamlari, narxlar va sanalar uchun Xitoy-koreys (일, 이, 삼, 사...) sonlari ishlatiladi.",
      vocabulary: [
        { word: '일, 이, 삼, 사 (Il, I, Sam, Sa)', translation: '1, 2, 3, 4', pronunciation: '[Il, I, Sam, Sa]', example: 'Sanash uchun.' },
        { word: '어머니 (Eomeoni)', translation: 'Ona', pronunciation: '[O-mo-ni]', example: 'Mening onam.' },
        { word: '아버지 (Abeoji)', translation: 'Ota', pronunciation: '[A-bo-ji]', example: 'Mening otam.' },
      ],
      quiz: [
        {
          id: 'ko_3_q1',
          question: "'삼' (Sam) qaysi raqamni bildiradi?",
          options: ['1', '2', '3', '4'],
          correctIndex: 2,
          explanation: "Il (1), I (2), Sam (3).",
        },
      ],
      summary: "Ofarin! Koreyscha sonlar bilan tanishib oldingiz.",
    },
    4: {
      languageId: 'ko',
      stageId: 4,
      stageTitle: '4-bosqich: Kundalik iboralar va savollar',
      explanation:
        "Do'konda yoki restoranda '이거 얼마예요?' (Igeo eolmayeyo? — Bu qancha turadi?) va '주세요' (Juseyo — bering) iboralari nihoyatda asqotadi.",
      tips: "'Iltimos bering' demoqchi bo'lsangiz, narsa nomidan keyin 'Juseyo' qo'shing: 'Mul juseyo' (Suv bering).",
      vocabulary: [
        { word: '이거 얼마예요? (Igeo eolmayeyo?)', translation: 'Bu qancha turadi?', pronunciation: '[I-go ol-ma-ye-yo?]', example: 'Do‘konda narx so‘rash.' },
        { word: '주세요 (Juseyo)', translation: 'Iltimos, bering', pronunciation: '[Ju-se-yo]', example: '이거 주세요. (Buni bering.)' },
        { word: '죄송합니다 (Joesonghamnida)', translation: 'Kechirasiz / Uzr', pronunciation: '[Jve-song-xam-ni-da]', example: 'Uzr so‘rash.' },
      ],
      quiz: [
        {
          id: 'ko_4_q1',
          question: "Koreyada kofe buyurtma qilish uchun nima deysiz?",
          options: ['커피 주세요 (Kofi bering)', '감사합니다', '안녕하세요', '어디예요'],
          correctIndex: 0,
          explanation: "'커피 주세요' (Keopi juseyo) - Kofe bering.",
        },
      ],
      summary: "Juda yaxshi! Endi Janubiy Koreyada do'konlarda bemalol xarid qila olasiz.",
    },
    5: {
      languageId: 'ko',
      stageId: 5,
      stageTitle: '5-bosqich: Sodda grammatika (Gap tuzish)',
      explanation:
        "Koreys tilining gap tuzilishi o'zbek tiliga judayam o'xshash: Ega + To'ldiruvchi + Fe'l (SOV)! 'Men kitob o'qiyman' tartibida tuziladi.",
      tips: "Fe'llar har doim gapning eng oxirida keladi, bu o'zbek tili bilan to'liq mos keladi!",
      vocabulary: [
        { word: '저는 학생입니다', translation: 'Men talabaman', pronunciation: '[Jo-neun xak-seng-im-ni-da]', example: 'O‘zini tanishtirish.' },
        { word: '한국어를 배워요', translation: 'Koreys tilini o‘rganyapman', pronunciation: '[Xan-guk-o-reul be-vo-yo]', example: 'Hozirgi zamon harakati.' },
      ],
      quiz: [
        {
          id: 'ko_5_q1',
          question: "Koreys tilida feʼl (harakat) gapning qayerida keladi?",
          options: ['Eng boshida', 'O‘rtasida', 'Eng oxirida', 'Farqi yo‘q'],
          correctIndex: 2,
          explanation: "Xuddi o'zbek tilidagi kabi fe'l gapning eng oxirida keladi.",
        },
      ],
      summary: "Qoyilmaqom! Koreys tili bo'yicha 5 ta darsni muvaffaqiyatli yakunladingiz!",
    },
  },
  ja: {
    1: {
      languageId: 'ja',
      stageId: 1,
      stageTitle: '1-bosqich: Hiragana alifbosi va tovushlar (ひらがな)',
      explanation:
        "Yapon yozuvi uch xil tizimdan iborat: Hiragana (sof yaponcha so'zlar va qo'shimchalar), Katakana (chet tilidan kirgan so'zlar) va Kanji (xitoycha ierogliflar). Boshlovchilar Hiragana alifbosidan (46 ta bo'g'in) boshlaydilar.",
      tips: "Yapon tilida deyarli har bir tovush unli bilan tugaydi: a, i, u, e, o. Faqat 'n' (ん) tovushi bundan mustasno.",
      vocabulary: [
        { word: 'ねこ (Neko)', translation: 'Mushuk', pronunciation: '[Ne-ko]', example: 'かわいいねこ (Yoqimli mushuk)' },
        { word: 'いぬ (Inu)', translation: 'It', pronunciation: '[I-nu]', example: 'しろいいぬ (Oq it)' },
        { word: 'みず (Mizu)', translation: 'Suv', pronunciation: '[Mi-zu]', example: 'みずを のみます (Suv ichaman)' },
        { word: 'ほん (Hon)', translation: 'Kitob', pronunciation: '[Xon]', example: 'にほんごのほん (Yapon tili kitobi)' },
        { word: 'やま (Yama)', translation: 'Tog‘', pronunciation: '[Ya-ma]', example: 'ふじさん (Fuji tog‘i)' },
      ],
      quiz: [
        {
          id: 'ja_1_q1',
          question: "'ねこ' (Neko) so‘zining maʼnosi nima?",
          options: ['It', 'Mushuk', 'Suv', 'Kitob'],
          correctIndex: 1,
          explanation: "'Neko' yapon tilida 'Mushuk' demakdir.",
        },
        {
          id: 'ja_1_q2',
          question: "'みず' (Mizu) qanday tarjima qilinadi?",
          options: ['Choy', 'Non', 'Suv', 'Daryo'],
          correctIndex: 2,
          explanation: "'Mizu' - bu toza ichimlik suvi.",
        },
      ],
      summary: "Ajoyib! Yapon tili Hiragana asoslarini o'rganishni muvaffaqiyatli boshladingiz!",
    },
    2: {
      languageId: 'ja',
      stageId: 2,
      stageTitle: '2-bosqich: Salomlashish va xushmuomalalik (あいさつ)',
      explanation:
        "Yapon tilida 'Konnichiwa' kunduzgi salomlashuv, 'Arigatou gozaimasu' esa minnatdorchilik bildirishning eng hurmatli shaklidir.",
      tips: "Salomlashganda va rahmat aytganda engil ta'zim (ojigi) qilish hurmat va odob belgisidir.",
      vocabulary: [
        { word: 'こんにちは (Konnichiwa)', translation: 'Salom (kunduzgi)', pronunciation: '[Kon-ni-chi-va]', example: 'こんにちは、みなさん！ (Salom, barchaga!)' },
        { word: 'ありがとう ございます (Arigatou gozaimasu)', translation: 'Katta rahmat', pronunciation: '[A-ri-ga-to go-zay-mas]', example: 'どうもありがとう (Katta rahmat)' },
        { word: 'わたし の なまえ は... です', translation: 'Mening ismim... dir', pronunciation: '[Va-ta-shi no na-ma-e va... des]', example: 'Mening ismim Anvar.' },
        { word: 'さようなら (Sayounara)', translation: 'Xayr', pronunciation: '[Sa-yo-na-ra]', example: 'Uzoq vaqtga xayrlashganda.' },
      ],
      quiz: [
        {
          id: 'ja_2_q1',
          question: "Yapon tilida 'Rahmat' qanday aytiladi?",
          options: ['Konnichiwa', 'Sayounara', 'Arigatou gozaimasu', 'Oyasumi'],
          correctIndex: 2,
          explanation: "'Arigatou gozaimasu' - Katta rahmat.",
        },
      ],
      summary: "Ofarin! Yapon madaniyatidagi go'zal salomlashuvlarni o'rganib oldingiz.",
    },
    3: {
      languageId: 'ja',
      stageId: 3,
      stageTitle: '3-bosqich: Sonlar va kundalik tushunchalar',
      explanation:
        "Ichi (1), Ni (2), San (3), Shi/Yon (4), Go (5)... Yaponcha hisoblash juda qiziqarli va aniq tizimga ega.",
      tips: "1 dan 5 gacha sanash: Ichi, Ni, San, Yon, Go!",
      vocabulary: [
        { word: 'いち, に, さん (Ichi, Ni, San)', translation: '1, 2, 3', pronunciation: '[I-chi, Ni, San]', example: 'Sanash.' },
        { word: 'あか (Aka)', translation: 'Qizil', pronunciation: '[A-ka]', example: 'Aka (qizil rang).' },
        { word: 'あお (Ao)', translation: 'Ko‘k', pronunciation: '[A-o]', example: 'Ao (ko‘k rang).' },
      ],
      quiz: [
        {
          id: 'ja_3_q1',
          question: "'San' soni qaysi raqam?",
          options: ['1', '2', '3', '4'],
          correctIndex: 2,
          explanation: "Ichi (1), Ni (2), San (3).",
        },
      ],
      summary: "Zo'r! Yaponcha hisoblashni o'zlashtirdingiz.",
    },
    4: {
      languageId: 'ja',
      stageId: 4,
      stageTitle: '4-bosqich: Kundalik iboralar',
      explanation:
        "'Kore wa ikura desu ka?' (Bu qancha turadi?) va 'Sumimasen' (Kechirasiz / Iltimos qarasangiz) sayohatda eng zarur gaplar.",
      tips: "'Sumimasen' — ham 'Kechirasiz', ham ofitsiantni chaqirishda, ham minnatdorchilikda ishlatiladigan universal so'z!",
      vocabulary: [
        { word: 'すみません (Sumimasen)', translation: 'Kechirasiz / Iltimos', pronunciation: '[Su-mi-ma-sen]', example: 'すみません、これください (Kechirasiz, buni bering)' },
        { word: 'これは いくら ですか (Kore wa ikura desu ka?)', translation: 'Bu qancha turadi?', pronunciation: '[Ko-re va i-ku-ra des ka?]', example: 'Do‘konda narx so‘rash.' },
      ],
      quiz: [
        {
          id: 'ja_4_q1',
          question: "Yaponiyada ofitsiantni chaqirish yoki uzr so‘rashda nima deyiladi?",
          options: ['Arigatou', 'Sumimasen', 'Sayounara', 'Konnichiwa'],
          correctIndex: 1,
          explanation: "'Sumimasen' - universal kechirim va murojaat so'zi.",
        },
      ],
      summary: "Juda yaxshi! Endi Tokioda bemalol do'konda muomala qila olasiz.",
    },
    5: {
      languageId: 'ja',
      stageId: 5,
      stageTitle: '5-bosqich: Sodda grammatika (Gap tuzilishi)',
      explanation:
        "Yapon tilining gap tuzilishi o'zbek tiliga deyarli egizak! Ega + To'ldiruvchi + Fe'l (SOV). Misol: 'Watashi wa gakusei desu' (Men talabaman).",
      tips: "'Desu' gap oxirida '...dir / hisoblanadi' ma'nosini beradi.",
      vocabulary: [
        { word: 'わたし は がくせい です', translation: 'Men talabaman', pronunciation: '[Va-ta-shi va gak-sey des]', example: 'O‘zini tanishtirish.' },
      ],
      quiz: [
        {
          id: 'ja_5_q1',
          question: "Yapon tilida 'Men talabaman' qanday aytiladi?",
          options: ['Gakusei desu watashi', 'Watashi wa gakusei desu', 'Arigatou gakusei', 'Neko desu'],
          correctIndex: 1,
          explanation: "Watashi wa gakusei desu (Men talabaman).",
        },
      ],
      summary: "Tabriklaymiz! Yapon tili bo'yicha 5 ta darsni muvaffaqiyatli yakunladingiz!",
    },
  },
  ar: {
    1: {
      languageId: 'ar',
      stageId: 1,
      stageTitle: '1-bosqich: Arab alifbosi va tovushlar (الحروف العربية)',
      explanation:
        "Arab alifbosi o'ngdan chapga qarab yoziladigan 28 ta harfdan iborat. Harflar so'z boshida, o'rtasida va oxirida turlicha ulanib yoziladi. O'zbek tilida yuzlab so'zlar arabcha ildizga ega bo'lgani sababli ko'plab so'zlar sizga tanish tuyuladi.",
      tips: "Alif (ا), Ba (ب), Ta (ت), Sa (ث)... Harflarning o'ngdan chapga yozilishiga odatlaning.",
      vocabulary: [
        { word: 'كتاب (Kitāb)', translation: 'Kitob', pronunciation: '[Ki-tob]', example: 'كتاب مفيد (Foydali kitob)' },
        { word: 'ماء (Mā’)', translation: 'Suv', pronunciation: '[Mo-un / Mo]', example: 'ماء بارد (Sovuq suv)' },
        { word: 'بيت (Bayt)', translation: 'Uy', pronunciation: '[Bayt]', example: 'بيت كبير (Katta uy)' },
        { word: 'قلم (Qalam)', translation: 'Qalam / Ruchka', pronunciation: '[Qa-lam]', example: 'قلم رصاص (Qalam)' },
      ],
      quiz: [
        {
          id: 'ar_1_q1',
          question: "'كتاب' (Kitāb) so‘zining maʼnosi nima?",
          options: ['Qalam', 'Kitob', 'Uy', 'Suv'],
          correctIndex: 1,
          explanation: "'Kitob' so'zi o'zbek tiliga arab tilidan kirib kelgan.",
        },
      ],
      summary: "Barakalla! Go'zal arab alifbosi olamiga muvaffaqiyatli qadam qo'ydingiz.",
    },
    2: {
      languageId: 'ar',
      stageId: 2,
      stageTitle: '2-bosqich: Salomlashish va tanishuv (التحيات)',
      explanation:
        "'Assalomu alaykum' va 'Marhaban' — eng mashhur arabcha salomlashuvlar.",
      tips: "'Assalomu alaykum' ga 'Va alaykum assalom' deb javob beriladi.",
      vocabulary: [
        { word: 'السلام عليكم', translation: 'Assalomu alaykum', pronunciation: '[As-sa-la-mu a-lay-kum]', example: 'Muloqot boshlanishi.' },
        { word: 'مرحبا (Marhaban)', translation: 'Salom / Xush kelibsiz', pronunciation: '[Mar-xa-ban]', example: 'Do‘stona salomlashuv.' },
        { word: 'شكراً (Shukran)', translation: 'Rahmat / Tashakkur', pronunciation: '[Shuk-ran]', example: 'Katta rahmat.' },
      ],
      quiz: [
        {
          id: 'ar_2_q1',
          question: "Arab tilida 'Rahmat' nima deyiladi?",
          options: ['Marhaban', 'Shukran', 'Afwan', 'Bayt'],
          correctIndex: 1,
          explanation: "'Shukran' (شكراً) - Rahmat / Tashakkur.",
        },
      ],
      summary: "Ajoyib! Salomlashuv va minnatdorchilik so'zlarini o'rgandingiz.",
    },
    3: {
      languageId: 'ar',
      stageId: 3,
      stageTitle: '3-bosqich: Sonlar va oila',
      explanation: "Wahid (1), Ithnan (2), Thalatha (3)... Um (ona), Ab (ota).",
      tips: "Arab raqamlari biz bilgan sonlar tizimining ajdodidir.",
      vocabulary: [
        { word: 'واحد، اثنان، ثلاثة', translation: '1, 2, 3', pronunciation: '[Va-hid, Is-nan, Sa-la-sa]', example: 'Sanash.' },
        { word: 'أمي وأبي', translation: 'Onam va Otam', pronunciation: '[Um-mi va A-bi]', example: 'Oila.' },
      ],
      quiz: [
        {
          id: 'ar_3_q1',
          question: "'Wahid' (واحد) qaysi son?",
          options: ['1', '2', '3', '4'],
          correctIndex: 0,
          explanation: "Wahid - Bir (1).",
        },
      ],
      summary: "Zo'r! Arabcha sonlar va oila tushunchalarini o'rganib oldingiz.",
    },
    4: {
      languageId: 'ar',
      stageId: 4,
      stageTitle: '4-bosqich: Kundalik iboralar',
      explanation: "'Min fadlik' (Iltimos) va 'Afwan' (Arzimaydi / Kechirasiz).",
      tips: "Rahmatga javoban 'Afwan' deb aytiladi.",
      vocabulary: [
        { word: 'من فضلك (Min fadlik)', translation: 'Iltimos', pronunciation: '[Min fad-lik]', example: 'Yordam so‘rash.' },
        { word: 'عفواً (Afwan)', translation: 'Arzimaydi / Kechirasiz', pronunciation: '[Af-van]', example: 'Rahmatga javob.' },
      ],
      quiz: [
        {
          id: 'ar_4_q1',
          question: "'Shukran'ga qanday javob qaytariladi?",
          options: ['Marhaban', 'Afwan', 'Kitab', 'Maa'],
          correctIndex: 1,
          explanation: "Rahmatga 'Afwan' (Arzimaydi) deb javob beriladi.",
        },
      ],
      summary: "Ofarin! Arab tilidagi xushmuomalalik iboralari yodingizda saqlandi.",
    },
    5: {
      languageId: 'ar',
      stageId: 5,
      stageTitle: '5-bosqich: Sodda grammatika',
      explanation: "Arab tilida 'Ana tolib' (Men talabaman). Otli gaplarda bog'lovchi fe'l talab qilinmaydi.",
      tips: "'Ana' - men degani: 'Ana tolib' (Men talabaman).",
      vocabulary: [
        { word: 'أنا طالب (Ana talib)', translation: 'Men talabaman', pronunciation: '[A-na to-lib]', example: 'O‘zini aytish.' },
      ],
      quiz: [
        {
          id: 'ar_5_q1',
          question: "'Ana' olmoshi nimani anglatadi?",
          options: ['Sen', 'U', 'Men', 'Biz'],
          correctIndex: 2,
          explanation: "'Ana' arab tilida 'Men' degan ma'noni bildiradi.",
        },
      ],
      summary: "Tabriklaymiz! Arab tili boshlang'ich kursini muvaffaqiyatli yakunladingiz!",
    },
  },
  de: {
    1: {
      languageId: 'de',
      stageId: 1,
      stageTitle: '1-bosqich: Alifbo va tovushlar (Deutsches Alphabet)',
      explanation:
        "Nemis alifbosi 26 ta lotin harfi va 4 ta maxsus harfdan iborat: ä, ö, ü va ß (Eszett / s-tovushi). Nemis tilida barcha OT (noun) so'zlar bosh harf bilan yoziladi! Masalan: das Buch (kitob), der Tisch (stol).",
      tips: "'Ei' birikmasi [ay] deb o'qiladi, 'ie' birikmasi esa uzun [ii] deb talaffuz qilinadi. Barcha otlar katta harfda boshlanishini unutmang!",
      vocabulary: [
        { word: 'Haus', translation: 'Uy', pronunciation: '[Xaus]', example: 'Ein schönes Haus. (Chiroyli uy.)' },
        { word: 'Wasser', translation: 'Suv', pronunciation: '[Vasser]', example: 'Kaltes Wasser. (Sovuq suv.)' },
        { word: 'Buch', translation: 'Kitob', pronunciation: '[Bux]', example: 'Das Buch ist neu. (Kitob yangi.)' },
        { word: 'Freund', translation: 'Do‘st', pronunciation: '[Froynd]', example: 'Mein bester Freund. (Mening eng yaqin do‘stim.)' },
      ],
      quiz: [
        {
          id: 'de_1_q1',
          question: "Nemis tilida barcha OT (narsalar) qanday harf bilan yoziladi?",
          options: ['Kichik harf bilan', 'Bosh (katta) harf bilan', 'Farqi yo‘q', 'Faqat oxiri katta'],
          correctIndex: 1,
          explanation: "Nemis tilida har qanday ot (Haus, Buch, Wasser) doim bosh harf bilan yoziladi.",
        },
      ],
      summary: "Barakalla! Nemis tili tovushlari va o'ziga xos qoidalarini bilib oldingiz.",
    },
    2: {
      languageId: 'de',
      stageId: 2,
      stageTitle: '2-bosqich: Salomlashish va tanishuv (Begrüßung)',
      explanation: "'Hallo' (Salom), 'Guten Tag' (Xayrli kun), 'Danke' (Rahmat), 'Auf Wiedersehen' (Ko'rishguncha).",
      tips: "Germaniyada qo'l berib ko'rishish va ko'zlarga qarab tabassum qilish qadrlanadi.",
      vocabulary: [
        { word: 'Hallo', translation: 'Salom', pronunciation: '[Xallo]', example: 'Hallo, wie geht es dir? (Salom, qalaysan?)' },
        { word: 'Guten Tag', translation: 'Xayrli kun', pronunciation: '[Guten tag]', example: 'Guten Tag, Herr Müller! (Xayrli kun, janob Myuller!)' },
        { word: 'Danke schön', translation: 'Katta rahmat', pronunciation: '[Danke shon]', example: 'Vielen Dank! (Katta rahmat!)' },
        { word: 'Ich heiße...', translation: 'Mening ismim...', pronunciation: '[Ixy hay-se...]', example: 'Ich heiße Bekzod. (Mening ismim Bekzod.)' },
      ],
      quiz: [
        {
          id: 'de_2_q1',
          question: "Nemis tilida 'Xayrli kun' qanday aytiladi?",
          options: ['Guten Morgen', 'Guten Tag', 'Gute Nacht', 'Auf Wiedersehen'],
          correctIndex: 1,
          explanation: "'Guten Tag' - Xayrli kun.",
        },
      ],
      summary: "Ofarin! Nemischa salomlashuvlar juda rasmiy va qat'iy ohangga ega.",
    },
    3: {
      languageId: 'de',
      stageId: 3,
      stageTitle: '3-bosqich: Sonlar va ranglar',
      explanation: "Eins (1), zwei (2), drei (3), vier (4), fünf (5)... Rot (qizil), Blau (ko'k), Grün (yashil).",
      tips: "Eins [ayns], zwei [tsvay], drei [dray]!",
      vocabulary: [
        { word: 'Eins, Zwei, Drei', translation: '1, 2, 3', pronunciation: '[Ayns, Tsvay, Dray]', example: 'Drei Bücher. (Uchta kitob.)' },
        { word: 'Rot', translation: 'Qizil', pronunciation: '[Rot]', example: 'Ein rotes Auto. (Qizil mashina.)' },
      ],
      quiz: [
        {
          id: 'de_3_q1',
          question: "'Zwei' qaysi raqam?",
          options: ['1', '2', '3', '4'],
          correctIndex: 1,
          explanation: "Zwei [tsvay] - Ikki (2).",
        },
      ],
      summary: "Ajoyib! Nemischa sonlar tez esda qoladi.",
    },
    4: {
      languageId: 'de',
      stageId: 4,
      stageTitle: '4-bosqich: Kundalik iboralar',
      explanation: "'Bitte' (Iltimos / Arzimaydi), 'Entschuldigung' (Kechirasiz), 'Wie viel kostet das?' (Bu qancha turadi?).",
      tips: "'Bitte' xuddi rus tilidagi 'пожалуйста' kabi iltimosda ham, rahmatga javobda ham ishlatiladi.",
      vocabulary: [
        { word: 'Bitte', translation: 'Iltimos / Arzimaydi', pronunciation: '[Bitte]', example: 'Bitte schön! (Arzimaydi!)' },
        { word: 'Entschuldigung', translation: 'Kechirasiz', pronunciation: '[Ent-shul-di-gung]', example: 'Kechirasiz, yordam bering.' },
      ],
      quiz: [
        {
          id: 'de_4_q1',
          question: "Nemis tilida 'Kechirasiz' qanday aytiladi?",
          options: ['Danke', 'Hallo', 'Entschuldigung', 'Bitte'],
          correctIndex: 2,
          explanation: "'Entschuldigung' - Kechirasiz.",
        },
      ],
      summary: "Zo'r! Kundalik eng muhim nemischa iboralarni o'zlashtirdingiz.",
    },
    5: {
      languageId: 'de',
      stageId: 5,
      stageTitle: '5-bosqich: Sodda grammatika',
      explanation: "Nemis tilida 'sein' (bo'lmoq) fe'li: Ich bin Student (Men talabaman). Gapda fe'l doim 2-o'rinda turadi!",
      tips: "Ich bin (men...), Du bist (sen...), Er/Sie ist (u...). Fe'l har doim ikkinchi o'rinda bo'ladi!",
      vocabulary: [
        { word: 'Ich bin Student', translation: 'Men talabaman', pronunciation: '[Ixy bin shtudent]', example: 'O‘zini tanishtirish.' },
      ],
      quiz: [
        {
          id: 'de_5_q1',
          question: "'Ich bin' iborasi nimani bildiradi?",
          options: ['Men boryapman', 'Men ...man', 'Menda bor', 'Men ketyapman'],
          correctIndex: 1,
          explanation: "Ich bin (Men ...man, masalan: Ich bin Student).",
        },
      ],
      summary: "Tabriklaymiz! Nemis tili kursini to'liq yakunladingiz!",
    },
  },
  zh: {
    1: {
      languageId: 'zh',
      stageId: 1,
      stageTitle: '1-bosqich: Pinyin va 4 ta asosiy ton (汉语拼音)',
      explanation:
        "Xitoy tilida harflar o'rniga ierogliflar (Hanzi) ishlatiladi. Talaffuzni o'rganish uchun lotin yozuvidagi 'Pinyin' tizimi yaratilgan. Xitoy tilida 4 ta ohang (ton) mavjud bo'lib, ohangga qarab bitta so'z butunlay boshqa ma'noga ega bo'ladi!",
      tips: "1-ton: tekis va baland (mā - ona), 2-ton: ko'tariluvchi (má - kanop), 3-ton: tushib-ko'tariluvchi (mǎ - ot), 4-ton: keskin tushuvchi (mà - so'kish).",
      vocabulary: [
        { word: '茶 (Chá)', translation: 'Choy', pronunciation: '[Chá (2-ton)]', example: '喝茶 (Choy ichmoq)' },
        { word: '水 (Shuǐ)', translation: 'Suv', pronunciation: '[Shuey (3-ton)]', example: '喝水 (Suv ichmoq)' },
        { word: '书 (Shū)', translation: 'Kitob', pronunciation: '[Shu (1-ton)]', example: '一本书 (Bitta kitob)' },
        { word: '人 (Rén)', translation: 'Inson / Odam', pronunciation: '[Jen (2-ton)]', example: '中国人 (Xitoylik)' },
      ],
      quiz: [
        {
          id: 'zh_1_q1',
          question: "Xitoy tilida nechta asosiy ton (ohang) mavjud?",
          options: ['2 ta', '4 ta', '6 ta', 'Tonlar yo‘q'],
          correctIndex: 1,
          explanation: "Xitoy tilida 4 ta asosiy ton mavjud (1-tekis, 2-ko'tariluvchi, 3-tushib-chiqadigan, 4-keskin tushuvchi).",
        },
        {
          id: 'zh_1_q2',
          question: "'茶' (Chá) so‘zining o‘zbekcha maʼnosi nima?",
          options: ['Non', 'Choy', 'Suv', 'Go‘sht'],
          correctIndex: 1,
          explanation: "'Chá' - choy degani (o'zbek tiliga ham aynan shu so'z o'tgan).",
        },
      ],
      summary: "Barakalla! Siz xitoy tili poydevori bo'lgan Pinyin va tonlar bilan tanishdingiz.",
    },
    2: {
      languageId: 'zh',
      stageId: 2,
      stageTitle: '2-bosqich: Salomlashish va tanishuv (问候)',
      explanation:
        "'你好' (Nǐ hǎo) — eng mashhur xitoycha salomlashuv bo'lib, so'zma-so'z 'Senga yaxshilik bo'lsin' degan ma'noni beradi. '谢谢' (Xièxie) esa rahmat degani.",
      tips: "Nǐ hǎo [Ni xao] deb aytilganda boshni biroz engil egib salomlashiladi.",
      vocabulary: [
        { word: '你好 (Nǐ hǎo)', translation: 'Salom', pronunciation: '[Ni xao]', example: '你好，朋友！ (Salom, do‘st!)' },
        { word: '谢谢 (Xièxie)', translation: 'Rahmat', pronunciation: '[Sye-sye]', example: '太谢谢你了！ (Katta rahmat!)' },
        { word: '我叫... (Wǒ jiào...)', translation: 'Mening ismim...', pronunciation: '[Vo jyao...]', example: '我叫阿里。 (Mening ismim Ali.)' },
        { word: '再见 (Zàijiàn)', translation: 'Xayr / Ko‘rishguncha', pronunciation: '[Zay-jyen]', example: '明天见 (Ertagacha)' },
      ],
      quiz: [
        {
          id: 'zh_2_q1',
          question: "Xitoy tilida 'Salom' qanday aytiladi?",
          options: ['Xièxie', 'Nǐ hǎo', 'Zàijiàn', 'Shuǐ'],
          correctIndex: 1,
          explanation: "'Nǐ hǎo' (你好) - Salom.",
        },
      ],
      summary: "Ajoyib! Dunyoning eng qadimiy tillaridan birida salomlashishni o'rgandingiz.",
    },
    3: {
      languageId: 'zh',
      stageId: 3,
      stageTitle: '3-bosqich: Sonlar va kundalik tushunchalar',
      explanation: "Yī (1), Èr (2), Sān (3), Sì (4), Wǔ (5)... Xitoy tilida sonlar bir bo'g'inli va yodlash juda oson.",
      tips: "1 dan 5 gacha: Yī, Èr, Sān, Sì, Wǔ!",
      vocabulary: [
        { word: '一，二，三 (Yī, Èr, Sān)', translation: '1, 2, 3', pronunciation: '[I, Er, San]', example: 'Sanash.' },
        { word: '红 (Hóng)', translation: 'Qizil', pronunciation: '[Xong]', example: 'Qizil rang.' },
        { word: '爸爸和妈妈', translation: 'Ota va Ona', pronunciation: '[Ba-ba xe Ma-ma]', example: 'Oila.' },
      ],
      quiz: [
        {
          id: 'zh_3_q1',
          question: "'三' (Sān) qaysi son?",
          options: ['1', '2', '3', '4'],
          correctIndex: 2,
          explanation: "Sān (三) - 3 soni.",
        },
      ],
      summary: "Ofarin! Xitoycha sonlar va oila a'zolarini o'rganib oldingiz.",
    },
    4: {
      languageId: 'zh',
      stageId: 4,
      stageTitle: '4-bosqich: Kundalik iboralar',
      explanation: "'这个多少钱？' (Zhège duōshao qián? — Bu qancha turadi?) va '不客气' (Bú kèqi — Arzimaydi).",
      tips: "Do'konda ko'rsatib 'Zhège duōshao qián?' deb so'rash kifoya!",
      vocabulary: [
        { word: '这个多少钱？', translation: 'Bu qancha turadi?', pronunciation: '[Jey-ge dvo-shao chyen?]', example: 'Do‘konda narx so‘rash.' },
        { word: '不客气 (Bú kèqi)', translation: 'Arzimaydi', pronunciation: '[Bu ko-chi]', example: 'Rahmatga javob.' },
      ],
      quiz: [
        {
          id: 'zh_4_q1',
          question: "'Xièxie'ga javoban nima deyiladi?",
          options: ['Nǐ hǎo', 'Bú kèqi', 'Zàijiàn', 'Chá'],
          correctIndex: 1,
          explanation: "'Bú kèqi' - Arzimaydi / Xush ko'rdik.",
        },
      ],
      summary: "Zo'r! Xitoyda bozor va do'konlarda bemalol savdolashishga zamin yaratildi.",
    },
    5: {
      languageId: 'zh',
      stageId: 5,
      stageTitle: '5-bosqich: Sodda grammatika',
      explanation:
        "Xitoy grammatikasida tuslanish, zamon qo'shimchalari yoki rod (jins) YO'Q! '我是学生' (Wǒ shì xuésheng — Men talabaman). So'zlar o'zgarmasdan joylashadi!",
      tips: "'Wǒ' (men), 'Shì' (bo'lmoq), 'Xuésheng' (talaba). So'z tartibi o'zgarmaydi, hech qanday qo'shimcha shart emas!",
      vocabulary: [
        { word: '我是学生 (Wǒ shì xuésheng)', translation: 'Men talabaman', pronunciation: '[Vo shi syue-sheng]', example: 'O‘zini tanishtirish.' },
      ],
      quiz: [
        {
          id: 'zh_5_q1',
          question: "Xitoy tilida feʼllar tuslanadimi (qo‘shimchalar qo‘shiladimi)?",
          options: ['Ha, juda ko‘p', 'Yo‘q, umuman tuslanmaydi', 'Faqat o‘tgan zamonda', 'Faqat ayollar uchun'],
          correctIndex: 1,
          explanation: "Xitoy tili eng qulay tillardan: fe'llar hech qachon shaxs yoki songa qarab tuslanmaydi!",
        },
      ],
      summary: "Tabriklaymiz! Xitoy tili boshlang'ich kursini muvaffaqiyatli yakunladingiz!",
    },
  },
};

export function getFallbackLesson(languageId: string, stageId: number): LessonData {
  const langLessons = CURATED_LESSONS[languageId];
  if (langLessons && langLessons[stageId]) {
    return langLessons[stageId];
  }

  // Fallback to English stage if specific language stage not found
  if (CURATED_LESSONS['en'] && CURATED_LESSONS['en'][stageId]) {
    const en = CURATED_LESSONS['en'][stageId];
    return {
      ...en,
      languageId,
      stageId,
    };
  }

  // Generic fallback
  return {
    languageId,
    stageId,
    stageTitle: `${stageId}-bosqich: Dars`,
    explanation: "Ushbu darsda siz yangi tilning asosiy so'z va iboralarini o'rganasiz.",
    tips: "Har bir yangi so'zni ovoz chiqarib takrorlang va o'zingiz misol tuzing.",
    vocabulary: [
      { word: 'Hello', translation: 'Salom', pronunciation: '[Hello]', example: 'Hello my friend!' },
      { word: 'Thank you', translation: 'Rahmat', pronunciation: '[Thank you]', example: 'Thank you very much!' },
    ],
    quiz: [
      {
        id: `gen_q1`,
        question: "Ushbu tilda yangi so'zlarni o'rganishga tayyormisiz?",
        options: ['Ha, albatta!', 'Boshlaymiz', 'Tayyorman', 'Barchasi to‘g‘ri'],
        correctIndex: 3,
        explanation: "Ajoyib! O'rganishda davom eting.",
      },
    ],
    summary: "Dars muvaffaqiyatli o'zlashtirildi!",
  };
}

