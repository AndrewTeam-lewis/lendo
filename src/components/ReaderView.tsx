import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Languages,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { Chapter, SavedVocabItem, Sentence, WordToken } from '../types';
import { sentenceToPtText } from '../data/helpers';
import { isSpeechSupported, speakPortuguese } from '../utils/speech';
import { makeVocabKey } from '../utils/storage';
import { WordInspectorBar } from './WordInspectorBar';

export type TapMode = 'word' | 'sentence';

interface ReaderViewProps {
  bookTitlePt: string;
  bookAuthor: string;
  chapters: Chapter[];
  activeChapter: Chapter;
  completedChapters: string[];
  vocabKeys: Set<string>;
  onOpenLibrary: () => void;
  onSelectChapter: (chapterId: string) => void;
  onToggleChapterComplete: (chapterId: string) => void;
  onToggleSaveWord: (item: Omit<SavedVocabItem, 'addedAt' | 'mastered'>) => void;
}

export function ReaderView({
  bookTitlePt,
  bookAuthor,
  chapters,
  activeChapter,
  completedChapters,
  vocabKeys,
  onOpenLibrary,
  onSelectChapter,
  onToggleChapterComplete,
  onToggleSaveWord,
}: ReaderViewProps) {
  const [tapMode, setTapMode] = useState<TapMode>('word');
  const [flippedWords, setFlippedWords] = useState<Set<string>>(() => new Set());
  const [flippedSentences, setFlippedSentences] = useState<Set<string>>(
    () => new Set(),
  );
  const [selected, setSelected] = useState<{
    token: WordToken;
    sentence: Sentence;
  } | null>(null);

  // Reset transient flips when switching chapters
  useEffect(() => {
    setFlippedWords(new Set());
    setFlippedSentences(new Set());
    setSelected(null);
  }, [activeChapter.id]);

  const chapterIndex = chapters.findIndex((c) => c.id === activeChapter.id);
  const prevChapter = chapterIndex > 0 ? chapters[chapterIndex - 1] : null;
  const nextChapter =
    chapterIndex < chapters.length - 1 ? chapters[chapterIndex + 1] : null;
  const isCompleted = completedChapters.includes(activeChapter.id);

  const flippedCount = flippedWords.size + flippedSentences.size;
  const speechReady = isSpeechSupported();

  const totalWords = useMemo(
    () =>
      activeChapter.paragraphs.reduce(
        (sum, p) =>
          sum + p.sentences.reduce((sSum, s) => sSum + s.tokens.length, 0),
        0,
      ),
    [activeChapter],
  );

  function toggleWord(token: WordToken, sentence: Sentence) {
    if (tapMode === 'sentence') {
      toggleSentence(sentence.id);
      return;
    }

    setFlippedWords((prev) => {
      const next = new Set(prev);
      if (next.has(token.id)) {
        next.delete(token.id);
      } else {
        next.add(token.id);
      }
      return next;
    });
    setSelected({ token, sentence });
  }

  function toggleSentence(sentenceId: string) {
    setFlippedSentences((prev) => {
      const next = new Set(prev);
      if (next.has(sentenceId)) {
        next.delete(sentenceId);
      } else {
        next.add(sentenceId);
      }
      return next;
    });
  }

  function resetFlips() {
    setFlippedWords(new Set());
    setFlippedSentences(new Set());
    setSelected(null);
  }

  function handleSaveSelected() {
    if (!selected) return;
    const { token, sentence } = selected;
    const key = makeVocabKey(token.lemma, token.en);
    onToggleSaveWord({
      key,
      pt: token.pt,
      en: token.en,
      lemma: token.lemma,
      pos: token.pos,
      note: token.note,
      contextPt: sentenceToPtText(sentence),
      contextEn: sentence.en,
      bookTitlePt,
      chapterTitlePt: activeChapter.titlePt,
    });
  }

  function speakChapter() {
    const fullPt = activeChapter.paragraphs
      .map((p) => p.sentences.map(sentenceToPtText).join(' '))
      .join('\n\n');
    speakPortuguese(fullPt, 0.9);
  }

  return (
    <div className={`reader-shell ${selected ? 'reader-shell--with-dock' : ''}`}>
      {/* Active book breadcrumb */}
      <div className="reader-bookbar">
        <button
          type="button"
          className="bookbar-back"
          onClick={onOpenLibrary}
        >
          <ChevronLeft size={15} />
          <span>All books</span>
        </button>
        <span className="bookbar-title">
          {bookTitlePt} · <span className="bookbar-author">{bookAuthor}</span>
        </span>
      </div>

      {/* Chapter strip */}
      <nav className="chapter-strip" aria-label="Chapters">
        {chapters.map((chapter) => {
          const active = chapter.id === activeChapter.id;
          const done = completedChapters.includes(chapter.id);
          return (
            <button
              key={chapter.id}
              type="button"
              className={`chapter-pill ${active ? 'chapter-pill--active' : ''} ${
                done ? 'chapter-pill--done' : ''
              }`}
              onClick={() => onSelectChapter(chapter.id)}
            >
              <span className="chapter-pill-num">{chapter.number}</span>
              <span className="chapter-pill-title">{chapter.titlePt}</span>
              {done && <CheckCircle2 size={14} className="chapter-pill-check" />}
            </button>
          );
        })}
      </nav>

      {/* Book Page */}
      <article className="book-page">
        <header className="chapter-header">
          <div className="chapter-kicker">
            <span>Chapter {activeChapter.number}</span>
            <span aria-hidden="true">·</span>
            <span>{activeChapter.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span>{totalWords} words</span>
          </div>

          <h1 className="chapter-title-pt">{activeChapter.titlePt}</h1>
          <p className="chapter-title-en">{activeChapter.titleEn}</p>

          <div className="reader-controls">
            <div
              className="segmented"
              role="group"
              aria-label="Tap translation mode"
            >
              <button
                type="button"
                className={`segmented-btn ${
                  tapMode === 'word' ? 'segmented-btn--active' : ''
                }`}
                onClick={() => setTapMode('word')}
              >
                Tap: Word
              </button>
              <button
                type="button"
                className={`segmented-btn ${
                  tapMode === 'sentence' ? 'segmented-btn--active' : ''
                }`}
                onClick={() => setTapMode('sentence')}
              >
                Tap: Sentence
              </button>
            </div>

            <div className="reader-controls-right">
              {speechReady && (
                <button
                  type="button"
                  className="subtle-btn"
                  onClick={speakChapter}
                  title="Read chapter aloud in Brazilian Portuguese"
                >
                  <Volume2 size={15} />
                  <span>Read aloud</span>
                </button>
              )}

              {flippedCount > 0 && (
                <button
                  type="button"
                  className="subtle-btn"
                  onClick={resetFlips}
                  title="Flip all revealed words and sentences back to Portuguese"
                >
                  <RotateCcw size={15} />
                  <span>Reset ({flippedCount})</span>
                </button>
              )}
            </div>
          </div>

          <p className="reader-hint">
            {tapMode === 'word'
              ? 'Tap any word to flip it into English. Use the small EN button after a sentence to translate the whole sentence.'
              : 'Sentence mode active — tap anywhere on a sentence to flip the entire sentence into English.'}
          </p>
        </header>

        <div className="book-body">
          {activeChapter.paragraphs.map((paragraph) => (
            <p key={paragraph.id} className="book-paragraph">
              {paragraph.sentences.map((sentence) => {
                const isSentenceFlipped = flippedSentences.has(sentence.id);

                if (isSentenceFlipped) {
                  return (
                    <span
                      key={sentence.id}
                      className="sentence sentence--flipped"
                    >
                      <button
                        type="button"
                        className="sentence-en-btn"
                        onClick={() => toggleSentence(sentence.id)}
                        title="Tap to flip back to Portuguese"
                      >
                        {sentence.en}
                      </button>
                      <button
                        type="button"
                        className="sentence-toggle sentence-toggle--active"
                        onClick={() => toggleSentence(sentence.id)}
                        title="Show Portuguese sentence"
                        aria-label="Show Portuguese sentence"
                      >
                        PT
                      </button>{' '}
                    </span>
                  );
                }

                return (
                  <span
                    key={sentence.id}
                    className={`sentence ${
                      tapMode === 'sentence' ? 'sentence--tap-whole' : ''
                    }`}
                  >
                    {sentence.tokens.map((token, idx) => {
                      const isFlipped = flippedWords.has(token.id);
                      const isSelected = selected?.token.id === token.id;
                      const isSaved = vocabKeys.has(
                        makeVocabKey(token.lemma, token.en),
                      );
                      const isLast = idx === sentence.tokens.length - 1;

                      return (
                        <span key={token.id} className="token-unit">
                          {token.lead && (
                            <span className="token-punct">{token.lead}</span>
                          )}
                          <button
                            type="button"
                            className={[
                              'word-btn',
                              isFlipped ? 'word-btn--flipped' : '',
                              isSelected ? 'word-btn--selected' : '',
                              isSaved ? 'word-btn--saved' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                            onClick={() => toggleWord(token, sentence)}
                            aria-pressed={isFlipped}
                            title={
                              tapMode === 'sentence'
                                ? 'Tap to translate sentence'
                                : isFlipped
                                  ? `${token.pt} — tap to flip back to Portuguese`
                                  : 'Tap to reveal English'
                            }
                          >
                            {isFlipped ? token.en : token.pt}
                          </button>
                          {token.trail && (
                            <span className="token-punct">{token.trail}</span>
                          )}
                          {!isLast ? ' ' : ''}
                        </span>
                      );
                    })}
                    <button
                      type="button"
                      className="sentence-toggle"
                      onClick={() => toggleSentence(sentence.id)}
                      title="Translate full sentence to English"
                      aria-label="Translate full sentence to English"
                    >
                      <Languages size={12} />
                      <span>EN</span>
                    </button>{' '}
                  </span>
                );
              })}
            </p>
          ))}
        </div>

        <footer className="chapter-footer">
          <div className="chapter-footer-actions">
            <button
              type="button"
              className={`complete-btn ${isCompleted ? 'complete-btn--done' : ''}`}
              onClick={() => onToggleChapterComplete(activeChapter.id)}
            >
              <CheckCircle2 size={17} />
              <span>
                {isCompleted ? 'Chapter completed' : 'Mark chapter as read'}
              </span>
            </button>

            <div className="chapter-nav">
              <button
                type="button"
                className="subtle-btn"
                disabled={!prevChapter}
                onClick={() => prevChapter && onSelectChapter(prevChapter.id)}
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>
              <button
                type="button"
                className="subtle-btn"
                disabled={!nextChapter}
                onClick={() => nextChapter && onSelectChapter(nextChapter.id)}
              >
                <span>Next story</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <p className="source-note">{activeChapter.sourceNote}</p>
        </footer>
      </article>

      {selected && (
        <WordInspectorBar
          token={selected.token}
          sentence={selected.sentence}
          isWordFlipped={flippedWords.has(selected.token.id)}
          isSentenceFlipped={flippedSentences.has(selected.sentence.id)}
          isSaved={vocabKeys.has(
            makeVocabKey(selected.token.lemma, selected.token.en),
          )}
          onToggleSave={handleSaveSelected}
          onToggleWord={() => toggleWord(selected.token, selected.sentence)}
          onToggleSentence={() => toggleSentence(selected.sentence.id)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
