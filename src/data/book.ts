import type { Book } from '../types';
import { carochinhaChapter } from './chapters/carochinha';
import { cigarraChapter, leaoChapter, lebreChapter, raposaChapter } from './chapters/fables';

export const starterBook: Book = {
  id: 'contos-da-carochinha',
  titlePt: 'Contos da Carochinha & Fábulas',
  titleEn: 'Tales of Little Beetle & Classic Fables',
  author: 'Figueiredo Pimentel & Esopo (Domínio Público)',
  year: '1894 / Classic',
  description:
    'Beginner-friendly Brazilian Portuguese folk tales and classic public domain fables. Tap any word to flip it into English, or flip whole sentences to check your understanding.',
  chapters: [
    carochinhaChapter,
    cigarraChapter,
    raposaChapter,
    leaoChapter,
    lebreChapter,
  ],
};
