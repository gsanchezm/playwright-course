import { test, expect } from "@playwright/test";
import { countWords } from "@/koatl/content/words";

// Contar palabras (content/words.ts). La pausa de lectura de un bug depende de
// cuántas palabras tiene su afirmación: una frase de quince palabras necesita
// más tiempo que una de ocho. Una palabra es un trozo de texto entre espacios
// que lleva al menos una letra o un número.

test.describe("Contar palabras", () => {
  const CASES = [
    { title: "un texto vacío → 0", text: "", expected: 0 },
    { title: "solo espacios → 0", text: "   ", expected: 0 },
    { title: "una palabra → 1", text: "defecto", expected: 1 },
    { title: "palabras separadas por un espacio", text: "el software no tiene defectos", expected: 5 },
    // La coma y el punto van pegados a su palabra: no suman.
    { title: "los signos pegados a una palabra no cuentan aparte", text: "Si pasan, no hay defectos.", expected: 5 },
    { title: "espacios de más al principio, en medio y al final", text: "  dos   palabras  ", expected: 2 },
    { title: "un salto de línea o un tabulador también separan", text: "una\ndos\ttres", expected: 3 },
    // Una raya entre espacios es un trozo de texto, pero nadie la lee como palabra.
    { title: "un signo suelto no es una palabra", text: "verdad — o mito", expected: 3 },
    { title: "un número cuenta como palabra", text: "los 7 principios", expected: 3 },
    { title: "los signos de apertura (¿ ¡) tampoco cuentan aparte", text: "¿Más pequeño?", expected: 2 },
    // En portugués, «é» es una palabra entera: una letra con acento es una letra.
    { title: "una palabra de una sola letra con acento también cuenta", text: "ele é bom", expected: 3 },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(countWords(testCase.text)).toBe(testCase.expected);
    });
  }
});
