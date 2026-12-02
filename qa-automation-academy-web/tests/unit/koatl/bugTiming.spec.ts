import { test, expect } from "@playwright/test";
import { BUG_TUNING } from "@/koatl/cartridges/fundamentos/config";
import {
  chaseDirection,
  patrolDirection,
} from "@/koatl/cartridges/fundamentos/bugs/bugMotion";
import {
  blinkVisible,
  bugTimedSignals,
  bugTimeWindows,
  fadeAlpha,
  revealPauseMs,
} from "@/koatl/cartridges/fundamentos/bugs/bugTiming";

// Tiempos y movimiento de un bug (bugs/bugTiming.ts y bugs/bugMotion.ts). Todo
// son funciones puras: entran números, salen números. `now` no es un reloj, es
// un dato del caso; por eso se puede probar el milisegundo exacto en el que se
// cumple cada plazo.
//
// Los plazos salen de BUG_TUNING, los mismos datos que usa el juego. La pausa
// de lectura no es la misma para todos los bugs: depende de cuántas palabras
// tiene la afirmación de cada uno. Aquí, un bug con una afirmación de diez.

const WINDOWS = bugTimeWindows(10, BUG_TUNING);
const { revealMs, revealLockMs, windupMs } = WINDOWS;
const { windupBlinkMs, fadeMs } = BUG_TUNING;

// Instante en que el bug entró a su estado actual, lejos del cero.
const SINCE = 10_000;

/** Las señales del bug cuando lleva `elapsed` ms en su estado. */
const signalsAfter = (elapsed: number) =>
  bugTimedSignals({ now: SINCE + elapsed, stateSince: SINCE, windows: WINDOWS });

test.describe("Tiempos del bug — los plazos de cada bug", () => {
  // Los que aprobó el instructor: 350 ms por palabra, entre 3 y 6 s, con un
  // primer segundo en el que los golpes no cuentan.
  const TUNING = {
    revealMsPerWord: 350,
    revealMinMs: 3000,
    revealMaxMs: 6000,
    revealLockMs: 1000,
    windupMs: 800,
  };

  const CASES = [
    { title: "una afirmación de 10 palabras: 3500 ms de pausa de lectura", words: 10, expected: { revealMs: 3500, revealLockMs: 1000, windupMs: 800 } },
    // Dos bugs de la misma sala no esperan lo mismo: cada uno, lo que pide su texto.
    { title: "una de 15 palabras espera más: 5250 ms", words: 15, expected: { revealMs: 5250, revealLockMs: 1000, windupMs: 800 } },
    { title: "una muy corta se queda en el mínimo", words: 4, expected: { revealMs: 3000, revealLockMs: 1000, windupMs: 800 } },
    { title: "una muy larga se queda en el máximo", words: 25, expected: { revealMs: 6000, revealLockMs: 1000, windupMs: 800 } },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(bugTimeWindows(testCase.words, TUNING)).toEqual(testCase.expected);
    });
  }

  // Lo único que cambia de un bug a otro es la pausa de lectura.
  test("el tramo protegido y el anuncio del ataque son los del ajuste, tal cual", () => {
    expect(
      bugTimeWindows(10, { ...TUNING, revealLockMs: 700, windupMs: 1200 }),
    ).toEqual({ revealMs: 3500, revealLockMs: 700, windupMs: 1200 });
  });
});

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
      expect(signalsAfter(testCase.elapsed).revealOver).toBe(testCase.expected);
    });
  }
});

test.describe("Tiempos del bug — el tramo de la pausa en que los golpes se ignoran", () => {
  // Al principio de la pausa de lectura, iluminar al bug otra vez no hace nada.
  // Cuando pasa ese tramo, un golpe ya adelanta el veredicto.
  const CASES = [
    { title: "recién iluminado → los golpes todavía se ignoran", elapsed: 0, expected: false },
    { title: "1 ms antes de cumplirse → todavía se ignoran", elapsed: revealLockMs - 1, expected: false },
    { title: "justo al cumplirse → un golpe ya cuenta", elapsed: revealLockMs, expected: true },
    { title: "durante el resto de la pausa → un golpe cuenta", elapsed: revealMs - 1, expected: true },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(signalsAfter(testCase.elapsed).revealLockOver).toBe(
        testCase.expected,
      );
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
      expect(signalsAfter(testCase.elapsed).windupOver).toBe(testCase.expected);
    });
  }
});

test.describe("Tiempos del bug — los plazos son datos", () => {
  // Con otros plazos, el mismo instante da otra respuesta: la función no lleva
  // ningún número propio.
  const AFTER_ONE_SECOND = { now: SINCE + 1000, stateSince: SINCE };
  const CASES = [
    { title: "una pausa de lectura de 3 s no se cumple al segundo", windows: { revealMs: 3000, revealLockMs: 1000, windupMs: 800 }, expected: { revealOver: false, revealLockOver: true, windupOver: true } },
    { title: "una pausa de lectura de 1 s sí", windows: { revealMs: 1000, revealLockMs: 1000, windupMs: 800 }, expected: { revealOver: true, revealLockOver: true, windupOver: true } },
    { title: "un tramo protegido de 2 s no se cumple al segundo", windows: { revealMs: 3000, revealLockMs: 2000, windupMs: 800 }, expected: { revealOver: false, revealLockOver: false, windupOver: true } },
    { title: "un anuncio de 2 s no se cumple al segundo", windows: { revealMs: 1000, revealLockMs: 1000, windupMs: 2000 }, expected: { revealOver: true, revealLockOver: true, windupOver: false } },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(
        bugTimedSignals({ ...AFTER_ONE_SECOND, windows: testCase.windows }),
      ).toEqual(testCase.expected);
    });
  }
});

test.describe("Tiempos del bug — la pausa de lectura depende del texto", () => {
  // Leer lleva más tiempo cuantas más palabras hay. La pausa dura tantos
  // milisegundos por palabra, con un mínimo (hasta la frase más corta se queda
  // un momento a la vista) y un máximo (una frase larga no detiene el juego
  // sin fin). Los tres valores son datos; aquí, los que aprobó el instructor.
  const PACE = { revealMsPerWord: 350, revealMinMs: 3000, revealMaxMs: 6000 };

  const CASES = [
    { title: "un texto sin palabras → el mínimo", words: 0, expected: 3000 },
    { title: "una palabra → el mínimo", words: 1, expected: 3000 },
    { title: "8 palabras serían 2800 ms → el mínimo", words: 8, expected: 3000 },
    { title: "9 palabras → 3150 ms: ya manda la cuenta", words: 9, expected: 3150 },
    { title: "10 palabras → 3500 ms", words: 10, expected: 3500 },
    { title: "15 palabras → 5250 ms", words: 15, expected: 5250 },
    { title: "17 palabras → 5950 ms: todavía por debajo del máximo", words: 17, expected: 5950 },
    { title: "18 palabras serían 6300 ms → el máximo", words: 18, expected: 6000 },
    { title: "un texto larguísimo → el máximo", words: 200, expected: 6000 },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(revealPauseMs(testCase.words, PACE)).toBe(testCase.expected);
    });
  }

  // Con otros datos, las mismas palabras dan otra pausa: la función no lleva
  // ningún número propio.
  const AS_DATA = [
    { title: "el ritmo es un dato: a 500 ms por palabra, 10 palabras son 5000 ms", words: 10, pace: { ...PACE, revealMsPerWord: 500 }, expected: 5000 },
    { title: "el mínimo es un dato: con 1000 ms, 2 palabras se quedan en 1000", words: 2, pace: { ...PACE, revealMinMs: 1000 }, expected: 1000 },
    { title: "el máximo es un dato: con 8000 ms, 30 palabras se quedan en 8000", words: 30, pace: { ...PACE, revealMaxMs: 8000 }, expected: 8000 },
    // Cuando la cuenta cae justo en un borde, vale el borde.
    { title: "la cuenta cae justo en el mínimo", words: 10, pace: { ...PACE, revealMsPerWord: 300 }, expected: 3000 },
    { title: "la cuenta cae justo en el máximo", words: 20, pace: { ...PACE, revealMsPerWord: 300 }, expected: 6000 },
  ];

  for (const testCase of AS_DATA) {
    test(testCase.title, () => {
      expect(revealPauseMs(testCase.words, testCase.pace)).toBe(testCase.expected);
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
