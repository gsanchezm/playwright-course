// Máquina de estados del héroe. Solo datos y una función pura: no importa
// Phaser ni sabe nada de teclas, cuerpos físicos o tiempos concretos.
//
// Cada estado tiene su lista de transiciones posibles, en orden de prioridad.
// Cambiar el comportamiento (por ejemplo, permitir atacar solo en el suelo) es
// editar esta tabla, no buscar condiciones repartidas por el código.

export type HeroState = "idle" | "run" | "jump" | "fall" | "attack" | "hurt";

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
  /** Un bug hostil lo está tocando y el golpe cuenta (no es invulnerable). */
  readonly hurtRequested: boolean;
  /** El retroceso del último golpe ya duró lo suyo. */
  readonly hurtOver: boolean;
};

/** Lo que pasa al cruzar una transición, además de cambiar de estado. */
export type HeroEffect = "startJump" | "startAttack" | "startHurt";

export type HeroTransition = {
  readonly to: HeroState;
  readonly when: (signals: HeroSignals) => boolean;
  readonly effect?: HeroEffect;
};

// Un bug hostil lo golpea. Va el primero en todas las listas: gana a cualquier
// cosa que el jugador pida en ese mismo cuadro.
const hurt: HeroTransition = {
  to: "hurt",
  when: (signals) => signals.hurtRequested,
  effect: "startHurt",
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

/** Una transición que además espera a que algo haya terminado. */
const once =
  (isOver: (signals: HeroSignals) => boolean) =>
  (transition: HeroTransition): HeroTransition => ({
    ...transition,
    when: (signals) => isOver(signals) && transition.when(signals),
  });

/** Mientras dura el haz no se sale de "attack"; al acabar, a donde toque. */
const onceAttackIsOver = once((signals) => signals.attackOver);
/** Mientras dura el retroceso no se sale de "hurt"; al acabar, a donde toque. */
const onceHurtIsOver = once((signals) => signals.hurtOver);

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
    transitions: [hurt, attack, jump, fall, run],
    steers: true,
    cutsJump: false,
    beam: false,
  },
  run: {
    transitions: [hurt, attack, jump, fall, idle],
    steers: true,
    cutsJump: false,
    beam: false,
  },
  jump: {
    transitions: [hurt, attack, fall, run, idle],
    steers: true,
    cutsJump: true,
    beam: false,
  },
  // "jump" desde "fall" es el margen de borde (coyote time): justo después de
  // salir de una plataforma todavía se puede saltar.
  fall: {
    transitions: [hurt, attack, jump, run, idle],
    steers: true,
    cutsJump: false,
    beam: false,
  },
  // Atacando no se dirige: en el suelo el héroe se planta; en el aire conserva
  // el impulso que traía. Un golpe recibido corta el ataque.
  attack: {
    transitions: [hurt, ...[rise, fall, run, idle].map(onceAttackIsOver)],
    steers: false,
    cutsJump: false,
    beam: true,
  },
  // Golpeado: sale despedido y no se dirige, o las direcciones anularían el
  // retroceso en el cuadro siguiente. No tiene transición a "hurt": un golpe no
  // se encadena con otro (y además, mientras retrocede es invulnerable).
  hurt: {
    transitions: [rise, fall, run, idle].map(onceHurtIsOver),
    steers: false,
    cutsJump: false,
    beam: false,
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
