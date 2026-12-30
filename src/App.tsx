import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Bookmark, Library, Moon, Sun, Type } from 'lucide-react';
import { libraryBooks } from './data/library';
import type { SavedVocabItem } from './types';
import {
  type FontSize,
  type ThemeMode,
  loadPrefs,
  loadVocab,
  savePrefs,
  saveVocab,
} from './utils/storage';
import { LibraryView } from './components/LibraryView';
import { ReaderView } from './components/ReaderView';
import { VocabView } from './components/VocabView';

type AppTab = 'library' | 'read' | 'vocab';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const FONT_ORDER: FontSize[] = ['sm', 'md', 'lg'];
const THEME_ORDER: ThemeMode[] = ['paper', 'sepia', 'night'];

export function App() {
  const [tab, setTab] = useState<AppTab>('read');
  const [prefs, setPrefs] = useState(() =>
    loadPrefs(libraryBooks[0].id, libraryBooks[0].chapters[0].id),
  );
  const [vocab, setVocab] = useState<SavedVocabItem[]>(() => loadVocab());
  const [offlineReady, setOfflineReady] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setOfflineReady(true))
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function handleInstallApp() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  }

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

  const activeBook = useMemo(() => {
    return (
      libraryBooks.find((b) => b.id === prefs.bookId) ?? libraryBooks[0]
    );
  }, [prefs.bookId]);

  const activeChapter = useMemo(() => {
    const savedChapterId = prefs.chapterByBook[activeBook.id];
    return (
      activeBook.chapters.find((c) => c.id === savedChapterId) ??
      activeBook.chapters[0]
    );
  }, [activeBook, prefs.chapterByBook]);

  const vocabKeys = useMemo(() => new Set(vocab.map((v) => v.key)), [vocab]);

  function handleOpenBook(bookId: string) {
    setPrefs((prev) => ({ ...prev, bookId }));
    setTab('read');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectChapter(chapterId: string) {
    setPrefs((prev) => ({
      ...prev,
      chapterByBook: {
        ...prev.chapterByBook,
        [activeBook.id]: chapterId,
      },
    }));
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
          <button
            type="button"
            className="brand brand-btn"
            onClick={() => setTab('library')}
            title="Open Library"
          >
            <span className="brand-mark" aria-hidden="true">
              L
            </span>
            <div className="brand-text">
              <span className="brand-name">Lendo</span>
              <span className="brand-book">{activeBook.titlePt}</span>
            </div>
          </button>

          <nav className="topbar-nav" aria-label="Main navigation">
            <button
              type="button"
              className={`nav-tab ${
                tab === 'library' ? 'nav-tab--active' : ''
              }`}
              onClick={() => setTab('library')}
            >
              <Library size={16} />
              <span>Library</span>
              <span className="nav-badge">{libraryBooks.length}</span>
            </button>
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
              <span>Vocab</span>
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
        {tab === 'library' ? (
          <LibraryView
            books={libraryBooks}
            activeBookId={activeBook.id}
            completedChapters={prefs.completedChapters}
            vocabCount={vocab.length}
            offlineReady={offlineReady}
            canInstall={installPrompt !== null}
            onInstallApp={handleInstallApp}
            onOpenBook={handleOpenBook}
          />
        ) : tab === 'read' ? (
          <ReaderView
            bookTitlePt={activeBook.titlePt}
            bookAuthor={activeBook.author}
            chapters={activeBook.chapters}
            activeChapter={activeChapter}
            completedChapters={prefs.completedChapters}
            vocabKeys={vocabKeys}
            onOpenLibrary={() => setTab('library')}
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
