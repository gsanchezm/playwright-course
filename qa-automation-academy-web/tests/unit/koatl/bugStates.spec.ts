import { test, expect } from "@playwright/test";
import {
  BUG_STATES,
  countUnresolved,
  nextBugTransition,
  type BugEffect,
  type BugSignals,
  type BugState,
  type BugStateRules,
} from "@/koatl/cartridges/fundamentos/bugs/bugStates";

// Ciclo de vida de un bug (bugs/bugStates.ts). Igual que la del héroe, es una
// tabla (BUG_STATES) y una función pura (nextBugTransition): entran un estado y
// lo que el bug sabe en un cuadro, y sale la transición que toca.
//
//   patrol ──haz──> reveal ──pasa la pausa de lectura──┬─ verdad ─> dissolved
//                     (o la adelanta otro golpe de haz) └─ mito ───> windup ──> chase ──haz──> defeated
//
//   patrol     patrulla con la afirmación oculta;
//   reveal     congelado: la afirmación ya se lee, el veredicto todavía no.
//              Quien ya la leyó puede iluminarlo otra vez para no esperar;
//   dissolved  era verdad: se disuelve y suelta una escama;
//   windup     era un mito: anuncia su ataque, quieto y parpadeando;
//   chase      persigue al héroe y le quita vida si lo toca;
//   defeated   un segundo golpe de haz lo derrotó: suelta su escama.

// Un bug al que no le pasa nada: nadie lo ilumina, ningún otro bug está en
// pausa de lectura y no ha pasado ningún plazo. Cada caso dice solo en qué se
// diferencia de este punto de partida.
const NOTHING_HAPPENS: BugSignals = {
  beamHit: false,
  revealBusy: false,
  myth: false,
  revealLockOver: false,
  revealOver: false,
  windupOver: false,
  windupVulnerable: false,
};

type TransitionCase = {
  readonly title: string;
  readonly from: BugState;
  readonly signals: Partial<BugSignals>;
  /** Estado al que pasa; sin `to`, el bug se queda donde está. */
  readonly to?: BugState;
  /** Lo que ocurre al cruzar la transición, además de cambiar de estado. */
  readonly effects?: readonly BugEffect[];
};

const TRANSITIONS: readonly TransitionCase[] = [
  // --- patrol
  { title: "patrol: nadie lo ilumina, sigue patrullando", from: "patrol", signals: {} },
  { title: "patrol: lo toca el haz → reveal, y enseña su afirmación", from: "patrol", signals: { beamHit: true }, to: "reveal", effects: ["showClaim"] },
  { title: "patrol: un mito se revela igual que una verdad", from: "patrol", signals: { beamHit: true, myth: true }, to: "reveal", effects: ["showClaim"] },
  // Una revelación a la vez: mientras otro bug está en su pausa de lectura, el
  // haz no revela a este. Si no, la zona de texto cambiaría a media lectura.
  { title: "patrol: lo toca el haz mientras otro bug está en pausa de lectura → no se revela", from: "patrol", signals: { beamHit: true, revealBusy: true } },
  { title: "patrol: los plazos no significan nada mientras patrulla", from: "patrol", signals: { revealLockOver: true, revealOver: true, windupOver: true } },

  // --- reveal: la pausa de lectura. Acaba sola, cuando pasa su tiempo.
  { title: "reveal: durante la pausa de lectura, se queda", from: "reveal", signals: {} },
  // Para el bug que está en pausa, "hay una pausa en curso" es la suya.
  { title: "reveal: su propia pausa no lo bloquea", from: "reveal", signals: { revealBusy: true, revealLockOver: true, revealOver: true }, to: "dissolved", effects: ["showVerdict", "dropScale"] },
  { title: "reveal: pasa la pausa y era verdad → dissolved, con veredicto y escama", from: "reveal", signals: { revealLockOver: true, revealOver: true }, to: "dissolved", effects: ["showVerdict", "dropScale"] },
  { title: "reveal: pasa la pausa y era un mito → windup, con veredicto y sin escama", from: "reveal", signals: { revealLockOver: true, revealOver: true, myth: true }, to: "windup", effects: ["showVerdict"] },

  // --- reveal: adelantar el veredicto. En el primer tramo de la pausa los
  // golpes de haz se ignoran: el haz que reveló al bug sigue encendido unos
  // cuadros, y quien ilumina a golpes de tecla no debe saltarse la lectura sin
  // querer. Pasado ese tramo, un golpe enseña el veredicto en el acto.
  { title: "reveal: en el primer tramo de la pausa, un golpe de haz se ignora (verdad)", from: "reveal", signals: { beamHit: true } },
  { title: "reveal: en el primer tramo de la pausa, un golpe de haz se ignora (mito)", from: "reveal", signals: { beamHit: true, myth: true } },
  { title: "reveal: pasado ese tramo, si nadie lo golpea sigue en pausa", from: "reveal", signals: { revealLockOver: true } },
  { title: "reveal: pasado ese tramo, un golpe adelanta el veredicto: era verdad → dissolved, con veredicto y escama", from: "reveal", signals: { beamHit: true, revealLockOver: true }, to: "dissolved", effects: ["showVerdict", "dropScale"] },
  // Adelantar el veredicto de un mito no lo derrota: lo lleva a anunciar su ataque.
  { title: "reveal: pasado ese tramo, un golpe adelanta el veredicto: era un mito → windup, con veredicto y sin escama", from: "reveal", signals: { beamHit: true, revealLockOver: true, myth: true }, to: "windup", effects: ["showVerdict"] },
  { title: "reveal: su propia pausa tampoco le impide adelantar el veredicto", from: "reveal", signals: { revealBusy: true, beamHit: true, revealLockOver: true }, to: "dissolved", effects: ["showVerdict", "dropScale"] },

  // --- windup: anuncia el ataque. Por dato de ajuste, aquí es invulnerable.
  { title: "windup: mientras anuncia, se queda", from: "windup", signals: { myth: true } },
  // Es también lo que pasa justo después de adelantar el veredicto de un mito:
  // el haz que lo adelantó sigue encendido unos cuadros, ya con el mito
  // anunciando su ataque, y no lo derrota.
  { title: "windup: invulnerable mientras anuncia: el haz no lo derrota", from: "windup", signals: { myth: true, beamHit: true } },
  { title: "windup: acaba el anuncio → chase", from: "windup", signals: { myth: true, windupOver: true }, to: "chase", effects: [] },
  // El dato de ajuste invertido: si se decide que el anuncio es una ventana
  // para rematarlo, basta cambiar el dato; la tabla ya sabe qué hacer. Antes de
  // invertirlo conviene saber una cosa: el haz que adelanta el veredicto de un
  // mito sigue encendido en el cuadro siguiente, así que lo derrotaría ahí
  // mismo. Adelantar y derrotar serían un solo golpe.
  { title: "windup: con el dato invertido, el haz lo derrota mientras anuncia", from: "windup", signals: { myth: true, beamHit: true, windupVulnerable: true }, to: "defeated", effects: ["dropScale"] },
  { title: "windup: con el dato invertido pero sin haz, sigue anunciando", from: "windup", signals: { myth: true, windupVulnerable: true } },

  // --- chase: persigue. Aquí sí es vulnerable: el segundo golpe lo derrota.
  { title: "chase: mientras persigue, se queda", from: "chase", signals: { myth: true } },
  { title: "chase: un segundo golpe de haz → defeated, y suelta su escama", from: "chase", signals: { myth: true, beamHit: true }, to: "defeated", effects: ["dropScale"] },
  { title: "chase: se le puede derrotar aunque otro bug esté en pausa de lectura", from: "chase", signals: { myth: true, beamHit: true, revealBusy: true }, to: "defeated", effects: ["dropScale"] },

  // --- dissolved y defeated: finales. Nada los saca de ahí (solo reiniciar la sala).
  { title: "dissolved: es un estado final", from: "dissolved", signals: { beamHit: true, revealLockOver: true, revealOver: true, windupOver: true } },
  { title: "defeated: es un estado final", from: "defeated", signals: { myth: true, beamHit: true, revealLockOver: true, revealOver: true, windupOver: true } },
];

// Cuando se cumplen dos condiciones en el mismo cuadro gana la que va antes en
// la lista del estado.
const PRIORITIES: readonly TransitionCase[] = [
  // El haz lo alcanza en el mismo cuadro en que acaba el anuncio, con el dato
  // invertido: cuenta el golpe.
  { title: "windup (dato invertido): golpe y fin del anuncio a la vez → gana el golpe", from: "windup", signals: { myth: true, beamHit: true, windupVulnerable: true, windupOver: true }, to: "defeated", effects: ["dropScale"] },
  // Con el dato normal, ese mismo cuadro todavía es anuncio: el bug pasa a
  // perseguir, y el haz, si sigue encendido, lo alcanzará ya persiguiendo.
  { title: "windup: golpe y fin del anuncio a la vez → pasa a perseguir, no cae", from: "windup", signals: { myth: true, beamHit: true, windupOver: true }, to: "chase", effects: [] },
];

/** Lo que importa de una transición: a dónde va y qué efectos trae. */
function outcomeOf(testCase: TransitionCase) {
  const transition = nextBugTransition(testCase.from, {
    ...NOTHING_HAPPENS,
    ...testCase.signals,
  });
  return { to: transition?.to, effects: transition?.effects };
}

test.describe("Bug — transiciones de la máquina de estados", () => {
  for (const testCase of TRANSITIONS) {
    test(testCase.title, () => {
      expect(outcomeOf(testCase)).toEqual({
        to: testCase.to,
        effects: testCase.effects,
      });
    });
  }
});

test.describe("Bug — prioridades cuando coinciden dos condiciones", () => {
  for (const testCase of PRIORITIES) {
    test(testCase.title, () => {
      expect(outcomeOf(testCase)).toEqual({
        to: testCase.to,
        effects: testCase.effects,
      });
    });
  }
});

test.describe("Bug — qué hace en cada estado", () => {
  const ALL_STATES = Object.keys(BUG_STATES) as BugState[];
  const statesWhere = (holds: (rules: BugStateRules) => boolean) =>
    ALL_STATES.filter((state) => holds(BUG_STATES[state]));

  const RULES = [
    {
      title: "solo persiguiendo le quita vida al héroe",
      holds: (rules: BugStateRules) => rules.hurts,
      states: ["chase"],
    },
    {
      title: "solo patrullando recorre su rango",
      holds: (rules: BugStateRules) => rules.motion === "patrol",
      states: ["patrol"],
    },
    {
      title: "solo persiguiendo va hacia el héroe",
      holds: (rules: BugStateRules) => rules.motion === "chase",
      states: ["chase"],
    },
    {
      title: "en la pausa de lectura, anunciando y ya resuelto, está quieto",
      holds: (rules: BugStateRules) => rules.motion === "still",
      states: ["reveal", "windup", "dissolved", "defeated"],
    },
    {
      title: "solo parpadea mientras anuncia su ataque",
      holds: (rules: BugStateRules) => rules.blinks,
      states: ["windup"],
    },
    {
      title: "resueltos: el que se disolvió y el derrotado",
      holds: (rules: BugStateRules) => rules.resolved,
      states: ["dissolved", "defeated"],
    },
    // El color no revela el veredicto antes de tiempo: durante la pausa de
    // lectura el bug sigue con el color de "oculto".
    {
      title: "con el color de oculto: patrullando y en la pausa de lectura",
      holds: (rules: BugStateRules) => rules.look === "hidden",
      states: ["patrol", "reveal"],
    },
    {
      title: "con el color de verdad: solo al disolverse",
      holds: (rules: BugStateRules) => rules.look === "true",
      states: ["dissolved"],
    },
    {
      title: "con el color de mito: anunciando, persiguiendo y derrotado",
      holds: (rules: BugStateRules) => rules.look === "myth",
      states: ["windup", "chase", "defeated"],
    },
  ];

  for (const rule of RULES) {
    test(rule.title, () => {
      expect(statesWhere(rule.holds)).toEqual(rule.states);
    });
  }
});

test.describe("Bug — cuántos quedan por resolver", () => {
  const CASES: { title: string; states: BugState[]; expected: number }[] = [
    { title: "una sala sin bugs → 0", states: [], expected: 0 },
    { title: "todos patrullando → todos", states: ["patrol", "patrol", "patrol"], expected: 3 },
    { title: "un bug en pausa de lectura todavía cuenta", states: ["reveal", "patrol"], expected: 2 },
    { title: "un mito que anuncia o persigue todavía cuenta", states: ["windup", "chase"], expected: 2 },
    { title: "uno disuelto y uno derrotado ya no cuentan", states: ["dissolved", "defeated", "patrol"], expected: 1 },
    { title: "todos resueltos → 0", states: ["dissolved", "defeated"], expected: 0 },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(countUnresolved(testCase.states)).toBe(testCase.expected);
    });
  }
});
