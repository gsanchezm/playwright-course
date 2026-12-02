// Ciclo de vida de un bug. Solo datos y funciones puras: no importa Phaser ni
// sabe nada de cuerpos físicos, colores concretos o tiempos concretos.
//
//   patrol ──haz──> reveal ──pasa la pausa de lectura──┬─ verdad ─> dissolved
//                     (o la adelanta otro golpe de haz) └─ mito ───> windup ──> chase ──haz──> defeated
//
// Cada estado tiene su lista de transiciones posibles, en orden de prioridad, y
// lo que el bug hace mientras está en él. Cambiar el comportamiento es editar
// esta tabla, no buscar condiciones repartidas por el código.

export type BugState =
  | "patrol"
  | "reveal"
  | "windup"
  | "chase"
  | "dissolved"
  | "defeated";

/** Lo que el bug sabe en un cuadro. La tabla solo mira esto. */
export type BugSignals = {
  /** El haz del héroe lo está tocando. */
  readonly beamHit: boolean;
  /** Hay un bug en su pausa de lectura (puede ser otro, o este mismo). */
  readonly revealBusy: boolean;
  /** Su afirmación es un mito. */
  readonly myth: boolean;
  /**
   * Ya pasó el primer tramo de la pausa de lectura, en el que los golpes de
   * haz se ignoran: desde ahora, un golpe adelanta el veredicto.
   */
  readonly revealLockOver: boolean;
  /** La pausa de lectura ya duró lo suyo. */
  readonly revealOver: boolean;
  /** El anuncio del ataque ya duró lo suyo. */
  readonly windupOver: boolean;
  /** Dato de ajuste: mientras anuncia su ataque, el haz lo derrota. */
  readonly windupVulnerable: boolean;
};

/** Lo que pasa al cruzar una transición, además de cambiar de estado. */
export type BugEffect = "showClaim" | "showVerdict" | "dropScale";

export type BugTransition = {
  readonly to: BugState;
  readonly when: (signals: BugSignals) => boolean;
  readonly effects: readonly BugEffect[];
};

/** Cómo se mueve: recorre su rango, se queda quieto o va hacia el héroe. */
export type BugMotion = "patrol" | "still" | "chase";

/** De qué color se pinta: con el veredicto oculto, o con el que resultó. */
export type BugLook = "hidden" | "true" | "myth";

export type BugStateRules = {
  /** Se evalúan en orden: gana la primera que se cumple. */
  readonly transitions: readonly BugTransition[];
  readonly motion: BugMotion;
  readonly look: BugLook;
  /** Parpadea: es la pausa visible con la que anuncia su ataque. */
  readonly blinks: boolean;
  /** Tocarlo le quita vida al héroe. */
  readonly hurts: boolean;
  /** Ya está resuelto: se desvanece, no choca y no cuenta como pendiente. */
  readonly resolved: boolean;
};

// Una revelación a la vez: si ya hay un bug en su pausa de lectura, el haz no
// revela a otro. La zona de texto no debe cambiar a media lectura.
const reveal: BugTransition = {
  to: "reveal",
  when: (signals) => signals.beamHit && !signals.revealBusy,
  effects: ["showClaim"],
};
// El veredicto llega cuando acaba la pausa de lectura, o antes si quien juega
// ilumina al bug otra vez: ya leyó, no tiene por qué esperar. Los golpes del
// primer tramo de la pausa no cuentan (revealLockOver): el haz que reveló al
// bug sigue encendido unos cuadros, y nadie debe saltarse la lectura sin querer.
const verdictDue = (signals: BugSignals): boolean =>
  signals.revealOver || (signals.beamHit && signals.revealLockOver);
const dissolve: BugTransition = {
  to: "dissolved",
  when: (signals) => verdictDue(signals) && !signals.myth,
  effects: ["showVerdict", "dropScale"],
};
// Adelantar el veredicto de un mito no lo derrota: lo lleva al anuncio de su
// ataque, igual que si se hubiera esperado.
const turnHostile: BugTransition = {
  to: "windup",
  when: (signals) => verdictDue(signals) && signals.myth,
  effects: ["showVerdict"],
};
const chase: BugTransition = {
  to: "chase",
  when: (signals) => signals.windupOver,
  effects: [],
};
const fall: BugTransition = {
  to: "defeated",
  when: (signals) => signals.beamHit,
  effects: ["dropScale"],
};
// Mientras anuncia su ataque solo cae si el dato de ajuste lo permite. Ojo al
// invertirlo: el haz que adelanta el veredicto de un mito sigue encendido en el
// cuadro siguiente, así que lo derrotaría ahí mismo, de un solo golpe.
const fallWhileAnnouncing: BugTransition = {
  ...fall,
  when: (signals) => signals.windupVulnerable && fall.when(signals),
};

export const BUG_STATES: Readonly<Record<BugState, BugStateRules>> = {
  patrol: {
    transitions: [reveal],
    motion: "patrol",
    look: "hidden",
    blinks: false,
    hurts: false,
    resolved: false,
  },
  // La pausa de lectura: congelado y con el color de siempre (el veredicto
  // todavía no se sabe). Sale de ella cuando toca el veredicto: al acabar la
  // pausa, o antes si lo iluminan otra vez pasado el primer tramo.
  reveal: {
    transitions: [dissolve, turnHostile],
    motion: "still",
    look: "hidden",
    blinks: false,
    hurts: false,
    resolved: false,
  },
  // El anuncio: quieto y parpadeando, para que dé tiempo a apartarse. Todavía
  // no quita vida aunque el héroe esté pegado a él.
  windup: {
    transitions: [fallWhileAnnouncing, chase],
    motion: "still",
    look: "myth",
    blinks: true,
    hurts: false,
    resolved: false,
  },
  chase: {
    transitions: [fall],
    motion: "chase",
    look: "myth",
    blinks: false,
    hurts: true,
    resolved: false,
  },
  // Finales: no tienen transiciones. Solo reiniciar la sala los devuelve a "patrol".
  dissolved: {
    transitions: [],
    motion: "still",
    look: "true",
    blinks: false,
    hurts: false,
    resolved: true,
  },
  defeated: {
    transitions: [],
    motion: "still",
    look: "myth",
    blinks: false,
    hurts: false,
    resolved: true,
  },
};

/** La transición que toca en este cuadro, o undefined si el estado no cambia. */
export function nextBugTransition(
  state: BugState,
  signals: BugSignals,
): BugTransition | undefined {
  return BUG_STATES[state].transitions.find((transition) =>
    transition.when(signals),
  );
}

/** Cuántos bugs quedan por resolver, dados los estados de todos. */
export function countUnresolved(states: readonly BugState[]): number {
  return states.filter((state) => !BUG_STATES[state].resolved).length;
}
