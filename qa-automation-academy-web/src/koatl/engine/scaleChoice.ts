// Elección de la escala del canvas. Función pura: no importa Phaser ni mira el
// DOM. Recibe números y devuelve una decisión; quien la aplica es integerScale.ts.
//
// En pixel-art cada píxel lógico debe ocupar un número ENTERO de píxeles
// físicos de la pantalla; si no, unos se pintan más anchos que otros. Un píxel
// físico no es un píxel CSS: en una pantalla de densidad 1.25 (devicePixelRatio
// = 1.25, Windows al 125 %), un factor CSS de 4 son 5 píxeles físicos exactos,
// y un factor CSS de 3 son 3.75: ya no es entero.
//
// Eso vale para pantallas de densidad baja, donde un píxel físico se ve. En una
// pantalla densa (densidad 2 o más: un móvil, un portátil de alta resolución)
// no se busca el entero: el canvas se ajusta siempre a su caja.

export type ScaleInput = {
  /** Factor CSS que daría ajustar el canvas a su caja (Scale.FIT). */
  readonly fitScale: number;
  /** Píxeles físicos por cada píxel CSS (devicePixelRatio). */
  readonly pixelRatio: number;
  /** Fracción mínima de `fitScale` que debe alcanzar la escala entera. */
  readonly minShareOfFit: number;
  /** Densidad de pantalla a partir de la cual siempre se ajusta a la caja. */
  readonly fitFromPixelRatio: number;
};

export type ScaleChoice =
  | { readonly mode: "fit" }
  | {
      readonly mode: "integer";
      /** Factor CSS: lo que se le pide al navegador. Puede no ser entero. */
      readonly cssScale: number;
      /** Píxeles físicos por píxel lógico: siempre entero. */
      readonly physicalScale: number;
    };

type Candidate = ScaleInput & {
  readonly cssScale: number;
  readonly physicalScale: number;
};

// La coma flotante no es exacta: una cuenta que debería dar 3 puede quedarse
// en 2.9999999999999996, y redondear hacia abajo la dejaría en 2.
const FLOAT_TOLERANCE = 1e-9;

/**
 * Casos en los que la escala entera no sirve y gana el ajuste a la caja.
 * Agregar una excepción a la regla es agregar una fila.
 */
const FIT_CASES: readonly ((candidate: Candidate) => boolean)[] = [
  // No cabe ni un píxel físico por píxel lógico, o la caja aún no mide nada.
  (candidate) => candidate.physicalScale < 1,
  // El entero cabe, pero desaprovecha demasiada pantalla.
  (candidate) =>
    candidate.cssScale < candidate.fitScale * candidate.minShareOfFit,
  // Pantalla densa: sus píxeles físicos son tan pequeños que no se nota que un
  // píxel lógico mida 4 y el de al lado 5. Lo que sí se nota es la pantalla que
  // el entero deja sin usar: en un móvil, hasta una quinta parte del ancho.
  (candidate) => candidate.pixelRatio >= candidate.fitFromPixelRatio,
];

/**
 * El mayor factor entero, medido en píxeles físicos, que quepa en la caja; o
 * el ajuste a la caja si ese factor se queda corto o la pantalla es densa.
 */
export function chooseScale(input: ScaleInput): ScaleChoice {
  const physicalScale = Math.floor(
    input.fitScale * input.pixelRatio + FLOAT_TOLERANCE,
  );
  const candidate: Candidate = {
    ...input,
    physicalScale,
    cssScale: physicalScale / input.pixelRatio,
  };
  if (FIT_CASES.some((applies) => applies(candidate))) return { mode: "fit" };
  return { mode: "integer", cssScale: candidate.cssScale, physicalScale };
}
