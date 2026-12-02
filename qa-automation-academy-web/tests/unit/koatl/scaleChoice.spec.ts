import { test, expect } from "@playwright/test";
import {
  FIT_FROM_PIXEL_RATIO,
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
//   3. En una pantalla densa (densidad 2 o más) se usa siempre FIT. Ahí los
//      píxeles físicos son tan pequeños que no se nota que un píxel lógico mida
//      4 y el de al lado 5; lo que sí se nota es el trozo de pantalla perdido.
//
// chooseScale es una función pura: recibe cuatro números y devuelve la decisión.
// Aquí se prueba la REGLA, con todas las ventanas del proyecto como filas. Que
// la página deje de verdad esa caja, que la densidad llegue desde el navegador
// y que Phaser aplique el tope lo comprueban cuatro casos e2e ("escala y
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
    // --- Pantallas de densidad 1: manda la escala entera, si no desperdicia.
    { title: "1440×900 → 4× (el 95 % de lo que daría FIT)", stage: { width: 1440, height: 756 }, pixelRatio: 1, expected: integer(4, 1) },
    { title: "1366×768 → 3× (el 87 %)", stage: { width: 1366, height: 624 }, pixelRatio: 1, expected: integer(3, 1) },
    { title: "1920×1080 → 5× (el 96 %)", stage: { width: 1920, height: 936 }, pixelRatio: 1, expected: integer(5, 1) },
    // Cabría 3×, pero se quedaría en el 84 %: no compensa.
    { title: "1440×789 → FIT (3× sería el 84 %)", stage: { width: 1440, height: 645 }, pixelRatio: 1, expected: FIT },
    { title: "1366×657 → FIT (2× sería el 70 %)", stage: { width: 1366, height: 513 }, pixelRatio: 1, expected: FIT },
    // Ventana baja: la zona de texto va en la franja de arriba (96 px).
    { title: "600×400 → FIT (1× sería el 59 %)", stage: { width: 600, height: 304 }, pixelRatio: 1, expected: FIT },
    // En táctil la zona de texto mide 132 px: la caja es de 640 px de alto, pero
    // aquí manda el ancho que dejan las columnas del pad.
    { title: "tableta 1180×820 a densidad 1 → FIT (2× sería el 70 %)", stage: { width: 908, height: 640 }, pixelRatio: 1, expected: FIT },

    // --- Densidad fraccionaria por debajo de 2: sigue mandando el entero, y se
    // mide en píxeles físicos. Windows con la pantalla al 125 %: 4 en CSS son 5
    // píxeles físicos; al 150 %, son 6.
    { title: "1440×900 con Windows al 125 % → 5 píxeles físicos (4 en CSS)", stage: { width: 1440, height: 756 }, pixelRatio: 1.25, expected: integer(5, 1.25) },
    { title: "1440×900 con Windows al 150 % → 6 píxeles físicos (4 en CSS)", stage: { width: 1440, height: 756 }, pixelRatio: 1.5, expected: integer(6, 1.5) },
    // Un móvil poco denso, en vertical: dos píxeles físicos son 1.14 en CSS y
    // el canvas no llega de borde a borde (366 de 412 px), pero cada píxel es exacto.
    { title: "móvil vertical 412×915 a densidad 1.75 → 2 píxeles físicos (el 89 %)", stage: { width: 412, height: 231.75 }, pixelRatio: 1.75, expected: integer(2, 1.75) },

    // --- Pantallas densas (densidad 2 o más): siempre FIT, aunque quepa un
    // entero que no desperdicia. Entre paréntesis, lo que habría dado la regla
    // del entero.
    { title: "móvil vertical 393×851 a densidad 2.75 → FIT (3 físicos dejaban el canvas en 349 de 393 px)", stage: { width: 393, height: 221 }, pixelRatio: 2.75, expected: FIT },
    // La zona de texto va en la franja de arriba: la caja mide 579×297.
    { title: "móvil horizontal 851×393 a densidad 2.75 → FIT (4 físicos eran el 88 %: canvas de 465 px en vez de 528)", stage: { width: 579, height: 297 }, pixelRatio: 2.75, expected: FIT },
    { title: "tableta 1180×820 a densidad 2 → FIT (5 físicos eran el 88 %)", stage: { width: 908, height: 640 }, pixelRatio: 2, expected: FIT },
    { title: "1440×900 en un portátil de densidad 2 → FIT (8 físicos eran el 95 %)", stage: { width: 1440, height: 756 }, pixelRatio: 2, expected: FIT },
  ];

  for (const testCase of WINDOWS) {
    test(testCase.title, () => {
      expect(
        chooseScale({
          fitScale: fitScaleOf(testCase.stage),
          pixelRatio: testCase.pixelRatio,
          minShareOfFit: INTEGER_SCALE_MIN_SHARE_OF_FIT,
          fitFromPixelRatio: FIT_FROM_PIXEL_RATIO,
        }),
      ).toEqual(testCase.expected);
    });
  }
});

test.describe("Escala — bordes de la regla", () => {
  // Los dos umbrales del juego. Cada caso dice solo lo que cambia.
  const RULE = {
    minShareOfFit: INTEGER_SCALE_MIN_SHARE_OF_FIT,
    fitFromPixelRatio: FIT_FROM_PIXEL_RATIO,
  };

  const EDGES = [
    // --- A un lado y al otro del 85 %.
    { title: "3× de 3.52 es el 85.2 %: basta → entero", input: { ...RULE, fitScale: 3.52, pixelRatio: 1 }, expected: integer(3, 1) },
    { title: "3× de 3.54 es el 84.7 %: no basta → FIT", input: { ...RULE, fitScale: 3.54, pixelRatio: 1 }, expected: FIT },
    // Justo en el umbral cuenta como suficiente (1 es exactamente el 62.5 % de 1.6).
    { title: "justo en el umbral → entero", input: { ...RULE, fitScale: 1.6, pixelRatio: 1, minShareOfFit: 0.625 }, expected: integer(1, 1) },
    { title: "el umbral es un dato: más exigente, la misma caja pasa a FIT", input: { ...RULE, fitScale: 1.6, pixelRatio: 1, minShareOfFit: 0.7 }, expected: FIT },

    // --- Cuando la caja ya da un entero exacto, se usa tal cual.
    { title: "una caja que da 4 exactos → 4×", input: { ...RULE, fitScale: 4, pixelRatio: 1 }, expected: integer(4, 1) },
    // La coma flotante no es exacta: (3 / 1.4) × 1.4 da 2.9999999999999996. Sin
    // tolerancia, redondear hacia abajo lo dejaría en 2 (y de ahí, a FIT).
    { title: "una caja que da 3 físicos exactos no se queda en 2 por la coma flotante", input: { ...RULE, fitScale: 3 / 1.4, pixelRatio: 1.4 }, expected: integer(3, 1.4) },

    // --- Cajas pequeñas.
    // Menos de un píxel CSS por píxel lógico, pero uno físico exacto: es entero.
    { title: "una caja pequeña a densidad 1.5 → 1 píxel físico (0.67 en CSS, el 95 %)", input: { ...RULE, fitScale: 0.7, pixelRatio: 1.5 }, expected: integer(1, 1.5) },
    { title: "no cabe ni un píxel físico por píxel lógico → FIT", input: { ...RULE, fitScale: 0.5, pixelRatio: 1 }, expected: FIT },
    // Antes del primer layout la caja mide cero.
    { title: "la caja todavía no mide nada → FIT", input: { ...RULE, fitScale: 0, pixelRatio: 1 }, expected: FIT },

    // --- A un lado y al otro de la densidad 2. La caja es la de 1440×900, donde
    // el entero no desperdicia casi nada (el 95 %): si sale FIT, es por la densidad.
    { title: "densidad 1.99: todavía manda el entero → 8 píxeles físicos", input: { ...RULE, fitScale: 4.2, pixelRatio: 1.99 }, expected: integer(8, 1.99) },
    { title: "densidad 2 exacta: el borde cuenta → FIT", input: { ...RULE, fitScale: 4.2, pixelRatio: 2 }, expected: FIT },
    // "Siempre" es siempre: ni siquiera cuando la caja da un entero exacto se
    // pone tope. (El canvas mide lo mismo: ajustar a esa caja ya es ese entero.)
    { title: "densidad 3 y una caja que da 12 físicos exactos → FIT igualmente", input: { ...RULE, fitScale: 4, pixelRatio: 3 }, expected: FIT },
    { title: "el umbral de densidad es un dato: con 3, la densidad 2 vuelve al entero", input: { ...RULE, fitScale: 4.2, pixelRatio: 2, fitFromPixelRatio: 3 }, expected: integer(8, 2) },
    { title: "…y con 1, hasta una pantalla de densidad 1 se ajusta a la caja", input: { ...RULE, fitScale: 4.2, pixelRatio: 1, fitFromPixelRatio: 1 }, expected: FIT },
  ];

  for (const testCase of EDGES) {
    test(testCase.title, () => {
      expect(chooseScale(testCase.input)).toEqual(testCase.expected);
    });
  }
});
