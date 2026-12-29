export interface WordToken {
  id: string;
  /** The Portuguese word itself (no surrounding punctuation) */
  pt: string;
  /** Contextual English translation for this exact occurrence */
  en: string;
  /** Dictionary / base form in Portuguese (e.g., infinitive for verbs, singular masculine for nouns/adjectives) */
  lemma: string;
  /** Part of speech label (e.g., verb, noun, adj., adv., prep., pron., conj., expr.) */
  pos: string;
  /** Optional short learner note (e.g., "past tense of achar (to find)") */
  note?: string;
  /** Optional punctuation immediately before the word (e.g., "— ", "“") */
  lead?: string;
  /** Optional punctuation immediately after the word (e.g., ",", ".", "?", "!”") */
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
  difficulty: 'Beginner' | 'Easy' | 'Intermediate';
  sourceNote: string;
  paragraphs: Paragraph[];
}

export interface Book {
  id: string;
  titlePt: string;
  titleEn: string;
  author: string;
  year: string;
  description: string;
  chapters: Chapter[];
}

export interface SavedVocabItem {
  /** Normalized key based on lowercase lemma + lowercase en so duplicates merge cleanly */
  key: string;
  pt: string;
  en: string;
  lemma: string;
  pos: string;
  note?: string;
  contextPt: string;
  contextEn: string;
  chapterTitlePt: string;
  addedAt: number;
  mastered: boolean;
}
