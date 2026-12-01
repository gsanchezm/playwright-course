import { test, expect } from "@playwright/test";
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  INTEGER_SCALE_MIN_SHARE_OF_FIT,
} from "@/koatl/engine/config";
import { chooseScale, type ScaleChoice } from "@/koatl/engine/scaleChoice";

// Regla de escala del canvas (engine/scaleChoice.ts). En pixel-art cada píxel
// lógico debe ocupar un número ENTERO de píxeles físicos de la pantalla:
//
//   1. Se elige el mayor factor entero, en píxeles físicos, que quepa en la caja.
//   2. Si ese factor queda por debajo del 85 % de lo que daría ajustar el canvas
//      a la caja (FIT), se desperdicia demasiada pantalla: se usa FIT.
//
// chooseScale es una función pura: recibe tres números y devuelve la decisión.
// Aquí se prueba la REGLA, con todas las ventanas del proyecto como filas. Que
// la página deje de verdad esa caja, que la densidad llegue desde el navegador
// y que Phaser aplique el tope lo comprueban tres casos e2e ("escala y
// disposición" en tests/e2e/koatl.spec.ts).

type Box = { readonly width: number; readonly height: number };

/** Factor que daría ajustar el canvas lógico (320×180) a una caja: Scale.FIT. */
const fitScaleOf = (box: Box): number =>
  Math.min(box.width / GAME_WIDTH, box.height / GAME_HEIGHT);

const FIT: ScaleChoice = { mode: "fit" };
const integer = (physicalScale: number, pixelRatio: number): ScaleChoice => ({
  mode: "integer",
  physicalScale,
  // El factor que se le pide al navegador, en píxeles CSS: puede no ser entero.
  cssScale: physicalScale / pixelRatio,
});

test.describe("Escala — las ventanas del proyecto", () => {
  // `stage` es la caja que la disposición de la página le deja al canvas en esa
  // ventana (descontadas la barra, la zona de texto y, en táctil, el pad).
  const WINDOWS = [
    { title: "1440×900 → 4× (el 95 % de lo que daría FIT)", stage: { width: 1440, height: 756 }, pixelRatio: 1, expected: integer(4, 1) },
    { title: "1366×768 → 3× (el 87 %)", stage: { width: 1366, height: 624 }, pixelRatio: 1, expected: integer(3, 1) },
    { title: "1920×1080 → 5× (el 96 %)", stage: { width: 1920, height: 936 }, pixelRatio: 1, expected: integer(5, 1) },
    // Cabría 3×, pero se quedaría en el 84 %: no compensa.
    { title: "1440×789 → FIT (3× sería el 84 %)", stage: { width: 1440, height: 645 }, pixelRatio: 1, expected: FIT },
    { title: "1366×657 → FIT (2× sería el 70 %)", stage: { width: 1366, height: 513 }, pixelRatio: 1, expected: FIT },
    // Ventana baja: la zona de texto va en la franja de arriba (96 px).
    { title: "600×400 → FIT (1× sería el 59 %)", stage: { width: 600, height: 304 }, pixelRatio: 1, expected: FIT },
    // Con densidad 2.75, tres píxeles físicos son 1.09 en CSS: el canvas no
    // llega de borde a borde (349 de 393 px), pero cada píxel es exacto.
    { title: "móvil vertical 393×851 a densidad 2.75 → 3 píxeles físicos", stage: { width: 393, height: 221 }, pixelRatio: 2.75, expected: integer(3, 2.75) },
    // Con la zona de texto en la franja de arriba (96 px), la caja del escenario
    // es más baja que antes (297 px, no 345) y el ajuste a ella, más pequeño:
    // ahora 4 píxeles físicos llegan al 88 % y la regla los prefiere.
    { title: "móvil horizontal 851×393 a densidad 2.75 → 4 píxeles físicos (el 88 %)", stage: { width: 579, height: 297 }, pixelRatio: 2.75, expected: integer(4, 2.75) },
    // La misma ventana sin franja, como era antes: 4 físicos serían el 80 %.
    { title: "una caja de 579×345 a densidad 2.75 → FIT (4 físicos serían el 80 %)", stage: { width: 579, height: 345 }, pixelRatio: 2.75, expected: FIT },
    // La misma tableta, dos densidades: con 1 solo cabe 2× (el 70 %); con 2
    // caben 5 píxeles físicos, que son 2.5 en CSS (el 88 %). En táctil la zona
    // de texto mide 132 px: la caja es de 640 px de alto, pero aquí manda el
    // ancho que dejan las columnas del pad.
    { title: "tableta 1180×820 a densidad 1 → FIT", stage: { width: 908, height: 640 }, pixelRatio: 1, expected: FIT },
    { title: "tableta 1180×820 a densidad 2 → 5 píxeles físicos (2.5 en CSS)", stage: { width: 908, height: 640 }, pixelRatio: 2, expected: integer(5, 2) },
    // Windows con la pantalla al 125 %: 4 en CSS son 5 píxeles físicos.
    { title: "1440×900 con Windows al 125 % → 5 píxeles físicos (4 en CSS)", stage: { width: 1440, height: 756 }, pixelRatio: 1.25, expected: integer(5, 1.25) },
  ];

  for (const testCase of WINDOWS) {
    test(testCase.title, () => {
      expect(
        chooseScale({
          fitScale: fitScaleOf(testCase.stage),
          pixelRatio: testCase.pixelRatio,
          minShareOfFit: INTEGER_SCALE_MIN_SHARE_OF_FIT,
        }),
      ).toEqual(testCase.expected);
    });
  }
});

test.describe("Escala — bordes de la regla", () => {
  const SHARE = INTEGER_SCALE_MIN_SHARE_OF_FIT;

  const EDGES = [
    // --- A un lado y al otro del 85 %.
    { title: "3× de 3.52 es el 85.2 %: basta → entero", input: { fitScale: 3.52, pixelRatio: 1, minShareOfFit: SHARE }, expected: integer(3, 1) },
    { title: "3× de 3.54 es el 84.7 %: no basta → FIT", input: { fitScale: 3.54, pixelRatio: 1, minShareOfFit: SHARE }, expected: FIT },
    // Justo en el umbral cuenta como suficiente (1 es exactamente el 62.5 % de 1.6).
    { title: "justo en el umbral → entero", input: { fitScale: 1.6, pixelRatio: 1, minShareOfFit: 0.625 }, expected: integer(1, 1) },
    { title: "el umbral es un dato: más exigente, la misma caja pasa a FIT", input: { fitScale: 1.6, pixelRatio: 1, minShareOfFit: 0.7 }, expected: FIT },

    // --- Cuando la caja ya da un entero exacto, se usa tal cual.
    { title: "una caja que da 4 exactos → 4×", input: { fitScale: 4, pixelRatio: 1, minShareOfFit: SHARE }, expected: integer(4, 1) },
    // La coma flotante no es exacta: (3 / 1.4) × 1.4 da 2.9999999999999996. Sin
    // tolerancia, redondear hacia abajo lo dejaría en 2 (y de ahí, a FIT).
    { title: "una caja que da 3 físicos exactos no se queda en 2 por la coma flotante", input: { fitScale: 3 / 1.4, pixelRatio: 1.4, minShareOfFit: SHARE }, expected: integer(3, 1.4) },

    // --- Cajas pequeñas.
    // Menos de un píxel CSS por píxel lógico, pero uno físico exacto: es entero.
    { title: "media escala a densidad 2 → 1 píxel físico (0.5 en CSS)", input: { fitScale: 0.5, pixelRatio: 2, minShareOfFit: SHARE }, expected: integer(1, 2) },
    { title: "no cabe ni un píxel físico por píxel lógico → FIT", input: { fitScale: 0.5, pixelRatio: 1, minShareOfFit: SHARE }, expected: FIT },
    // Antes del primer layout la caja mide cero.
    { title: "la caja todavía no mide nada → FIT", input: { fitScale: 0, pixelRatio: 1, minShareOfFit: SHARE }, expected: FIT },
  ];

  for (const testCase of EDGES) {
    test(testCase.title, () => {
      expect(chooseScale(testCase.input)).toEqual(testCase.expected);
    });
  }
});
