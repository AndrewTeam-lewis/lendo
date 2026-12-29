import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Bookmark, Moon, Sun, Type } from 'lucide-react';
import { starterBook } from './data/book';
import type { SavedVocabItem } from './types';
import {
  type FontSize,
  type ThemeMode,
  loadPrefs,
  loadVocab,
  savePrefs,
  saveVocab,
} from './utils/storage';
import { ReaderView } from './components/ReaderView';
import { VocabView } from './components/VocabView';

type AppTab = 'read' | 'vocab';

const FONT_ORDER: FontSize[] = ['sm', 'md', 'lg'];
const THEME_ORDER: ThemeMode[] = ['paper', 'sepia', 'night'];

export function App() {
  const [tab, setTab] = useState<AppTab>('read');
  const [prefs, setPrefs] = useState(() =>
    loadPrefs(starterBook.chapters[0].id),
  );
  const [vocab, setVocab] = useState<SavedVocabItem[]>(() => loadVocab());

  useEffect(() => {
    savePrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    saveVocab(vocab);
  }, [vocab]);

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.dataset.fontsize = prefs.fontSize;
  }, [prefs.theme, prefs.fontSize]);

  const activeChapter = useMemo(() => {
    return (
      starterBook.chapters.find((c) => c.id === prefs.chapterId) ??
      starterBook.chapters[0]
    );
  }, [prefs.chapterId]);

  const vocabKeys = useMemo(() => new Set(vocab.map((v) => v.key)), [vocab]);

  function handleSelectChapter(chapterId: string) {
    setPrefs((prev) => ({ ...prev, chapterId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleToggleChapterComplete(chapterId: string) {
    setPrefs((prev) => {
      const exists = prev.completedChapters.includes(chapterId);
      const completedChapters = exists
        ? prev.completedChapters.filter((id) => id !== chapterId)
        : [...prev.completedChapters, chapterId];
      return { ...prev, completedChapters };
    });
  }

  function handleToggleSaveWord(
    incoming: Omit<SavedVocabItem, 'addedAt' | 'mastered'>,
  ) {
    setVocab((prev) => {
      const exists = prev.some((item) => item.key === incoming.key);
      if (exists) {
        return prev.filter((item) => item.key !== incoming.key);
      }
      const nextItem: SavedVocabItem = {
        ...incoming,
        addedAt: Date.now(),
        mastered: false,
      };
      return [nextItem, ...prev];
    });
  }

  function handleToggleMastered(key: string) {
    setVocab((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, mastered: !item.mastered } : item,
      ),
    );
  }

  function handleRemoveVocab(key: string) {
    setVocab((prev) => prev.filter((item) => item.key !== key));
  }

  function cycleTheme() {
    setPrefs((prev) => {
      const idx = THEME_ORDER.indexOf(prev.theme);
      return { ...prev, theme: THEME_ORDER[(idx + 1) % THEME_ORDER.length] };
    });
  }

  function cycleFontSize() {
    setPrefs((prev) => {
      const idx = FONT_ORDER.indexOf(prev.fontSize);
      return { ...prev, fontSize: FONT_ORDER[(idx + 1) % FONT_ORDER.length] };
    });
  }

  return (
    <div className="app-root">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              L
            </span>
            <div className="brand-text">
              <span className="brand-name">Lendo</span>
              <span className="brand-book">{starterBook.titlePt}</span>
            </div>
          </div>

          <nav className="topbar-nav" aria-label="Main navigation">
            <button
              type="button"
              className={`nav-tab ${tab === 'read' ? 'nav-tab--active' : ''}`}
              onClick={() => setTab('read')}
            >
              <BookOpen size={16} />
              <span>Read</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${tab === 'vocab' ? 'nav-tab--active' : ''}`}
              onClick={() => setTab('vocab')}
            >
              <Bookmark size={16} />
              <span>Vocabulary</span>
              {vocab.length > 0 && (
                <span className="nav-badge">{vocab.length}</span>
              )}
            </button>
          </nav>

          <div className="topbar-tools">
            <button
              type="button"
              className="icon-btn"
              onClick={cycleFontSize}
              title={`Text size: ${prefs.fontSize.toUpperCase()} (click to change)`}
              aria-label="Change reading text size"
            >
              <Type size={17} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={cycleTheme}
              title={`Theme: ${prefs.theme} (click to switch Paper / Sepia / Night)`}
              aria-label="Change color theme"
            >
              {prefs.theme === 'night' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {tab === 'read' ? (
          <ReaderView
            chapters={starterBook.chapters}
            activeChapter={activeChapter}
            completedChapters={prefs.completedChapters}
            vocabKeys={vocabKeys}
            onSelectChapter={handleSelectChapter}
            onToggleChapterComplete={handleToggleChapterComplete}
            onToggleSaveWord={handleToggleSaveWord}
          />
        ) : (
          <VocabView
            items={vocab}
            onToggleMastered={handleToggleMastered}
            onRemoveItem={handleRemoveVocab}
            onBackToBook={() => setTab('read')}
          />
        )}
      </main>
    </div>
  );
}
export default App;
