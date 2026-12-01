// Máquina de estados del héroe. Solo datos y una función pura: no importa
// Phaser ni sabe nada de teclas, cuerpos físicos o tiempos concretos.
//
// Cada estado tiene su lista de transiciones posibles, en orden de prioridad.
// Cambiar el comportamiento (por ejemplo, permitir atacar solo en el suelo) es
// editar esta tabla, no buscar condiciones repartidas por el código.

export type HeroState = "idle" | "run" | "jump" | "fall" | "attack";

/** Lo que el héroe sabe de sí mismo en un cuadro. La tabla solo mira esto. */
export type HeroSignals = {
  /** Tiene suelo bajo los pies. */
  readonly grounded: boolean;
  /** Va hacia arriba. */
  readonly rising: boolean;
  /** El jugador pide ir a un lado. */
  readonly moving: boolean;
  /** Hay un salto pedido y todavía se puede saltar (suelo o margen de borde). */
  readonly jumpRequested: boolean;
  /** Se acaba de pedir un ataque y el enfriamiento ya pasó. */
  readonly attackRequested: boolean;
  /** El haz del ataque en curso ya duró lo suyo. */
  readonly attackOver: boolean;
};

/** Lo que pasa al cruzar una transición, además de cambiar de estado. */
export type HeroEffect = "startJump" | "startAttack";

export type HeroTransition = {
  readonly to: HeroState;
  readonly when: (signals: HeroSignals) => boolean;
  readonly effect?: HeroEffect;
};

const attack: HeroTransition = {
  to: "attack",
  when: (signals) => signals.attackRequested,
  effect: "startAttack",
};
const jump: HeroTransition = {
  to: "jump",
  when: (signals) => signals.jumpRequested,
  effect: "startJump",
};
// Volver a "jump" sin impulso nuevo: el ataque en el aire acabó mientras subía.
const rise: HeroTransition = {
  to: "jump",
  when: (signals) => !signals.grounded && signals.rising,
};
const fall: HeroTransition = {
  to: "fall",
  when: (signals) => !signals.grounded && !signals.rising,
};
const run: HeroTransition = {
  to: "run",
  when: (signals) => signals.grounded && signals.moving,
};
const idle: HeroTransition = {
  to: "idle",
  when: (signals) => signals.grounded && !signals.moving,
};

/** Mientras dura el haz no se sale de "attack"; al acabar, a donde toque. */
const onceAttackIsOver = (transition: HeroTransition): HeroTransition => ({
  ...transition,
  when: (signals) => signals.attackOver && transition.when(signals),
});

export type HeroStateRules = {
  /** Se evalúan en orden: gana la primera que se cumple. */
  readonly transitions: readonly HeroTransition[];
  /** Las direcciones mueven al héroe. */
  readonly steers: boolean;
  /** Soltar el salto recorta la subida (salto corto). */
  readonly cutsJump: boolean;
  /** El haz de luz está encendido. */
  readonly beam: boolean;
};

export const HERO_STATES: Readonly<Record<HeroState, HeroStateRules>> = {
  idle: {
    transitions: [attack, jump, fall, run],
    steers: true,
    cutsJump: false,
    beam: false,
  },
  run: {
    transitions: [attack, jump, fall, idle],
    steers: true,
    cutsJump: false,
    beam: false,
  },
  jump: {
    transitions: [attack, fall, run, idle],
    steers: true,
    cutsJump: true,
    beam: false,
  },
  // "jump" desde "fall" es el margen de borde (coyote time): justo después de
  // salir de una plataforma todavía se puede saltar.
  fall: {
    transitions: [attack, jump, run, idle],
    steers: true,
    cutsJump: false,
    beam: false,
  },
  // Atacando no se dirige: en el suelo el héroe se planta; en el aire conserva
  // el impulso que traía.
  attack: {
    transitions: [rise, fall, run, idle].map(onceAttackIsOver),
    steers: false,
    cutsJump: false,
    beam: true,
  },
};

/** La transición que toca en este cuadro, o undefined si el estado no cambia. */
export function nextTransition(
  state: HeroState,
  signals: HeroSignals,
): HeroTransition | undefined {
  return HERO_STATES[state].transitions.find((transition) =>
    transition.when(signals),
  );
}
