// Cuántas palabras tiene un texto. Función pura y sin imports: la cargan por
// igual el juego (la pausa de lectura de una afirmación depende de cuántas
// palabras tiene) y los tests.

// Un trozo de texto es una palabra si lleva al menos una letra o un número, en
// cualquier alfabeto. Una raya o un signo sueltos entre espacios no lo son.
const HAS_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/**
 * Cuántas palabras tiene un texto: los trozos que separa el espacio en blanco
 * (también saltos de línea y tabuladores). Los signos pegados a una palabra,
 * como la coma o el punto, van con ella.
 */
export function countWords(text: string): number {
  return text.split(/\s+/).filter((piece) => HAS_LETTER_OR_DIGIT.test(piece))
    .length;
}
