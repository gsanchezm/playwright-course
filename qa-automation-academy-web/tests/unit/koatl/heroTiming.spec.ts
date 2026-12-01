import { test, expect } from "@playwright/test";
import { HERO_TUNING } from "@/koatl/cartridges/fundamentos/config";
import {
  NEVER,
  timedSignals,
  type HeroInstants,
} from "@/koatl/cartridges/fundamentos/hero/heroTiming";

// Ventanas de tiempo del héroe (hero/heroTiming.ts). Cuatro cosas del juego
// dependen de "hace cuánto que…":
//
//   buffer de salto   se pidió saltar un poco ANTES de tocar el suelo;
//   coyote time       se pide saltar un poco DESPUÉS de salir de un borde;
//   enfriamiento      tiempo mínimo entre el inicio de un ataque y el siguiente;
//   duración del haz  cuánto dura encendido el ataque.
//
// timedSignals es una función pura: entran el instante actual, los instantes
// que el héroe recuerda y los datos de ajuste; salen las señales. Aquí no hay
// reloj: `now` es un número, y por eso se puede probar el milisegundo exacto en
// el que cada ventana se cierra, algo que un test con navegador no puede fijar.
//
// Los bordes salen de HERO_TUNING, los mismos datos que usa el juego: si
// mañana el buffer pasa de 90 a 120 ms, estas filas siguen probando el borde.

const { coyoteMs, jumpBufferMs, attackCooldownMs, beamDurationMs } = HERO_TUNING;

// Un instante cualquiera del reloj del juego, lejos del cero.
const NOW = 10_000;

/** Los instantes del caso; lo que no se menciona, todavía no ha pasado nunca. */
const instants = (known: Partial<HeroInstants>): HeroInstants => ({
  groundedAt: NEVER,
  jumpPressedAt: NEVER,
  attackStartedAt: NEVER,
  ...known,
});

test.describe("Tiempos del héroe — salto pedido (buffer y coyote time)", () => {
  const CASES = [
    { title: "en el suelo y sin pedir salto → no", known: { groundedAt: NOW }, expected: false },
    { title: "salto pedido en este cuadro, con suelo en este cuadro → sí", known: { groundedAt: NOW, jumpPressedAt: NOW }, expected: true },
    { title: "salto pedido pero nunca hubo suelo → no", known: { jumpPressedAt: NOW }, expected: false },

    // --- Buffer: el salto se pidió antes de aterrizar; el suelo es de ahora.
    { title: "buffer: pedido a mitad de la ventana → sí", known: { groundedAt: NOW, jumpPressedAt: NOW - jumpBufferMs / 2 }, expected: true },
    { title: "buffer: pedido justo en el borde de la ventana → sí", known: { groundedAt: NOW, jumpPressedAt: NOW - jumpBufferMs }, expected: true },
    { title: "buffer: pedido 1 ms antes de que empiece la ventana → no", known: { groundedAt: NOW, jumpPressedAt: NOW - jumpBufferMs - 1 }, expected: false },

    // --- Coyote time: el suelo se perdió hace un momento; el salto es de ahora.
    { title: "coyote: suelo perdido a mitad de la ventana → sí", known: { groundedAt: NOW - coyoteMs / 2, jumpPressedAt: NOW }, expected: true },
    { title: "coyote: suelo perdido justo en el borde de la ventana → sí", known: { groundedAt: NOW - coyoteMs, jumpPressedAt: NOW }, expected: true },
    { title: "coyote: suelo perdido 1 ms antes de que empiece la ventana → no", known: { groundedAt: NOW - coyoteMs - 1, jumpPressedAt: NOW }, expected: false },

    // --- Las dos ventanas a la vez: hacen falta las dos.
    { title: "las dos ventanas en su borde → sí", known: { groundedAt: NOW - coyoteMs, jumpPressedAt: NOW - jumpBufferMs }, expected: true },
    { title: "buffer dentro y coyote fuera → no", known: { groundedAt: NOW - coyoteMs - 1, jumpPressedAt: NOW - jumpBufferMs }, expected: false },
    { title: "coyote dentro y buffer fuera → no", known: { groundedAt: NOW - coyoteMs, jumpPressedAt: NOW - jumpBufferMs - 1 }, expected: false },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const signals = timedSignals({
        now: NOW,
        instants: instants(testCase.known),
        tuning: HERO_TUNING,
        attackPressed: false,
      });

      expect(signals.jumpRequested).toBe(testCase.expected);
    });
  }
});

test.describe("Tiempos del héroe — ataque pedido (enfriamiento)", () => {
  const CASES = [
    { title: "el primer ataque de la partida no espera a nada → sí", attackPressed: true, known: {}, expected: true },
    { title: "sin pulsar atacar no hay ataque, aunque el enfriamiento haya pasado → no", attackPressed: false, known: { attackStartedAt: NOW - attackCooldownMs }, expected: false },
    { title: "pulsado en el mismo cuadro en que empezó el anterior → no", attackPressed: true, known: { attackStartedAt: NOW }, expected: false },
    { title: "pulsado 1 ms antes de cumplirse el enfriamiento → no", attackPressed: true, known: { attackStartedAt: NOW - attackCooldownMs + 1 }, expected: false },
    { title: "pulsado justo al cumplirse el enfriamiento → sí", attackPressed: true, known: { attackStartedAt: NOW - attackCooldownMs }, expected: true },
    { title: "pulsado mucho después → sí", attackPressed: true, known: { attackStartedAt: NOW - attackCooldownMs * 10 }, expected: true },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const signals = timedSignals({
        now: NOW,
        instants: instants(testCase.known),
        tuning: HERO_TUNING,
        attackPressed: testCase.attackPressed,
      });

      expect(signals.attackRequested).toBe(testCase.expected);
    });
  }
});

test.describe("Tiempos del héroe — fin del ataque (duración del haz)", () => {
  const CASES = [
    { title: "nunca ha atacado: no hay haz que esperar → acabado", known: {}, expected: true },
    { title: "el ataque empieza en este cuadro → encendido", known: { attackStartedAt: NOW }, expected: false },
    { title: "1 ms antes de cumplirse la duración → encendido", known: { attackStartedAt: NOW - beamDurationMs + 1 }, expected: false },
    { title: "justo al cumplirse la duración → acabado", known: { attackStartedAt: NOW - beamDurationMs }, expected: true },
    { title: "mucho después → acabado", known: { attackStartedAt: NOW - beamDurationMs * 10 }, expected: true },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const signals = timedSignals({
        now: NOW,
        instants: instants(testCase.known),
        tuning: HERO_TUNING,
        attackPressed: false,
      });

      expect(signals.attackOver).toBe(testCase.expected);
    });
  }
});

test.describe("Tiempos del héroe — los márgenes son datos", () => {
  // Con otros datos de ajuste, los mismos instantes dan otra respuesta: la
  // función no lleva ningún número propio.
  const LATE_JUMP = instants({ groundedAt: NOW - 200, jumpPressedAt: NOW });
  const CASES = [
    { title: "un coyote time de 90 ms no perdona 200 ms", tuning: { ...HERO_TUNING, coyoteMs: 90 }, expected: false },
    { title: "un coyote time de 200 ms sí", tuning: { ...HERO_TUNING, coyoteMs: 200 }, expected: true },
    { title: "sin coyote time (0 ms) solo vale el cuadro exacto", tuning: { ...HERO_TUNING, coyoteMs: 0 }, expected: false },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const signals = timedSignals({
        now: NOW,
        instants: LATE_JUMP,
        tuning: testCase.tuning,
        attackPressed: false,
      });

      expect(signals.jumpRequested).toBe(testCase.expected);
    });
  }
});
