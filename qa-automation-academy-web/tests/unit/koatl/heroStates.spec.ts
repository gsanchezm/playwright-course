import { test, expect } from "@playwright/test";
import {
  HERO_STATES,
  nextTransition,
  type HeroEffect,
  type HeroSignals,
  type HeroState,
  type HeroStateRules,
} from "@/koatl/cartridges/fundamentos/hero/heroStates";

// La máquina de estados del héroe es una tabla (HERO_STATES) y una función pura
// (nextTransition): entran un estado y lo que el héroe sabe de sí mismo en un
// cuadro, y sale la transición que toca. No hay Phaser, ni teclas, ni reloj:
// por eso se prueba aquí, sin navegador, con una fila por caso.

// Un héroe quieto en el suelo, sin pedir nada, sin ataque en curso y sin que
// nadie lo golpee. Cada caso dice solo en qué se diferencia de este punto de
// partida.
const STANDING_STILL: HeroSignals = {
  grounded: true,
  rising: false,
  moving: false,
  jumpRequested: false,
  attackRequested: false,
  attackOver: true,
  hurtRequested: false,
  hurtOver: true,
};

// En el aire: subiendo (recién saltado) o cayendo.
const RISING = { grounded: false, rising: true } as const;
const FALLING = { grounded: false, rising: false } as const;

type TransitionCase = {
  readonly title: string;
  readonly from: HeroState;
  readonly signals: Partial<HeroSignals>;
  /** Estado al que pasa; sin `to`, el héroe se queda donde está. */
  readonly to?: HeroState;
  /** Lo que ocurre al cruzar la transición, además de cambiar de estado. */
  readonly effect?: HeroEffect;
};

const TRANSITIONS: readonly TransitionCase[] = [
  // --- idle
  { title: "idle: quieto en el suelo, se queda", from: "idle", signals: {} },
  { title: "idle: pedir una dirección → run", from: "idle", signals: { moving: true }, to: "run" },
  { title: "idle: pedir salto → jump, con impulso", from: "idle", signals: { jumpRequested: true }, to: "jump", effect: "startJump" },
  { title: "idle: quedarse sin suelo → fall", from: "idle", signals: FALLING, to: "fall" },
  { title: "idle: pedir ataque → attack, y empieza el haz", from: "idle", signals: { attackRequested: true }, to: "attack", effect: "startAttack" },

  // --- run
  { title: "run: seguir pidiendo dirección, se queda", from: "run", signals: { moving: true } },
  { title: "run: soltar la dirección → idle", from: "run", signals: {}, to: "idle" },
  { title: "run: pedir salto → jump, con impulso", from: "run", signals: { moving: true, jumpRequested: true }, to: "jump", effect: "startJump" },
  { title: "run: salirse de la plataforma → fall", from: "run", signals: { ...FALLING, moving: true }, to: "fall" },
  { title: "run: pedir ataque → attack", from: "run", signals: { moving: true, attackRequested: true }, to: "attack", effect: "startAttack" },

  // --- jump
  { title: "jump: mientras sube, se queda", from: "jump", signals: RISING },
  { title: "jump: deja de subir → fall", from: "jump", signals: FALLING, to: "fall" },
  { title: "jump: aterriza quieto → idle", from: "jump", signals: {}, to: "idle" },
  { title: "jump: aterriza pidiendo dirección → run", from: "jump", signals: { moving: true }, to: "run" },
  { title: "jump: atacar en el aire → attack", from: "jump", signals: { ...RISING, attackRequested: true }, to: "attack", effect: "startAttack" },
  // No hay doble salto: en "jump" no existe la transición a "jump".
  { title: "jump: pedir otro salto mientras sube no hace nada", from: "jump", signals: { ...RISING, jumpRequested: true } },

  // --- fall
  { title: "fall: mientras cae, se queda", from: "fall", signals: FALLING },
  { title: "fall: aterriza quieto → idle", from: "fall", signals: {}, to: "idle" },
  { title: "fall: aterriza pidiendo dirección → run", from: "fall", signals: { moving: true }, to: "run" },
  // Margen de borde (coyote time): recién salido de la plataforma aún se puede saltar.
  { title: "fall: salto pedido dentro del margen de borde → jump, con impulso", from: "fall", signals: { ...FALLING, jumpRequested: true }, to: "jump", effect: "startJump" },
  { title: "fall: atacar cayendo → attack", from: "fall", signals: { ...FALLING, attackRequested: true }, to: "attack", effect: "startAttack" },

  // --- attack: mientras dura el haz no se sale; al acabar, a donde toque.
  { title: "attack: con el haz encendido, se queda (en el suelo)", from: "attack", signals: { attackOver: false } },
  { title: "attack: con el haz encendido, se queda (en el aire)", from: "attack", signals: { ...FALLING, attackOver: false } },
  { title: "attack: con el haz encendido ignora dirección, salto y otro ataque", from: "attack", signals: { attackOver: false, moving: true, jumpRequested: true, attackRequested: true } },
  { title: "attack: acaba quieto en el suelo → idle", from: "attack", signals: {}, to: "idle" },
  { title: "attack: acaba pidiendo dirección → run", from: "attack", signals: { moving: true }, to: "run" },
  { title: "attack: acaba cayendo → fall", from: "attack", signals: FALLING, to: "fall" },
  // Vuelve a "jump" SIN efecto: el héroe ya iba subiendo, no recibe otro impulso.
  { title: "attack: acaba mientras sube → jump, sin impulso nuevo", from: "attack", signals: RISING, to: "jump" },
  // Desde "attack" no se encadena otro ataque ni un salto: primero se sale.
  { title: "attack: al acabar, un ataque pedido no se encadena", from: "attack", signals: { attackRequested: true }, to: "idle" },
  { title: "attack: al acabar, un salto pedido no sale desde attack", from: "attack", signals: { jumpRequested: true }, to: "idle" },

  // --- hurt: un bug hostil lo golpea. Desde cualquier estado, y pierde una vida.
  { title: "idle: lo golpea un bug hostil → hurt, y pierde una vida", from: "idle", signals: { hurtRequested: true }, to: "hurt", effect: "startHurt" },
  { title: "run: lo golpea un bug hostil → hurt", from: "run", signals: { moving: true, hurtRequested: true }, to: "hurt", effect: "startHurt" },
  { title: "jump: lo golpea un bug hostil → hurt", from: "jump", signals: { ...RISING, hurtRequested: true }, to: "hurt", effect: "startHurt" },
  { title: "fall: lo golpea un bug hostil → hurt", from: "fall", signals: { ...FALLING, hurtRequested: true }, to: "hurt", effect: "startHurt" },
  // El golpe corta el ataque aunque el haz siga encendido.
  { title: "attack: lo golpea un bug hostil con el haz encendido → hurt", from: "attack", signals: { attackOver: false, hurtRequested: true }, to: "hurt", effect: "startHurt" },
  // Mientras dura el retroceso sale despedido y no puede hacer nada.
  { title: "hurt: mientras retrocede, se queda (en el aire)", from: "hurt", signals: { ...RISING, hurtOver: false } },
  { title: "hurt: mientras retrocede, se queda (en el suelo)", from: "hurt", signals: { hurtOver: false } },
  { title: "hurt: mientras retrocede ignora dirección, salto y ataque", from: "hurt", signals: { hurtOver: false, moving: true, jumpRequested: true, attackRequested: true } },
  // No se encadenan dos golpes: el segundo llegaría sin haber salido del primero.
  { title: "hurt: mientras retrocede, otro golpe no vuelve a empezar", from: "hurt", signals: { hurtOver: false, hurtRequested: true } },
  { title: "hurt: acaba quieto en el suelo → idle", from: "hurt", signals: {}, to: "idle" },
  { title: "hurt: acaba pidiendo dirección → run", from: "hurt", signals: { moving: true }, to: "run" },
  { title: "hurt: acaba cayendo → fall", from: "hurt", signals: FALLING, to: "fall" },
  // Vuelve a "jump" SIN efecto: sube por el empujón, no por un salto nuevo.
  { title: "hurt: acaba mientras sube → jump, sin impulso nuevo", from: "hurt", signals: RISING, to: "jump" },
  // Desde "hurt" no sale un ataque ni un salto: primero se sale.
  { title: "hurt: al acabar, un ataque pedido no sale desde hurt", from: "hurt", signals: { attackRequested: true }, to: "idle" },
  { title: "hurt: al acabar, un salto pedido no sale desde hurt", from: "hurt", signals: { jumpRequested: true }, to: "idle" },
];

// Cuando se cumplen dos condiciones en el mismo cuadro gana la que va antes en
// la lista del estado. Estas filas fijan ese orden.
const PRIORITIES: readonly TransitionCase[] = [
  // Decisión cerrada del proyecto: ataque y salto en el mismo cuadro → ataque.
  { title: "idle: ataque y salto a la vez → gana el ataque", from: "idle", signals: { attackRequested: true, jumpRequested: true }, to: "attack", effect: "startAttack" },
  { title: "run: ataque y salto a la vez → gana el ataque", from: "run", signals: { moving: true, attackRequested: true, jumpRequested: true }, to: "attack", effect: "startAttack" },
  { title: "fall: ataque y salto a la vez → gana el ataque", from: "fall", signals: { ...FALLING, attackRequested: true, jumpRequested: true }, to: "attack", effect: "startAttack" },
  { title: "idle: salto y dirección a la vez → gana el salto", from: "idle", signals: { moving: true, jumpRequested: true }, to: "jump", effect: "startJump" },
  // Sin suelo pero con salto pedido: es el margen de borde, no una caída.
  { title: "idle: sin suelo y con salto pedido → gana el salto", from: "idle", signals: { ...FALLING, jumpRequested: true }, to: "jump", effect: "startJump" },
  { title: "run: sin suelo y con salto pedido → gana el salto", from: "run", signals: { ...FALLING, moving: true, jumpRequested: true }, to: "jump", effect: "startJump" },
  { title: "jump: atacar justo al aterrizar → gana el ataque", from: "jump", signals: { attackRequested: true }, to: "attack", effect: "startAttack" },
  // Un golpe recibido gana a todo lo que el jugador pida en ese cuadro.
  { title: "idle: golpe y ataque a la vez → gana el golpe", from: "idle", signals: { hurtRequested: true, attackRequested: true }, to: "hurt", effect: "startHurt" },
  { title: "idle: golpe y salto a la vez → gana el golpe", from: "idle", signals: { hurtRequested: true, jumpRequested: true }, to: "hurt", effect: "startHurt" },
  { title: "run: golpe, ataque y salto a la vez → gana el golpe", from: "run", signals: { moving: true, hurtRequested: true, attackRequested: true, jumpRequested: true }, to: "hurt", effect: "startHurt" },
  { title: "fall: golpe y salto dentro del margen de borde → gana el golpe", from: "fall", signals: { ...FALLING, hurtRequested: true, jumpRequested: true }, to: "hurt", effect: "startHurt" },
  { title: "attack: golpe justo al acabar el haz → gana el golpe", from: "attack", signals: { hurtRequested: true }, to: "hurt", effect: "startHurt" },
];

/** Lo que importa de una transición: a dónde va y qué efecto trae. */
function outcomeOf(testCase: TransitionCase) {
  const transition = nextTransition(testCase.from, {
    ...STANDING_STILL,
    ...testCase.signals,
  });
  return { to: transition?.to, effect: transition?.effect };
}

test.describe("Héroe — transiciones de la máquina de estados", () => {
  for (const testCase of TRANSITIONS) {
    test(testCase.title, () => {
      expect(outcomeOf(testCase)).toEqual({
        to: testCase.to,
        effect: testCase.effect,
      });
    });
  }
});

test.describe("Héroe — prioridades cuando coinciden dos condiciones", () => {
  for (const testCase of PRIORITIES) {
    test(testCase.title, () => {
      expect(outcomeOf(testCase)).toEqual({
        to: testCase.to,
        effect: testCase.effect,
      });
    });
  }
});

test.describe("Héroe — qué puede hacer en cada estado", () => {
  const ALL_STATES = Object.keys(HERO_STATES) as HeroState[];
  const statesWhere = (holds: (rules: HeroStateRules) => boolean) =>
    ALL_STATES.filter((state) => holds(HERO_STATES[state]));

  const RULES = [
    {
      title: "solo atacando está encendido el haz",
      holds: (rules: HeroStateRules) => rules.beam,
      states: ["attack"],
    },
    {
      title: "no se dirige ni atacando ni mientras retrocede por un golpe",
      holds: (rules: HeroStateRules) => !rules.steers,
      states: ["attack", "hurt"],
    },
    {
      title: "soltar el salto solo lo recorta mientras está en jump",
      holds: (rules: HeroStateRules) => rules.cutsJump,
      states: ["jump"],
    },
  ];

  for (const rule of RULES) {
    test(rule.title, () => {
      expect(statesWhere(rule.holds)).toEqual(rule.states);
    });
  }
});
