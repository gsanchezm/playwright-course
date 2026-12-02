import { test, expect } from "@playwright/test";
import { KEY_BINDINGS, keyCapFor } from "@/koatl/engine/input";

// La pista inicial de la zona de texto nombra la tecla de atacar. Ese nombre no
// se escribe a mano en el texto: sale de la tabla de teclas (KEY_BINDINGS), así
// que si mañana se ataca con otra tecla, la pista lo dice sola.

test.describe("Teclado — cómo se le nombra una tecla a quien juega", () => {
  const CASES = [
    // De una tecla de letra se dice la letra: "KeyJ" es la J.
    { title: "atacar → J", action: "attack", expected: "J" },
    // De las demás, su nombre tal cual.
    { title: "saltar → Space", action: "jump", expected: "Space" },
    { title: "ir a la izquierda → ArrowLeft", action: "left", expected: "ArrowLeft" },
  ] as const;

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(keyCapFor(testCase.action)).toBe(testCase.expected);
    });
  }

  // De los alias de una acción (J y X atacan), se nombra el primero de la tabla.
  test("la tecla que se nombra para atacar ataca de verdad", () => {
    expect(KEY_BINDINGS.get(`Key${keyCapFor("attack")}`)).toBe("attack");
  });
});
