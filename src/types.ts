export interface WordToken {
  id: string;
  /** The Portuguese word itself (no surrounding punctuation) */
  pt: string;
  /** Contextual English translation for this exact occurrence */
  en: string;
  /** Dictionary / base form in Portuguese */
  lemma: string;
  /** Part of speech label */
  pos: string;
  /** Optional short learner note */
  note?: string;
  /** Optional punctuation immediately before the word */
  lead?: string;
  /** Optional punctuation immediately after the word */
  trail?: string;
}

export interface Sentence {
  id: string;
  /** Natural English translation of the entire sentence */
  en: string;
  /** Ordered word tokens forming the Portuguese sentence */
  tokens: WordToken[];
}

export interface Paragraph {
  id: string;
  sentences: Sentence[];
}

export interface Chapter {
  id: string;
  number: number;
  titlePt: string;
  titleEn: string;
  difficulty: 'Beginner' | 'Easy' | 'Lower-Intermediate' | 'Intermediate';
  sourceNote: string;
  paragraphs: Paragraph[];
}

export type BookCategory = 'easy' | 'intermediate';

export interface Book {
  id: string;
  category: BookCategory;
  levelLabel: string;
  accentColor: string;
  titlePt: string;
  titleEn: string;
  author: string;
  year: string;
  description: string;
  chapters: Chapter[];
}

export interface SavedVocabItem {
  key: string;
  pt: string;
  en: string;
  lemma: string;
  pos: string;
  note?: string;
  contextPt: string;
  contextEn: string;
  bookTitlePt?: string;
  chapterTitlePt: string;
  addedAt: number;
  mastered: boolean;
}
