export interface Language {
  id: string;
  name: string;
  nativeName: string;
  flag: string;
  description: string;
  speakers: string;
  difficulty: 'Oson' | "O'rtacha" | 'Qiyinroq';
  speechLang: string;
  color: string;
}

export interface Stage {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  iconName: string;
}

export interface VocabularyItem {
  word: string;
  translation: string;
  pronunciation: string;
  example: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonData {
  languageId: string;
  stageId: number;
  stageTitle: string;
  explanation: string;
  tips: string;
  vocabulary: VocabularyItem[];
  quiz: QuizQuestion[];
  summary: string;
}

export interface UserProgress {
  completedLessons: Record<string, number[]>; // languageId -> array of completed stage IDs
  quizScores: Record<string, { total: number; correct: number }>; // key: `${languageId}_${stageId}`
  learnedWords: Record<string, string[]>; // languageId -> array of words
  lastActiveLanguage: string;
}

export interface TeacherChatMessage {
  id: string;
  role: 'user' | 'teacher';
  text: string;
  timestamp: number;
  correction?: string;
}
