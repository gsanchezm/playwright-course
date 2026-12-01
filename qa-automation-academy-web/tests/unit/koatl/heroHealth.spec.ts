import { test, expect } from "@playwright/test";
import { HERO_TUNING } from "@/koatl/cartridges/fundamentos/config";
import {
  healthSignals,
  hpAfterHit,
  knockbackDirection,
} from "@/koatl/cartridges/fundamentos/hero/heroHealth";
import { NEVER } from "@/koatl/cartridges/fundamentos/hero/heroTiming";

// Vida del héroe (hero/heroHealth.ts). Dos ventanas de tiempo empiezan con cada
// golpe:
//
//   retroceso        sale despedido y no puede dirigirse (hurtMs);
//   invulnerabilidad no puede recibir otro golpe (invulnerableMs, más larga).
//
// Como en heroTiming, es una función pura: entran el instante actual, el del
// último golpe y los datos de ajuste; salen las señales. Cada ventana incluye
// su borde, y eso solo se puede probar con el milisegundo exacto.

const { invulnerableMs, hurtMs } = HERO_TUNING;

// Un instante cualquiera del reloj del juego, lejos del cero.
const NOW = 10_000;

test.describe("Vida del héroe — invulnerabilidad tras un golpe", () => {
  const CASES = [
    { title: "nunca lo han golpeado → vulnerable", hurtAt: NEVER, expected: false },
    { title: "golpeado en este cuadro → invulnerable", hurtAt: NOW, expected: true },
    { title: "a mitad de la ventana → invulnerable", hurtAt: NOW - invulnerableMs / 2, expected: true },
    { title: "justo en el borde de la ventana → invulnerable", hurtAt: NOW - invulnerableMs, expected: true },
    { title: "1 ms después de cerrarse la ventana → vulnerable", hurtAt: NOW - invulnerableMs - 1, expected: false },
    { title: "mucho después → vulnerable", hurtAt: NOW - invulnerableMs * 10, expected: false },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const signals = healthSignals({
        now: NOW,
        hurtAt: testCase.hurtAt,
        tuning: HERO_TUNING,
        touchingHostile: false,
      });

      expect(signals.invulnerable).toBe(testCase.expected);
    });
  }
});

test.describe("Vida del héroe — cuándo un contacto hace daño", () => {
  const CASES = [
    { title: "sin tocar a ningún hostil → no", touchingHostile: false, hurtAt: NEVER, expected: false },
    { title: "toca a un hostil por primera vez → sí", touchingHostile: true, hurtAt: NEVER, expected: true },
    { title: "sigue tocándolo en el mismo cuadro del golpe → no", touchingHostile: true, hurtAt: NOW, expected: false },
    { title: "sigue tocándolo justo en el borde de la invulnerabilidad → no", touchingHostile: true, hurtAt: NOW - invulnerableMs, expected: false },
    { title: "sigue tocándolo 1 ms después de la invulnerabilidad → sí", touchingHostile: true, hurtAt: NOW - invulnerableMs - 1, expected: true },
    { title: "pasada la invulnerabilidad pero sin tocar a nadie → no", touchingHostile: false, hurtAt: NOW - invulnerableMs - 1, expected: false },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const signals = healthSignals({
        now: NOW,
        hurtAt: testCase.hurtAt,
        tuning: HERO_TUNING,
        touchingHostile: testCase.touchingHostile,
      });

      expect(signals.hurtRequested).toBe(testCase.expected);
    });
  }
});

test.describe("Vida del héroe — fin del retroceso", () => {
  const CASES = [
    { title: "nunca lo han golpeado: no hay retroceso que esperar → acabado", hurtAt: NEVER, expected: true },
    { title: "golpeado en este cuadro → retrocediendo", hurtAt: NOW, expected: false },
    { title: "1 ms antes de cumplirse → retrocediendo", hurtAt: NOW - hurtMs + 1, expected: false },
    { title: "justo al cumplirse → acabado", hurtAt: NOW - hurtMs, expected: true },
    { title: "mucho después → acabado", hurtAt: NOW - hurtMs * 10, expected: true },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const signals = healthSignals({
        now: NOW,
        hurtAt: testCase.hurtAt,
        tuning: HERO_TUNING,
        touchingHostile: false,
      });

      expect(signals.hurtOver).toBe(testCase.expected);
    });
  }
});

test.describe("Vida del héroe — las ventanas son datos", () => {
  // El mismo contacto, 500 ms después de un golpe, con distintos datos.
  const HALF_A_SECOND_LATER = { now: NOW, hurtAt: NOW - 500, touchingHostile: true };
  const CASES = [
    { title: "con 1200 ms de invulnerabilidad, el contacto no hace daño", tuning: { invulnerableMs: 1200, hurtMs: 250 }, expected: false },
    { title: "con 400 ms de invulnerabilidad, sí", tuning: { invulnerableMs: 400, hurtMs: 250 }, expected: true },
    { title: "sin invulnerabilidad (0 ms), sí", tuning: { invulnerableMs: 0, hurtMs: 250 }, expected: true },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const signals = healthSignals({
        ...HALF_A_SECOND_LATER,
        tuning: testCase.tuning,
      });

      expect(signals.hurtRequested).toBe(testCase.expected);
    });
  }
});

test.describe("Vida del héroe — puntos de vida tras un golpe", () => {
  const CASES = [
    { title: "de 3 a 2", hp: 3, expected: 2 },
    { title: "de 1 a 0", hp: 1, expected: 0 },
    { title: "nunca baja de 0", hp: 0, expected: 0 },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(hpAfterHit(testCase.hp)).toBe(testCase.expected);
    });
  }
});

test.describe("Vida del héroe — hacia dónde sale despedido", () => {
  // Se aleja de quien lo golpea. Si están exactamente en la misma X no hay
  // "lado contrario": sale hacia atrás, es decir, al revés de donde mira.
  const CASES = [
    { title: "el bug está a su derecha → sale a la izquierda", heroX: 100, threatX: 108, facing: 1, expected: -1 },
    { title: "el bug está a su izquierda → sale a la derecha", heroX: 100, threatX: 92, facing: 1, expected: 1 },
    { title: "mirar a un lado u otro no cambia eso", heroX: 100, threatX: 108, facing: -1, expected: -1 },
    { title: "en la misma X, mirando a la derecha → sale a la izquierda", heroX: 100, threatX: 100, facing: 1, expected: -1 },
    { title: "en la misma X, mirando a la izquierda → sale a la derecha", heroX: 100, threatX: 100, facing: -1, expected: 1 },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(
        knockbackDirection(testCase.heroX, testCase.threatX, testCase.facing),
      ).toBe(testCase.expected);
    });
  }
});
