import type { Paragraph, Sentence, WordToken } from '../types';

export type RawToken = [
  rawPt: string,
  en: string,
  lemma?: string,
  pos?: string,
  note?: string,
];

const TOKEN_REGEX = /^([^\p{L}\p{N}]*)([\p{L}\p{N}]+(?:[-'][\p{L}\p{N}]+)*)([^\p{L}\p{N}]*)$/u;

export function buildToken(id: string, raw: RawToken): WordToken {
  const [rawPt, en, lemma, pos = 'word', note] = raw;
  const match = rawPt.match(TOKEN_REGEX);

  if (!match) {
    return {
      id,
      pt: rawPt,
      en,
      lemma: lemma ?? rawPt.toLowerCase(),
      pos,
      note,
    };
  }

  const [, lead, pt, trail] = match;
  return {
    id,
    pt,
    en,
    lemma: lemma ?? pt.toLowerCase(),
    pos,
    note,
    lead: lead || undefined,
    trail: trail || undefined,
  };
}

export function sentence(
  id: string,
  en: string,
  tokens: RawToken[],
): Sentence {
  return {
    id,
    en,
    tokens: tokens.map((raw, idx) => buildToken(`${id}-w${idx}`, raw)),
  };
}

export function paragraph(id: string, sentences: Sentence[]): Paragraph {
  return { id, sentences };
}

export function sentenceToPtText(s: Sentence): string {
  return s.tokens
    .map((t) => `${t.lead ?? ''}${t.pt}${t.trail ?? ''}`)
    .join(' ');
}
