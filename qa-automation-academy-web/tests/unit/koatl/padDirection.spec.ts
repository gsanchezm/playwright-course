import { test, expect } from "@playwright/test";
import { MOVE_DEAD_ZONE_PX, directionAt } from "@/koatl/ui/padDirection";

// Zona de dirección del pad: de "a cuántos píxeles del centro está el dedo" a
// una acción. Es una función pura, así que los bordes de la franja muerta se
// prueban con números exactos, sin dedos ni pantalla. Que el dedo de verdad
// mueva al héroe es cosa de los e2e (tests/e2e/koatl.spec.ts, "pad táctil").

test.describe("Pad — dirección según la posición del dedo", () => {
  const EDGE = MOVE_DEAD_ZONE_PX;

  const CASES = [
    { title: "lejos a la izquierda del centro → left", offset: -40, expected: "left" },
    { title: "un píxel fuera de la franja muerta, a la izquierda → left", offset: -(EDGE + 1), expected: "left" },
    { title: "justo en el borde izquierdo de la franja muerta → ninguna", offset: -EDGE, expected: undefined },
    { title: "en el centro exacto → ninguna", offset: 0, expected: undefined },
    { title: "justo en el borde derecho de la franja muerta → ninguna", offset: EDGE, expected: undefined },
    { title: "un píxel fuera de la franja muerta, a la derecha → right", offset: EDGE + 1, expected: "right" },
    { title: "lejos a la derecha del centro → right", offset: 40, expected: "right" },
    // La posición de un dedo no siempre es un número entero de píxeles.
    { title: "medio píxel fuera de la franja muerta → right", offset: EDGE + 0.5, expected: "right" },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(directionAt(testCase.offset)).toBe(testCase.expected);
    });
  }
});

test.describe("Pad — la franja muerta es un dato", () => {
  const CASES = [
    { title: "sin franja muerta, un píxel ya decide", offset: 1, deadZone: 0, expected: "right" },
    { title: "sin franja muerta, el centro exacto sigue sin decidir", offset: 0, deadZone: 0, expected: undefined },
    { title: "con una franja más ancha, lo que antes decidía ya no", offset: 10, deadZone: 20, expected: undefined },
    { title: "con una franja más ancha, fuera de ella sí decide", offset: -21, deadZone: 20, expected: "left" },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(directionAt(testCase.offset, testCase.deadZone)).toBe(
        testCase.expected,
      );
    });
  }
});
