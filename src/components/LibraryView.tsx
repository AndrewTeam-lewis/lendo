import { BookOpen, CheckCircle2, ChevronRight, Download, WifiOff } from 'lucide-react';
import type { Book } from '../types';
import { countBookWords } from '../data/library';

interface LibraryViewProps {
  books: Book[];
  activeBookId: string;
  completedChapters: string[];
  vocabCount: number;
  offlineReady: boolean;
  canInstall: boolean;
  onInstallApp: () => void;
  onOpenBook: (bookId: string) => void;
}

export function LibraryView({
  books,
  activeBookId,
  completedChapters,
  vocabCount,
  offlineReady,
  canInstall,
  onInstallApp,
  onOpenBook,
}: LibraryViewProps) {
  const easyBooks = books.filter((b) => b.category === 'easy');
  const intermediateBooks = books.filter((b) => b.category === 'intermediate');

  function renderBookCard(book: Book) {
    const isCurrent = book.id === activeBookId;
    const doneCount = book.chapters.filter((ch) =>
      completedChapters.includes(ch.id),
    ).length;
    const totalChapters = book.chapters.length;
    const percent =
      totalChapters > 0 ? Math.round((doneCount / totalChapters) * 100) : 0;
    const words = countBookWords(book);

    return (
      <article
        key={book.id}
        className={`book-card ${isCurrent ? 'book-card--active' : ''}`}
      >
        <div
          className="book-card-spine"
          style={{ backgroundColor: book.accentColor }}
          aria-hidden="true"
        />

        <div className="book-card-body">
          <div className="book-card-top">
            <span className="book-level-pill">{book.levelLabel}</span>
            {isCurrent && <span className="book-current-tag">Reading now</span>}
            {doneCount === totalChapters && totalChapters > 0 && (
              <span className="book-done-tag">
                <CheckCircle2 size={13} />
                Finished
              </span>
            )}
          </div>

          <h3 className="book-card-title">{book.titlePt}</h3>
          <p className="book-card-subtitle">{book.titleEn}</p>
          <p className="book-card-author">
            {book.author} · {book.year}
          </p>
          <p className="book-card-desc">{book.description}</p>

          <div className="book-card-meta">
            <span>
              {totalChapters} {totalChapters === 1 ? 'chapter' : 'chapters'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{words} words</span>
            {doneCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {doneCount}/{totalChapters} read
                </span>
              </>
            )}
          </div>

          {doneCount > 0 && (
            <div className="book-progress-track" aria-hidden="true">
              <div
                className="book-progress-fill"
                style={{
                  width: `${percent}%`,
                  backgroundColor: book.accentColor,
                }}
              />
            </div>
          )}

          <div className="book-card-footer">
            <button
              type="button"
              className={`action-btn ${
                isCurrent ? 'action-btn--primary' : 'action-btn--subtle'
              }`}
              onClick={() => onOpenBook(book.id)}
            >
              <BookOpen size={15} />
              <span>
                {isCurrent
                  ? 'Continue reading'
                  : doneCount > 0
                    ? 'Resume book'
                    : 'Read book'}
              </span>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <section className="library-shell">
      <header className="library-header">
        <div>
          <h1 className="library-title">Library</h1>
          <p className="library-subtitle">
            {books.length} public-domain Brazilian Portuguese books ·{' '}
            {vocabCount} shared vocabulary{' '}
            {vocabCount === 1 ? 'word' : 'words'} across all books
          </p>
        </div>

        <div className="library-status-actions">
          {offlineReady && (
            <span
              className="offline-pill"
              title="All books and translations are cached on this device for offline reading"
            >
              <WifiOff size={13} />
              <span>Offline ready</span>
            </span>
          )}
          {canInstall && (
            <button
              type="button"
              className="action-btn action-btn--primary"
              onClick={onInstallApp}
            >
              <Download size={15} />
              <span>Install app</span>
            </button>
          )}
        </div>
      </header>

      <div className="library-section">
        <div className="library-section-head">
          <h2>Easy &amp; Beginner-Friendly</h2>
          <p>Folk tales, fables, and Monteiro Lobato’s Sítio stories.</p>
        </div>
        <div className="library-grid">{easyBooks.map(renderBookCard)}</div>
      </div>

      <div className="library-section">
        <div className="library-section-head">
          <h2>Lower-Intermediate Classics</h2>
          <p>
            Famous short stories by Lima Barreto, Machado de Assis, and Artur
            Azevedo.
          </p>
        </div>
        <div className="library-grid">
          {intermediateBooks.map(renderBookCard)}
        </div>
      </div>
    </section>
  );
}
