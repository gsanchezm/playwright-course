import { test, expect } from "@playwright/test";
import { BUG_TUNING } from "@/koatl/cartridges/fundamentos/config";
import {
  chaseDirection,
  patrolDirection,
} from "@/koatl/cartridges/fundamentos/bugs/bugMotion";
import {
  blinkVisible,
  bugTimedSignals,
  fadeAlpha,
} from "@/koatl/cartridges/fundamentos/bugs/bugTiming";

// Tiempos y movimiento de un bug (bugs/bugTiming.ts y bugs/bugMotion.ts). Todo
// son funciones puras: entran números, salen números. `now` no es un reloj, es
// un dato del caso; por eso se puede probar el milisegundo exacto en el que se
// cumple cada plazo.
//
// Los plazos salen de BUG_TUNING, los mismos datos que usa el juego.

const { revealMs, windupMs, windupBlinkMs, fadeMs } = BUG_TUNING;

// Instante en que el bug entró a su estado actual, lejos del cero.
const SINCE = 10_000;

test.describe("Tiempos del bug — fin de la pausa de lectura", () => {
  const CASES = [
    { title: "recién iluminado → sigue en pausa", elapsed: 0, expected: false },
    { title: "a mitad de la pausa → sigue en pausa", elapsed: revealMs / 2, expected: false },
    { title: "1 ms antes de cumplirse → sigue en pausa", elapsed: revealMs - 1, expected: false },
    { title: "justo al cumplirse → se acabó", elapsed: revealMs, expected: true },
    { title: "mucho después → se acabó", elapsed: revealMs * 10, expected: true },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const signals = bugTimedSignals({
        now: SINCE + testCase.elapsed,
        stateSince: SINCE,
        tuning: BUG_TUNING,
      });

      expect(signals.revealOver).toBe(testCase.expected);
    });
  }
});

test.describe("Tiempos del bug — fin del anuncio del ataque", () => {
  const CASES = [
    { title: "recién vuelto hostil → sigue anunciando", elapsed: 0, expected: false },
    { title: "1 ms antes de cumplirse → sigue anunciando", elapsed: windupMs - 1, expected: false },
    { title: "justo al cumplirse → se acabó", elapsed: windupMs, expected: true },
    { title: "mucho después → se acabó", elapsed: windupMs * 10, expected: true },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const signals = bugTimedSignals({
        now: SINCE + testCase.elapsed,
        stateSince: SINCE,
        tuning: BUG_TUNING,
      });

      expect(signals.windupOver).toBe(testCase.expected);
    });
  }
});

test.describe("Tiempos del bug — los plazos son datos", () => {
  // Con otros datos de ajuste, el mismo instante da otra respuesta: la función
  // no lleva ningún número propio.
  const AFTER_ONE_SECOND = { now: SINCE + 1000, stateSince: SINCE };
  const CASES = [
    { title: "una pausa de lectura de 3 s no se cumple al segundo", tuning: { revealMs: 3000, windupMs: 800 }, expected: { revealOver: false, windupOver: true } },
    { title: "una pausa de lectura de 1 s sí", tuning: { revealMs: 1000, windupMs: 800 }, expected: { revealOver: true, windupOver: true } },
    { title: "un anuncio de 2 s no se cumple al segundo", tuning: { revealMs: 1000, windupMs: 2000 }, expected: { revealOver: true, windupOver: false } },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(
        bugTimedSignals({ ...AFTER_ONE_SECOND, tuning: testCase.tuning }),
      ).toEqual(testCase.expected);
    });
  }
});

test.describe("Tiempos del bug — parpadeo del anuncio", () => {
  // Empieza visible y alterna cada `windupBlinkMs`: tramo par, visible; impar, no.
  const CASES = [
    { title: "al empezar → visible", elapsed: 0, expected: true },
    { title: "1 ms antes del primer cambio → visible", elapsed: windupBlinkMs - 1, expected: true },
    { title: "justo en el primer cambio → invisible", elapsed: windupBlinkMs, expected: false },
    { title: "1 ms antes del segundo cambio → invisible", elapsed: windupBlinkMs * 2 - 1, expected: false },
    { title: "justo en el segundo cambio → visible otra vez", elapsed: windupBlinkMs * 2, expected: true },
    { title: "en el tercer tramo → invisible", elapsed: windupBlinkMs * 3, expected: false },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(blinkVisible(testCase.elapsed, windupBlinkMs)).toBe(
        testCase.expected,
      );
    });
  }
});

test.describe("Tiempos del bug — desvanecerse al quedar resuelto", () => {
  const CASES = [
    { title: "recién resuelto → opaco", elapsed: 0, expected: 1 },
    { title: "a la mitad → medio transparente", elapsed: fadeMs / 2, expected: 0.5 },
    { title: "justo al cumplirse → invisible", elapsed: fadeMs, expected: 0 },
    { title: "mucho después → sigue invisible, no negativo", elapsed: fadeMs * 10, expected: 0 },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(fadeAlpha(testCase.elapsed, fadeMs)).toBeCloseTo(testCase.expected);
    });
  }
});

test.describe("Movimiento del bug — patrulla", () => {
  // Recorre su rango de un extremo a otro; al llegar a uno, da la vuelta.
  const RANGE = { from: 100, to: 160 };
  const CASES = [
    { title: "en medio, yendo a la derecha → sigue a la derecha", x: 130, direction: 1, expected: 1 },
    { title: "en medio, yendo a la izquierda → sigue a la izquierda", x: 130, direction: -1, expected: -1 },
    { title: "llega al extremo derecho → da la vuelta", x: 160, direction: 1, expected: -1 },
    { title: "se pasó del extremo derecho → vuelve", x: 163, direction: 1, expected: -1 },
    { title: "llega al extremo izquierdo → da la vuelta", x: 100, direction: -1, expected: 1 },
    { title: "se pasó del extremo izquierdo → vuelve", x: 97, direction: -1, expected: 1 },
    // Tras perseguir puede quedar fuera de su rango: al reiniciarse vuelve a él.
    { title: "a la izquierda de su rango, yendo a la derecha → sigue hasta entrar", x: 40, direction: 1, expected: 1 },
    { title: "a la derecha de su rango, yendo a la izquierda → sigue hasta entrar", x: 300, direction: -1, expected: -1 },
  ] as const;

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(patrolDirection(testCase.x, testCase.direction, RANGE)).toBe(
        testCase.expected,
      );
    });
  }
});

test.describe("Movimiento del bug — persecución", () => {
  // Va hacia el héroe en horizontal. Cuando ya lo tiene al alcance se queda
  // quieto: sin ese margen iría y vendría un píxel en cada cuadro.
  const REACH = 2;
  const CASES = [
    { title: "el héroe está a la derecha → a la derecha", x: 100, heroX: 180, expected: 1 },
    { title: "el héroe está a la izquierda → a la izquierda", x: 100, heroX: 20, expected: -1 },
    { title: "justo encima del héroe → quieto", x: 100, heroX: 100, expected: 0 },
    { title: "en el borde del alcance, por la derecha → quieto", x: 100, heroX: 100 + REACH, expected: 0 },
    { title: "en el borde del alcance, por la izquierda → quieto", x: 100, heroX: 100 - REACH, expected: 0 },
    { title: "1 px fuera del alcance, por la derecha → a la derecha", x: 100, heroX: 100 + REACH + 1, expected: 1 },
    { title: "1 px fuera del alcance, por la izquierda → a la izquierda", x: 100, heroX: 100 - REACH - 1, expected: -1 },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(chaseDirection(testCase.x, testCase.heroX, REACH)).toBe(
        testCase.expected,
      );
    });
  }
});
