import type { Book } from '../types';
import { carochinhaBook } from './books/carochinhaBook';
import { lobatoBook } from './books/lobatoBook';
import { javanesBook } from './books/javanesBook';
import { cartomanteBook } from './books/cartomanteBook';
import { missaDoGaloBook } from './books/missaDoGaloBook';
import { arturAzevedoBook } from './books/arturAzevedoBook';

export const libraryBooks: Book[] = [
  carochinhaBook,
  lobatoBook,
  javanesBook,
  cartomanteBook,
  missaDoGaloBook,
  arturAzevedoBook,
];

export function countBookWords(book: Book): number {
  return book.chapters.reduce(
    (sum, ch) =>
      sum +
      ch.paragraphs.reduce(
        (pSum, p) =>
          pSum + p.sentences.reduce((sSum, s) => sSum + s.tokens.length, 0),
        0,
      ),
    0,
  );
}
