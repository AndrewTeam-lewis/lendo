export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function pickPortugueseVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const exactPtBr = voices.find((v) =>
    v.lang.toLowerCase().replace('_', '-') === 'pt-br',
  );
  if (exactPtBr) return exactPtBr;

  const anyPt = voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
  return anyPt ?? null;
}

export function speakPortuguese(text: string, rate = 0.92): void {
  if (!isSpeechSupported()) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.rate = rate;

  const voice = pickPortugueseVoice();
  if (voice) {
    utterance.voice = voice;
  }

  window.speechSynthesis.speak(utterance);
}
