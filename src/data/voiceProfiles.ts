export interface VoiceProfile {
  id: string;
  name: string;
  uzbekName: string;
  gender: 'female' | 'male';
  geminiVoice: 'Aoede' | 'Kore' | 'Puck' | 'Charon' | 'Fenrir';
  pitch: number;
  rate: number;
  badge: string;
  description: string;
  samplePhrase: string;
  gradient: string;
  borderColor: string;
  textColor: string;
}

export const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: 'aoede',
    name: 'Aoede',
    uzbekName: 'Zebo',
    gender: 'female',
    geminiVoice: 'Aoede',
    pitch: 1.15,
    rate: 1.0,
    badge: 'Muloyim & Shirin',
    description: 'Mayin, ohangdor va yoqimli ayol tembri. Kundalik samimiy suhbatlar uchun ideal.',
    samplePhrase: 'Salom! Men Zebo, muloyim va samimiy AI yordamchingizman. Qanday yordam bera olaman?',
    gradient: 'from-pink-500/20 via-rose-500/15 to-purple-500/20',
    borderColor: 'border-pink-500/40',
    textColor: 'text-pink-300',
  },
  {
    id: 'kore',
    name: 'Kore',
    uzbekName: 'Nodira',
    gender: 'female',
    geminiVoice: 'Kore',
    pitch: 1.0,
    rate: 0.95,
    badge: 'Sokin & Tinchlantiruvchi',
    description: 'Vazmin, mulohazali va chuqur tushuntiruvchi pedagogik murabbiy ayol ovozi.',
    samplePhrase: 'Assalomu alaykum. Savolingizni bering, barchasini tushunarli va qadamma-qadam tahlil qilamiz.',
    gradient: 'from-emerald-500/20 via-teal-500/15 to-cyan-500/20',
    borderColor: 'border-emerald-500/40',
    textColor: 'text-emerald-300',
  },
  {
    id: 'puck',
    name: 'Puck',
    uzbekName: 'Temur',
    gender: 'male',
    geminiVoice: 'Puck',
    pitch: 1.08,
    rate: 1.08,
    badge: "Sho'x & Baquvvat",
    description: "Zamonaviy, chaqqon, do'stona va energiyaga to'la jonli yosh yigit tembri.",
    samplePhrase: "Salom do'stim! Qani boshladik, bugun qanday qiziqarli g'oya va loyihalarni amalga oshiramiz?",
    gradient: 'from-amber-500/20 via-orange-500/15 to-yellow-500/20',
    borderColor: 'border-amber-500/40',
    textColor: 'text-amber-300',
  },
  {
    id: 'charon',
    name: 'Charon',
    uzbekName: 'Bobur',
    gender: 'male',
    geminiVoice: 'Charon',
    pitch: 0.82,
    rate: 0.94,
    badge: 'Salmoqli & Bas',
    description: 'Chuqur, salmoqli, professional va jiddiy ekspert erkak ovozi.',
    samplePhrase: 'Salom. Murakkab loyihalar, texnik arxitektura va tahlillar bo‘yicha yordam berishga tayyorman.',
    gradient: 'from-blue-500/20 via-indigo-500/15 to-sky-500/20',
    borderColor: 'border-blue-500/40',
    textColor: 'text-blue-300',
  },
  {
    id: 'fenrir',
    name: 'Fenrir',
    uzbekName: 'Javohir',
    gender: 'male',
    geminiVoice: 'Fenrir',
    pitch: 0.92,
    rate: 1.04,
    badge: "Qat'iy & Aniq",
    description: "Aniq, qat'iy va ishonchli texnik dasturchi hamda STEM mutaxassis tembri.",
    samplePhrase: 'Assalomu alaykum. Algoritmik savol yoki kod tahlilini ayting, darhol aniq yechim beraman.',
    gradient: 'from-purple-500/20 via-violet-500/15 to-indigo-500/20',
    borderColor: 'border-purple-500/40',
    textColor: 'text-purple-300',
  },
];

export const DEFAULT_VOICE_PROFILE = VOICE_PROFILES[0];

export function getVoiceProfileById(id: string): VoiceProfile {
  return VOICE_PROFILES.find((v) => v.id === id) || DEFAULT_VOICE_PROFILE;
}
