export type HskLevelNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface VocabExample {
  zh: string;
  pinyin: string;
  vi: string;
}

export interface VocabWord {
  id: string;
  hskLevel: HskLevelNumber;
  lessonSlug: string;
  hanzi: string;
  pinyin: string;
  toneNumbers: string;
  hanViet: string;
  meaning: string;
  pos: string;
  radical: string;
  memoryTip?: string;
  example: VocabExample;
}

export interface GrammarPoint {
  title: string;
  pattern: string;
  explanation: string;
  exampleZh: string;
  examplePinyin: string;
  exampleVi: string;
}

export interface HskLesson {
  id: string;
  slug: string;
  hskLevel: HskLevelNumber;
  order: number;
  title: string;
  titleZh: string;
  titlePinyin: string;
  summary: string;
  estimatedMinutes: number;
  grammarPoints: GrammarPoint[];
  words: VocabWord[];
}

export interface HskLevelMeta {
  level: HskLevelNumber;
  code: string;
  cefr: string;
  title: string;
  subtitle: string;
  targetWords: number;
  accentHex: string;
  badgeClass: string;
  skillsSummary: string;
}
