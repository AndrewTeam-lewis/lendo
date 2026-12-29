import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  Download,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { SavedVocabItem } from '../types';
import { isSpeechSupported, speakPortuguese } from '../utils/speech';
import { exportVocabCsv } from '../utils/storage';

interface VocabViewProps {
  items: SavedVocabItem[];
  onToggleMastered: (key: string) => void;
  onRemoveItem: (key: string) => void;
  onBackToBook: () => void;
}

type FilterTab = 'all' | 'learning' | 'known';
type VocabMode = 'list' | 'review';

export function VocabView({
  items,
  onToggleMastered,
  onRemoveItem,
  onBackToBook,
}: VocabViewProps) {
  const [mode, setMode] = useState<VocabMode>('list');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');
  const [hideEnglish, setHideEnglish] = useState(false);
  const [peekedKeys, setPeekedKeys] = useState<Set<string>>(() => new Set());

  // Study mode state
  const [direction, setDirection] = useState<'pt-en' | 'en-pt'>('pt-en');
  const [reviewIndex, setReviewIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const speechReady = isSpeechSupported();

  const learningCount = useMemo(
    () => items.filter((i) => !i.mastered).length,
    [items],
  );
  const knownCount = items.length - learningCount;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'learning' && item.mastered) return false;
      if (filter === 'known' && !item.mastered) return false;
      if (!q) return true;
      return (
        item.pt.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.lemma.toLowerCase().includes(q) ||
        (item.bookTitlePt ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, filter, query]);

  const reviewDeck = useMemo(() => {
    const learning = items.filter((i) => !i.mastered);
    return learning.length > 0 ? learning : items;
  }, [items]);

  const safeIndex =
    reviewDeck.length > 0 ? reviewIndex % reviewDeck.length : 0;
  const currentCard = reviewDeck[safeIndex];

  function togglePeek(key: string) {
    setPeekedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function advanceReview(markKnown: boolean) {
    if (!currentCard) return;
    if (markKnown && !currentCard.mastered) {
      onToggleMastered(currentCard.key);
    }
    setRevealed(false);
    setReviewIndex((prev) => prev + 1);
  }

  if (items.length === 0) {
    return (
      <section className="vocab-empty">
        <div className="vocab-empty-icon">
          <BookOpen size={28} />
        </div>
        <h2>Your vocabulary list is empty</h2>
        <p>
          While reading, tap any Portuguese word to flip it into English, then
          click <strong>Save to vocab</strong> to collect words here along with
          their sentence context.
        </p>
        <button
          type="button"
          className="action-btn action-btn--primary"
          onClick={onBackToBook}
        >
          Back to reading
        </button>
      </section>
    );
  }

  return (
    <section className="vocab-shell">
      <div className="vocab-header">
        <div>
          <h1 className="vocab-title">Vocabulary List</h1>
          <p className="vocab-subtitle">
            {learningCount} learning · {knownCount} known · shared across all
            books
          </p>
        </div>

        <div className="vocab-header-actions">
          <div className="segmented" role="group" aria-label="Vocabulary view">
            <button
              type="button"
              className={`segmented-btn ${
                mode === 'list' ? 'segmented-btn--active' : ''
              }`}
              onClick={() => setMode('list')}
            >
              List ({items.length})
            </button>
            <button
              type="button"
              className={`segmented-btn ${
                mode === 'review' ? 'segmented-btn--active' : ''
              }`}
              onClick={() => {
                setMode('review');
                setRevealed(false);
                setReviewIndex(0);
              }}
            >
              <Sparkles size={14} />
              <span>Study</span>
            </button>
          </div>

          <button
            type="button"
            className="subtle-btn"
            onClick={() => exportVocabCsv(items)}
            title="Download vocabulary list as CSV"
          >
            <Download size={15} />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {mode === 'list' ? (
        <>
          <div className="vocab-toolbar">
            <div className="filter-pills">
              {(['all', 'learning', 'known'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`filter-pill ${
                    filter === tab ? 'filter-pill--active' : ''
                  }`}
                  onClick={() => setFilter(tab)}
                >
                  {tab === 'all'
                    ? `All (${items.length})`
                    : tab === 'learning'
                      ? `Learning (${learningCount})`
                      : `Known (${knownCount})`}
                </button>
              ))}
            </div>

            <div className="vocab-toolbar-right">
              <div className="search-box">
                <Search size={15} className="search-icon" />
                <input
                  type="search"
                  placeholder="Filter words..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Filter vocabulary words"
                />
              </div>

              <button
                type="button"
                className={`subtle-btn ${
                  hideEnglish ? 'subtle-btn--active' : ''
                }`}
                onClick={() => {
                  setHideEnglish((v) => !v);
                  setPeekedKeys(new Set());
                }}
                title="Hide English meanings to quiz yourself down the list"
              >
                {hideEnglish ? <Eye size={15} /> : <EyeOff size={15} />}
                <span>{hideEnglish ? 'Show English' : 'Self-test'}</span>
              </button>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <p className="vocab-no-match">
              No saved words match this filter yet.
            </p>
          ) : (
            <ul className="vocab-grid">
              {filteredItems.map((item) => {
                const isHidden = hideEnglish && !peekedKeys.has(item.key);
                return (
                  <li
                    key={item.key}
                    className={`vocab-card ${
                      item.mastered ? 'vocab-card--known' : ''
                    }`}
                  >
                    <div className="vocab-card-top">
                      <div className="vocab-card-words">
                        <div className="vocab-card-pt-row">
                          <span className="vocab-pt">{item.pt}</span>
                          {speechReady && (
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => speakPortuguese(item.pt)}
                              aria-label={`Pronounce ${item.pt}`}
                              title="Listen"
                            >
                              <Volume2 size={15} />
                            </button>
                          )}
                          <span className="meta-pill">{item.pos}</span>
                        </div>

                        <button
                          type="button"
                          className={`vocab-en-reveal ${
                            isHidden ? 'vocab-en-reveal--hidden' : ''
                          }`}
                          onClick={() => hideEnglish && togglePeek(item.key)}
                          disabled={!hideEnglish}
                        >
                          {isHidden ? 'Tap to reveal English' : item.en}
                        </button>
                      </div>

                      <div className="vocab-card-controls">
                        <button
                          type="button"
                          className={`status-btn ${
                            item.mastered ? 'status-btn--known' : ''
                          }`}
                          onClick={() => onToggleMastered(item.key)}
                          title={
                            item.mastered
                              ? 'Mark as still learning'
                              : 'Mark as known'
                          }
                        >
                          <Check size={14} />
                          <span>{item.mastered ? 'Known' : 'Learning'}</span>
                        </button>

                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.pt}`}
                          title="Remove from list"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {(item.lemma.toLowerCase() !== item.pt.toLowerCase() ||
                      item.note) && (
                      <div className="vocab-card-meta">
                        {item.lemma.toLowerCase() !== item.pt.toLowerCase() && (
                          <span className="meta-lemma">
                            base: {item.lemma}
                          </span>
                        )}
                        {item.note && (
                          <span className="meta-note">{item.note}</span>
                        )}
                      </div>
                    )}

                    <div className="vocab-context">
                      <p className="vocab-context-pt">“{item.contextPt}”</p>
                      {!isHidden && (
                        <p className="vocab-context-en">{item.contextEn}</p>
                      )}
                      <span className="vocab-chapter-tag">
                        From:{' '}
                        {item.bookTitlePt
                          ? `${item.bookTitlePt} — ${item.chapterTitlePt}`
                          : item.chapterTitlePt}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : (
        <div className="study-panel">
          <div className="study-topbar">
            <span className="study-counter">
              Card {safeIndex + 1} of {reviewDeck.length}
              {learningCount === 0 ? ' (all marked known — reviewing all)' : ''}
            </span>
            <button
              type="button"
              className="subtle-btn"
              onClick={() => {
                setDirection((d) => (d === 'pt-en' ? 'en-pt' : 'pt-en'));
                setRevealed(false);
              }}
            >
              <ArrowLeftRight size={14} />
              <span>{direction === 'pt-en' ? 'PT → EN' : 'EN → PT'}</span>
            </button>
          </div>

          {currentCard && (
            <div className="study-card">
              <div className="study-card-prompt">
                <span className="study-lang-label">
                  {direction === 'pt-en' ? 'Portuguese' : 'English'}
                </span>
                <div className="study-main-word">
                  {direction === 'pt-en' ? currentCard.pt : currentCard.en}
                </div>
                {direction === 'pt-en' && speechReady && (
                  <button
                    type="button"
                    className="subtle-btn"
                    onClick={() => speakPortuguese(currentCard.pt)}
                  >
                    <Volume2 size={15} />
                    <span>Listen</span>
                  </button>
                )}
              </div>

              {revealed ? (
                <div className="study-card-answer">
                  <span className="study-lang-label">
                    {direction === 'pt-en' ? 'English' : 'Portuguese'}
                  </span>
                  <div className="study-answer-word">
                    {direction === 'pt-en' ? currentCard.en : currentCard.pt}
                    {direction === 'en-pt' && speechReady && (
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => speakPortuguese(currentCard.pt)}
                        aria-label="Listen"
                      >
                        <Volume2 size={16} />
                      </button>
                    )}
                  </div>

                  <div className="study-meta">
                    <span className="meta-pill">{currentCard.pos}</span>
                    {currentCard.lemma.toLowerCase() !==
                      currentCard.pt.toLowerCase() && (
                      <span className="meta-lemma">
                        base: {currentCard.lemma}
                      </span>
                    )}
                    {currentCard.note && (
                      <span className="meta-note">{currentCard.note}</span>
                    )}
                  </div>

                  <div className="vocab-context study-context">
                    <p className="vocab-context-pt">
                      “{currentCard.contextPt}”
                    </p>
                    <p className="vocab-context-en">{currentCard.contextEn}</p>
                  </div>

                  <div className="study-actions">
                    <button
                      type="button"
                      className="action-btn action-btn--subtle"
                      onClick={() => advanceReview(false)}
                    >
                      <RotateCcw size={15} />
                      <span>Still learning</span>
                    </button>
                    <button
                      type="button"
                      className="action-btn action-btn--saved"
                      onClick={() => advanceReview(true)}
                    >
                      <Check size={15} />
                      <span>Got it!</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="study-reveal-wrap">
                  <button
                    type="button"
                    className="action-btn action-btn--primary study-reveal-btn"
                    onClick={() => setRevealed(true)}
                  >
                    Reveal translation
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
