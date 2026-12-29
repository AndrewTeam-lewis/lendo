import { BookmarkCheck, BookmarkPlus, Languages, Volume2, X } from 'lucide-react';
import type { Sentence, WordToken } from '../types';
import { isSpeechSupported, speakPortuguese } from '../utils/speech';

interface WordInspectorBarProps {
  token: WordToken;
  sentence: Sentence;
  isWordFlipped: boolean;
  isSentenceFlipped: boolean;
  isSaved: boolean;
  onToggleSave: () => void;
  onToggleWord: () => void;
  onToggleSentence: () => void;
  onClose: () => void;
}

export function WordInspectorBar({
  token,
  isWordFlipped,
  isSentenceFlipped,
  isSaved,
  onToggleSave,
  onToggleWord,
  onToggleSentence,
  onClose,
}: WordInspectorBarProps) {
  const speechReady = isSpeechSupported();

  return (
    <aside
      className="inspector-dock"
      aria-label="Selected word details"
      role="region"
    >
      <div className="inspector-inner">
        <div className="inspector-main">
          <div className="inspector-pair">
            <span className="inspector-pt">{token.pt}</span>
            <span className="inspector-arrow" aria-hidden="true">
              →
            </span>
            <span className="inspector-en">{token.en}</span>
            {speechReady && (
              <button
                type="button"
                className="icon-btn"
                onClick={() => speakPortuguese(token.pt)}
                title="Listen to Portuguese pronunciation"
                aria-label={`Pronounce ${token.pt}`}
              >
                <Volume2 size={16} />
              </button>
            )}
          </div>

          <div className="inspector-meta">
            <span className="meta-pill">{token.pos}</span>
            {token.lemma.toLowerCase() !== token.pt.toLowerCase() && (
              <span className="meta-lemma">base: {token.lemma}</span>
            )}
            {token.note && <span className="meta-note">{token.note}</span>}
          </div>
        </div>

        <div className="inspector-actions">
          <button
            type="button"
            className={`action-btn ${isSaved ? 'action-btn--saved' : 'action-btn--primary'}`}
            onClick={onToggleSave}
          >
            {isSaved ? <BookmarkCheck size={16} /> : <BookmarkPlus size={16} />}
            <span>{isSaved ? 'Saved' : 'Save to vocab'}</span>
          </button>

          <button
            type="button"
            className="action-btn action-btn--subtle"
            onClick={onToggleSentence}
            title="Toggle English translation for this whole sentence"
          >
            <Languages size={16} />
            <span>{isSentenceFlipped ? 'Sentence: PT' : 'Flip sentence'}</span>
          </button>

          <button
            type="button"
            className="action-btn action-btn--ghost"
            onClick={onToggleWord}
            title="Flip this word between Portuguese and English"
          >
            {isWordFlipped ? 'Show PT' : 'Show EN'}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close word bar"
            title="Close"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
