import { AIModelId, AIModelMeta } from '../types';

export const AI_MODELS: AIModelMeta[] = [
  // 1. Asosiy Flagman & Tezkor Modellar
  {
    id: 'gemini-3.8-flash',
    name: 'Zenith-Pro (Flagman)',
    provider: 'Orbi AI',
    category: 'Flagman & Tezkor Modellar',
    badge: 'Flagman Intellekt',
    description: "Orbi ekotizimining eng ilg'or multimodal flagmani. Tezkor mulohaza, tasvirlar, hujjatlar va murakkab masalalarni sintez qilish.",
    color: '#a855f7',
    bgLight: 'rgba(168, 85, 247, 0.18)',
    tag: 'Flagman Multimodal'
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Aether-Lite (0.5s Tezkor)',
    provider: 'Orbi AI',
    category: 'Flagman & Tezkor Modellar',
    badge: 'Ultra-Tezkor (0.5s)',
    description: "Sub-soniyalik minimal kechikishli ultra-tezkor model. Barcha savollarga lahzada (0.5s - 0.9s) ravon, lo'nda va aniq javob beradi.",
    color: '#06b6d4',
    bgLight: 'rgba(6, 182, 212, 0.18)',
    tag: 'Eng Tezkor / 0.5s'
  },
  {
    id: 'gemini-3.1-pro-preview',
    name: 'Apex-Engineer (STEM & Kod)',
    provider: 'Orbi AI',
    category: 'Flagman & Tezkor Modellar',
    badge: 'Bosh Muhandis',
    description: "Murakkab dasturiy arxitektura, qiyin mantiq, ilmiy hisob-kitoblar va STEM tadqiqotlari bo'yicha eng yetuk tahlil modeli.",
    color: '#3b82f6',
    bgLight: 'rgba(59, 130, 246, 0.18)',
    tag: 'Murakkab Kod & STEM'
  },
  {
    id: 'gemini-3.5-flash',
    name: 'Nexus-Core (Universal)',
    provider: 'Orbi AI',
    category: 'Flagman & Tezkor Modellar',
    badge: 'Universal Aql',
    description: "Kundalik savollar, keng qamrovli tushuntirishlar, maqolalar va umumiy matn tahlili uchun eng muvozanatli va qulay model.",
    color: '#8b5cf6',
    bgLight: 'rgba(139, 92, 246, 0.18)',
    tag: 'Universal Intellekt'
  },
  {
    id: 'gemini-thinking',
    name: 'Titan-Reason (Mantiq)',
    provider: 'Orbi AI',
    category: 'Flagman & Tezkor Modellar',
    badge: 'Fikrlovchi Mantiq',
    description: "Savolga javob berishdan oldin har tomonlama mulohaza qilib, xatolarni tekshirib, sinchkov xulosa beruvchi intellektual model.",
    color: '#c084fc',
    bgLight: 'rgba(192, 132, 252, 0.18)',
    tag: 'Chuqur Mulohaza'
  },
  {
    id: 'gemini-3.8-live',
    name: 'Chronos-Voice (Jonli Ovoz)',
    provider: 'Orbi AI',
    category: 'Flagman & Tezkor Modellar',
    badge: 'Hissiyotli Ovoz',
    description: "Real-vaqtda ikki tomonlama insoniy hissiyotli, intonatsiyali va tabiiy past kechikishli ovozli suhbat modeli.",
    color: '#10b981',
    bgLight: 'rgba(16, 185, 129, 0.18)',
    tag: 'Jonli Ovozli Suhbat'
  },

  // 2. Ixtisoslashgan Neyrotizimlar
  {
    id: 'gpt-6-astra',
    name: 'Astra-Supreme (Super-AGI)',
    provider: 'Orbi AI',
    category: 'Ixtisoslashgan Neyrotizimlar',
    badge: 'Super-Intellekt',
    description: "Avtonom topshiriqlar, ko'p qadamli rejalashtirish (Task Decomposition) va ilg'or arxitektura yechimlari super-tizimi.",
    color: '#00d2ff',
    bgLight: 'rgba(0, 210, 255, 0.18)',
    tag: 'Super-Intellekt'
  },
  {
    id: 'claude-3-7-sonnet',
    name: 'Quant-Code (Toza Kod)',
    provider: 'Orbi AI',
    category: 'Ixtisoslashgan Neyrotizimlar',
    badge: 'Toza Kod Arxitektori',
    description: "Dasturlash, refaktoring, modulli tizimlar va yuqori darajadagi dasturiy arxitektura bo'yicha ixtisoslashgan model.",
    color: '#d97706',
    bgLight: 'rgba(217, 119, 6, 0.18)',
    tag: 'Kod & Arxitektura'
  },
  {
    id: 'claude-3-5-haiku',
    name: 'Pulse-Fast (Chaqqon)',
    provider: 'Orbi AI',
    category: 'Ixtisoslashgan Neyrotizimlar',
    badge: 'Chaqqon & Yengil',
    description: "Kundalik suhbatlar, qisqa savollar, tezkor maslahatlar va lahzalik konspektlar uchun chaqqon yordamchi.",
    color: '#f59e0b',
    bgLight: 'rgba(245, 158, 11, 0.18)',
    tag: 'Chaqqon & Yengil'
  },
  {
    id: 'gpt-4o',
    name: 'Horizon-V3 (Kreativ)',
    provider: 'Orbi AI',
    category: 'Ixtisoslashgan Neyrotizimlar',
    badge: 'Ijodiy Yozuvchi',
    description: "Ijodiy yozuvchilik, adabiyot, ssenariy, boy so'z boyligi va ko'p qirrali mantiqiy masalalar ustasi.",
    color: '#10a37f',
    bgLight: 'rgba(16, 163, 127, 0.18)',
    tag: 'Ijod & Adabiyot'
  },
  {
    id: 'gpt-4o-mini',
    name: 'Spark-Mini (Kompakt)',
    provider: 'Orbi AI',
    category: 'Ixtisoslashgan Neyrotizimlar',
    badge: 'Tejamkor & Yengil',
    description: "Tezkor javoblar, qisqa tushunchalar va resurs tejamkor kundalik qulay muloqot modeli.",
    color: '#10b981',
    bgLight: 'rgba(16, 185, 129, 0.18)',
    tag: 'Tejamkor'
  },
  {
    id: 'o3-mini',
    name: 'Logic-Matrix (Deduktiv)',
    provider: 'Orbi AI',
    category: 'Ixtisoslashgan Neyrotizimlar',
    badge: 'Mantiq & Algoritm',
    description: "Matematika, algoritmik tahlillar va bosqichma-bosqich isbotlar uchun deduktiv o'ylovchi model.",
    color: '#059669',
    bgLight: 'rgba(5, 150, 105, 0.18)',
    tag: 'Mantiq va Algoritm'
  },
  {
    id: 'deepseek-r1',
    name: 'Deep-Nova (Tadqiqotchi)',
    provider: 'Orbi AI',
    category: 'Ixtisoslashgan Neyrotizimlar',
    badge: 'Chuqur Mulohaza',
    description: "Qadamma-qadam ilmiy mulohaza va chuqur qidiruv xulosalari beruvchi intellektual tadqiqot modeli.",
    color: '#3b82f6',
    bgLight: 'rgba(59, 130, 246, 0.18)',
    tag: 'Chuqur Mulohaza'
  },
  {
    id: 'deepseek-v3',
    name: 'Omni-Vortex (Keng Tahlil)',
    provider: 'Orbi AI',
    category: 'Ixtisoslashgan Neyrotizimlar',
    badge: 'Katta Parametrli',
    description: "Katta hajmli ma'lumotlar, ilmiy adabiyotlar va keng qamrovli loyihalar uchun qudratli neyrotizim.",
    color: '#60a5fa',
    bgLight: 'rgba(96, 165, 250, 0.18)',
    tag: 'Bilimlar Bazasi'
  },

  // 3. 3D & Fazoviy Studiya
  {
    id: 'meshy-4-ultra',
    name: 'Spectra-3D (Mesh Studio)',
    provider: 'Orbi AI',
    category: '3D & Fazoviy Studiya',
    badge: '#1 3D Mesh Flagman',
    description: "Matn yoki rasm asosida to'liq 3D modellar, PBR teksturalar va 360° interaktiv WebGL render yaratuvchi neyrotizim.",
    color: '#a855f7',
    bgLight: 'rgba(168, 85, 247, 0.18)',
    tag: '3D Mesh Studiyasi'
  },
  {
    id: 'rodin-gen2',
    name: 'Rodin-Spatial (Kinematik 3D)',
    provider: 'Orbi AI',
    category: '3D & Fazoviy Studiya',
    badge: 'Kinematografik 3D',
    description: "Fotorealistik 3D generatsiya modeli: personajlar, arxitektura va yuqori aniqlikdagi 3D obyektlar.",
    color: '#ec4899',
    bgLight: 'rgba(236, 72, 153, 0.18)',
    tag: 'Realistik 3D'
  },
  {
    id: 'tripo-2-0',
    name: 'Tripo-Real (Tezkor 3D)',
    provider: 'Orbi AI',
    category: '3D & Fazoviy Studiya',
    badge: 'Sekundlik 3D Mesh',
    description: "Bir necha soniyada professional 3D obyektlar va 360° interaktiv vizualizatsiyalar yaratuvchi chaqqon model.",
    color: '#8b5cf6',
    bgLight: 'rgba(139, 92, 246, 0.18)',
    tag: 'Tezkor 3D'
  }
];

export const DEFAULT_MODEL_ID: AIModelId = 'gemini-3.8-flash';

export function getModelMeta(modelId?: string): AIModelMeta {
  const found = AI_MODELS.find(m => m.id === modelId);
  return found || AI_MODELS[0];
}
