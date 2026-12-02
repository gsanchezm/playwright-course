import { test, expect } from "@playwright/test";
import { boxAround, boxesOverlap, type Box } from "@/koatl/engine/boxes";

// Cajas (engine/boxes.ts): la geometría con la que el juego decide si el haz
// toca a un bug, si un bug toca al héroe o si el héroe pisa una escama. Son
// rectángulos alineados con los ejes y una función pura.

/** Caja de 10×10 con su esquina superior izquierda en (x, y). */
const square = (x: number, y: number): Box => boxAround(x + 5, y + 5, 10, 10);

const TARGET = square(100, 100);

test.describe("Cajas — construir una caja desde su centro", () => {
  test("los bordes quedan a media medida del centro", () => {
    expect(boxAround(50, 20, 28, 10)).toEqual({
      left: 36,
      right: 64,
      top: 15,
      bottom: 25,
    });
  });
});

test.describe("Cajas — cuándo se tocan dos cajas", () => {
  // Tocarse es compartir área. Dos cajas que solo comparten un borde están
  // pegadas, no encimadas: no cuenta.
  const CASES = [
    { title: "la misma caja → sí", other: square(100, 100), expected: true },
    { title: "una dentro de otra → sí", other: boxAround(105, 105, 2, 2), expected: true },
    { title: "encimadas por una esquina → sí", other: square(109, 109), expected: true },
    { title: "encimadas 1 px por la derecha → sí", other: square(109, 100), expected: true },
    { title: "pegadas por la derecha, sin encimarse → no", other: square(110, 100), expected: false },
    { title: "pegadas por la izquierda → no", other: square(90, 100), expected: false },
    { title: "pegadas por abajo → no", other: square(100, 110), expected: false },
    { title: "pegadas por arriba → no", other: square(100, 90), expected: false },
    { title: "a la misma altura pero lejos → no", other: square(200, 100), expected: false },
    { title: "en la misma columna pero lejos → no", other: square(100, 200), expected: false },
    // El caso de una plataforma: el bug está justo encima o debajo del haz.
    { title: "se cruzan en X pero no en Y → no", other: square(105, 80), expected: false },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(boxesOverlap(TARGET, testCase.other)).toBe(testCase.expected);
    });

    test(`${testCase.title} (en el otro orden)`, () => {
      expect(boxesOverlap(testCase.other, TARGET)).toBe(testCase.expected);
    });
  }
});
