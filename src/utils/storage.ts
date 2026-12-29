import type { SavedVocabItem } from '../types';

const VOCAB_KEY = 'lendo_pt_vocab_v1';
const PREFS_KEY = 'lendo_pt_prefs_v1';

export type ThemeMode = 'paper' | 'sepia' | 'night';
export type FontSize = 'sm' | 'md' | 'lg';

export interface ReaderPrefs {
  chapterId: string;
  completedChapters: string[];
  theme: ThemeMode;
  fontSize: FontSize;
}

export function makeVocabKey(lemma: string, en: string): string {
  return `${lemma.trim().toLowerCase()}::${en.trim().toLowerCase()}`;
}

export function loadVocab(): SavedVocabItem[] {
  try {
    const raw = localStorage.getItem(VOCAB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveVocab(items: SavedVocabItem[]): void {
  try {
    localStorage.setItem(VOCAB_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPrefs(defaultChapterId: string): ReaderPrefs {
  const defaults: ReaderPrefs = {
    chapterId: defaultChapterId,
    completedChapters: [],
    theme: 'paper',
    fontSize: 'md',
  };

  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<ReaderPrefs>;
    return {
      chapterId: parsed.chapterId ?? defaults.chapterId,
      completedChapters: Array.isArray(parsed.completedChapters)
        ? parsed.completedChapters
        : defaults.completedChapters,
      theme:
        parsed.theme === 'paper' ||
        parsed.theme === 'sepia' ||
        parsed.theme === 'night'
          ? parsed.theme
          : defaults.theme,
      fontSize:
        parsed.fontSize === 'sm' ||
        parsed.fontSize === 'md' ||
        parsed.fontSize === 'lg'
          ? parsed.fontSize
          : defaults.fontSize,
    };
  } catch {
    return defaults;
  }
}

export function savePrefs(prefs: ReaderPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function exportVocabCsv(items: SavedVocabItem[]): void {
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const header = [
    'Portuguese',
    'English',
    'Base Form (Lemma)',
    'Part of Speech',
    'Note',
    'Context (PT)',
    'Context (EN)',
    'Status',
  ];
  const rows = items.map((item) => [
    item.pt,
    item.en,
    item.lemma,
    item.pos,
    item.note ?? '',
    item.contextPt,
    item.contextEn,
    item.mastered ? 'Known' : 'Learning',
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map(escape).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'lendo-portuguese-vocab.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
