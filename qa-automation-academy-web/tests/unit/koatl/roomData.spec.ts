import { test, expect } from "@playwright/test";
import tailwindConfig from "../../../tailwind.config";
import { findClaim } from "@/koatl/content";
import { PRINCIPLE_CLAIMS } from "@/koatl/content/fundamentos/principles";
import { boxAround, boxesOverlap, type Box } from "@/koatl/engine/boxes";
import {
  BUG_TUNING,
  FUNDAMENTOS_COLORS,
  HERO_TUNING,
  SCALE_TUNING,
  type HeroTuning,
} from "@/koatl/cartridges/fundamentos/config";
import { TEST_ROOM } from "@/koatl/cartridges/fundamentos/rooms/testRoom";
import type {
  BugSpawn,
  Point,
  Rect,
} from "@/koatl/cartridges/fundamentos/rooms/types";

// Datos de la sala y datos de ajuste. Una sala es un dato, y un dato mal puesto
// (un bug que patrulla en el aire, una afirmación repetida, un mito más rápido
// que el héroe) no lo detecta el compilador: lo detectan estas filas, sin abrir
// el juego.

const HALF = 0.5;
const bugHalfWidth = BUG_TUNING.width * HALF;
const heroHalfWidth = HERO_TUNING.width * HALF;

/** Hasta dónde llega el haz, medido desde el centro del héroe. */
const BEAM_REACH = heroHalfWidth + HERO_TUNING.beamWidth;

// El orden que aprobó el instructor (2026-12-01). Empieza con una verdad, para
// aprender la mecánica sin peligro, y no alterna de forma predecible.
const APPROVED_ORDER = [
  "early-is-cheaper",
  "all-green-no-defects",
  "test-every-combination",
  "defects-cluster",
  "tests-wear-out",
  "rerun-is-waste",
  "meets-requirements-still-fails",
  "one-approach-fits-all",
];

/** El sólido sobre el que camina el bug en todo su rango, si lo hay. */
const groundOf = (bug: BugSpawn) =>
  TEST_ROOM.solids.find(
    (solid) =>
      solid.y === bug.spawn.y &&
      solid.x <= bug.patrol.from - bugHalfWidth &&
      solid.x + solid.width >= bug.patrol.to + bugHalfWidth,
  );

/** Caja de un personaje de pie: centro en X, pies en Y. */
const standingBox = (x: number, feetY: number, width: number, height: number): Box =>
  boxAround(x, feetY - height * HALF, width, height);

/** Caja del haz de un héroe de pie en (x, feetY) que mira hacia `facing`. */
const beamBox = (x: number, feetY: number, facing: number): Box =>
  boxAround(
    x + facing * (heroHalfWidth + HERO_TUNING.beamWidth * HALF),
    feetY - HERO_TUNING.height * HALF,
    HERO_TUNING.beamWidth,
    HERO_TUNING.beamHeight,
  );

test.describe("Sala — los bugs y sus afirmaciones", () => {
  const claimIds = TEST_ROOM.bugs.map((bug) => bug.claimId);

  test("hay un bug por cada afirmación aprobada, en el orden aprobado", () => {
    expect(claimIds).toEqual(APPROVED_ORDER);
  });

  test("todas las afirmaciones del cartucho están en la sala", () => {
    expect([...claimIds].sort()).toEqual(
      PRINCIPLE_CLAIMS.map((claim) => claim.id).sort(),
    );
  });

  test("ningún id de bug se repite", () => {
    const ids = TEST_ROOM.bugs.map((bug) => bug.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const bug of TEST_ROOM.bugs) {
    test(`${bug.id}: su afirmación existe`, () => {
      expect(findClaim(bug.claimId)).toBeDefined();
    });
  }
});

test.describe("Sala — dónde patrulla cada bug", () => {
  for (const bug of TEST_ROOM.bugs) {
    test(`${bug.id}: su rango va de izquierda a derecha y él empieza dentro`, () => {
      expect(bug.patrol.from).toBeLessThan(bug.patrol.to);
      expect(bug.spawn.x).toBeGreaterThanOrEqual(bug.patrol.from);
      expect(bug.spawn.x).toBeLessThanOrEqual(bug.patrol.to);
    });

    // Todo su rango, con el ancho del bug incluido, cae sobre un mismo sólido:
    // patrullando nunca asoma por el borde de una plataforma.
    test(`${bug.id}: camina sobre un sólido en todo su rango`, () => {
      expect(groundOf(bug)).toBeDefined();
    });

    test(`${bug.id}: su rango queda dentro de la sala`, () => {
      expect(bug.patrol.from - bugHalfWidth).toBeGreaterThanOrEqual(0);
      expect(bug.patrol.to + bugHalfWidth).toBeLessThanOrEqual(TEST_ROOM.width);
    });

    // Al entrar a la sala, un ataque no ilumina a nadie: los tests de
    // movimiento atacan desde el punto de aparición y no deben despertar bugs.
    test(`${bug.id}: el haz no lo alcanza desde el punto de aparición`, () => {
      const nearestEdge = Math.min(
        Math.abs(bug.patrol.from - bugHalfWidth - TEST_ROOM.spawn.x),
        Math.abs(bug.patrol.to + bugHalfWidth - TEST_ROOM.spawn.x),
      );

      expect(nearestEdge).toBeGreaterThan(BEAM_REACH);
    });
  }
});

// ---------------------------------------------------------------------------
// Alcance del salto
//
// Un bug sobre una plataforma a la que el héroe no llega es una afirmación que
// nadie puede iluminar: la sala no se podría terminar. Se comprueba sobre los
// datos, sin jugar: desde el sólido donde aparece el héroe, subiendo de salto
// en salto, hay que poder llegar al sólido de cada bug.
//
// Solo mira ALTURAS. No comprueba que las plataformas estén lo bastante cerca
// en horizontal, ni que no haya un techo encima que estorbe el salto.
// ---------------------------------------------------------------------------

// Arcade Physics avanza a pasos fijos, 60 por segundo: es su valor por defecto
// y createGame no lo cambia.
const PHYSICS_STEP_S = 1 / 60;

/**
 * Lo más alto que suben los pies del héroe en un salto completo, en px.
 *
 * La fórmula de libro (velocidad² / 2 × gravedad) da 43.6 px con los valores de
 * hoy, pero el motor no mueve de forma continua: en cada paso primero frena y
 * después mueve, así que el héroe sube un poco menos (41.25 px). Aquí se suma
 * lo que sube paso a paso. Con la fórmula de libro, este test daría por buena
 * una plataforma a la que el héroe no llega por un par de píxeles.
 */
function jumpHeight({
  jumpSpeed,
  gravity,
}: Pick<HeroTuning, "jumpSpeed" | "gravity">): number {
  // Lo que la gravedad le quita a la velocidad en cada paso, en px/s.
  const slowdown = gravity * PHYSICS_STEP_S;
  // Pasos en los que todavía sube.
  const steps = Math.floor(jumpSpeed / slowdown);
  // Suma de (jumpSpeed − k × slowdown) × paso, para k = 1…steps. La suma de
  // 1 a n es n × (n + 1) / 2.
  const slowedDown = slowdown * steps * (steps + 1) * HALF;
  return (steps * jumpSpeed - slowedDown) * PHYSICS_STEP_S;
}

/**
 * Los sólidos a los que se llega desde un punto, subiendo de salto en salto.
 * Empieza por el sólido que hay bajo ese punto y va sumando los que quedan, como
 * mucho, un salto por encima de alguno ya alcanzado. A los que quedan por debajo
 * se llega siempre: basta dejarse caer. Sin sólido bajo el punto, no hay ninguno.
 */
function reachableSolids(
  solids: readonly Rect[],
  from: Point,
  maxRise: number,
): readonly Rect[] {
  const grow = (reached: readonly Rect[]): readonly Rect[] => {
    const next = solids.filter((solid) =>
      reached.some((standing) => standing.y - solid.y <= maxRise),
    );
    return next.length === reached.length ? reached : grow(next);
  };

  return grow(
    solids.filter(
      (solid) =>
        solid.y === from.y &&
        solid.x <= from.x &&
        from.x <= solid.x + solid.width,
    ),
  );
}

test.describe("Alcance del salto — la regla, con salas de juguete", () => {
  // Un suelo y plataformas a la altura que diga cada caso, con un salto de
  // juguete de 40 px: así los bordes de la regla se ven sin hacer cuentas.
  const TOY_JUMP = 40;
  const FLOOR: Rect = { x: 0, y: 164, width: 320, height: 16 };
  const ON_THE_FLOOR: Point = { x: 20, y: FLOOR.y };
  const platformAt = (riseOverFloor: number): Rect => ({
    x: 100,
    y: FLOOR.y - riseOverFloor,
    width: 64,
    height: 8,
  });
  const LOW = platformAt(40);
  const TOO_HIGH = platformAt(41);
  const SECOND_STEP = platformAt(80);
  const onTopOf = (solid: Rect): Point => ({ x: solid.x, y: solid.y });

  const CASES = [
    { title: "el sólido donde aparece el héroe se alcanza", solids: [FLOOR], from: ON_THE_FLOOR, target: FLOOR, expected: true },
    { title: "una plataforma justo a la altura del salto → se alcanza", solids: [FLOOR, LOW], from: ON_THE_FLOOR, target: LOW, expected: true },
    { title: "1 px más alta → no se alcanza", solids: [FLOOR, TOO_HIGH], from: ON_THE_FLOOR, target: TOO_HIGH, expected: false },
    // Dos saltos seguidos: al segundo escalón se llega desde el primero.
    { title: "un segundo escalón se alcanza desde el primero", solids: [FLOOR, LOW, SECOND_STEP], from: ON_THE_FLOOR, target: SECOND_STEP, expected: true },
    { title: "sin el escalón de en medio, el de arriba no se alcanza", solids: [FLOOR, SECOND_STEP], from: ON_THE_FLOOR, target: SECOND_STEP, expected: false },
    // El orden en que se escriben los sólidos no cambia nada.
    { title: "da igual el orden en que la sala liste sus sólidos", solids: [SECOND_STEP, LOW, FLOOR], from: ON_THE_FLOOR, target: SECOND_STEP, expected: true },
    { title: "hacia abajo se llega siempre: basta dejarse caer", solids: [FLOOR, SECOND_STEP], from: onTopOf(SECOND_STEP), target: FLOOR, expected: true },
    // Un punto de aparición mal puesto: sin suelo debajo, no se llega a nada.
    { title: "si el héroe aparece en el aire, no alcanza ningún sólido", solids: [FLOOR, LOW], from: { x: 20, y: 100 }, target: FLOOR, expected: false },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const reached = reachableSolids(testCase.solids, testCase.from, TOY_JUMP);

      expect(reached.includes(testCase.target)).toBe(testCase.expected);
    });
  }
});

test.describe("Alcance del salto — cuánto sube el héroe", () => {
  // Un caso que se puede seguir a mano: sale a 60 px/s y cada paso de 1/60 s
  // le quita 10 px/s. Sube a 50, 40, 30, 20 y 10 px/s: 150 px/s repartidos en
  // pasos de 1/60 s son 2.5 px.
  test("suma lo que sube paso a paso, frenando antes de mover", () => {
    expect(jumpHeight({ jumpSpeed: 60, gravity: 600 })).toBeCloseTo(2.5);
  });

  test("con los valores del juego sube menos que la fórmula de libro", () => {
    // Velocidad al cuadrado entre dos veces la gravedad.
    const byTheBook =
      (HERO_TUNING.jumpSpeed * HERO_TUNING.jumpSpeed * HALF) / HERO_TUNING.gravity;

    expect(jumpHeight(HERO_TUNING)).toBeLessThan(byTheBook);
    expect(jumpHeight(HERO_TUNING)).toBeGreaterThan(0);
  });
});

test.describe("Sala — el héroe puede llegar a cada bug", () => {
  const reachable = reachableSolids(
    TEST_ROOM.solids,
    TEST_ROOM.spawn,
    jumpHeight(HERO_TUNING),
  );

  test("el héroe aparece sobre un sólido", () => {
    expect(reachable.length).toBeGreaterThan(0);
  });

  for (const bug of TEST_ROOM.bugs) {
    test(`${bug.id}: patrulla sobre un sólido al que el héroe llega saltando`, () => {
      expect(reachable).toContain(groundOf(bug));
    });
  }
});

test.describe("Sala — un golpe de haz toca a un solo bug", () => {
  // Las reglas de la zona de texto cuentan con ello: se revela una afirmación
  // cada vez, y el golpe que adelanta un veredicto no debe revelar de paso al
  // bug de al lado (su afirmación sustituiría al veredicto recién mostrado). Lo
  // garantiza la sala: los tramos de patrulla de dos bugs nunca caben a la vez
  // en la caja del haz, esté el héroe donde esté.

  /** Todo lo que puede ocupar un bug mientras patrulla. */
  const patrolArea = (bug: BugSpawn): Box => ({
    left: bug.patrol.from - bugHalfWidth,
    right: bug.patrol.to + bugHalfWidth,
    top: bug.spawn.y - BUG_TUNING.height,
    bottom: bug.spawn.y,
  });

  /** Hueco entre dos tramos de una misma recta; negativo si se pisan. */
  const gap = (aMin: number, aMax: number, bMin: number, bMax: number) =>
    Math.max(aMin, bMin) - Math.min(aMax, bMax);

  /** Una caja del tamaño del haz puede tocar a las dos a la vez. */
  const fitInOneBeam = (a: Box, b: Box) =>
    gap(a.left, a.right, b.left, b.right) < HERO_TUNING.beamWidth &&
    gap(a.top, a.bottom, b.top, b.bottom) < HERO_TUNING.beamHeight;

  const PAIRS = TEST_ROOM.bugs.flatMap((bug, index) =>
    TEST_ROOM.bugs.slice(index + 1).map((other) => ({ bug, other })),
  );

  test("ningún par de bugs cabe en un mismo haz", () => {
    const tooClose = PAIRS.filter(({ bug, other }) =>
      fitInOneBeam(patrolArea(bug), patrolArea(other)),
    ).map(({ bug, other }) => `${bug.id} y ${other.id}`);

    expect(tooClose).toEqual([]);
  });
});

test.describe("Ajuste — el haz y los bugs se encuentran", () => {
  const FLOOR = 100;
  const HERO_X = 200;

  test("a la misma altura, el haz toca a un bug que tiene delante", () => {
    const bug = standingBox(HERO_X + BEAM_REACH, FLOOR, BUG_TUNING.width, BUG_TUNING.height);

    expect(boxesOverlap(beamBox(HERO_X, FLOOR, 1), bug)).toBe(true);
  });

  test("el haz no toca a un bug que está en una plataforma por encima", () => {
    const STEP = 36; // la altura de un escalón de la sala
    const bug = standingBox(HERO_X + BEAM_REACH, FLOOR - STEP, BUG_TUNING.width, BUG_TUNING.height);

    expect(boxesOverlap(beamBox(HERO_X, FLOOR, 1), bug)).toBe(false);
  });

  // Un bug que persigue se detiene al llegar al héroe (chaseReach). Ahí, encima
  // de él, el haz tiene que seguir alcanzándolo mire el héroe a donde mire: si
  // no, el mito sería imbatible justo cuando más aprieta.
  const ON_TOP_OF_THE_HERO = [
    { title: "el bug queda un poco a la izquierda, el héroe mira a la derecha", offset: -BUG_TUNING.chaseReach, facing: 1 },
    { title: "el bug queda un poco a la derecha, el héroe mira a la derecha", offset: BUG_TUNING.chaseReach, facing: 1 },
    { title: "el bug queda un poco a la izquierda, el héroe mira a la izquierda", offset: -BUG_TUNING.chaseReach, facing: -1 },
    { title: "el bug queda un poco a la derecha, el héroe mira a la izquierda", offset: BUG_TUNING.chaseReach, facing: -1 },
  ];

  for (const testCase of ON_TOP_OF_THE_HERO) {
    test(`el haz alcanza a un bug que ya llegó al héroe: ${testCase.title}`, () => {
      const bug = standingBox(HERO_X + testCase.offset, FLOOR, BUG_TUNING.width, BUG_TUNING.height);

      expect(boxesOverlap(beamBox(HERO_X, FLOOR, testCase.facing), bug)).toBe(true);
    });
  }
});

test.describe("Ajuste — los valores se sostienen entre sí", () => {
  test("el héroe corre más que un bug que persigue: se le puede dejar atrás", () => {
    expect(BUG_TUNING.chaseSpeed).toBeLessThan(HERO_TUNING.runSpeed);
  });

  test("un bug persigue más rápido de lo que patrulla", () => {
    expect(BUG_TUNING.chaseSpeed).toBeGreaterThan(BUG_TUNING.patrolSpeed);
  });

  // Mientras sale despedido no se le puede volver a golpear: el retroceso
  // termina antes de que acabe la invulnerabilidad.
  test("el retroceso dura menos que la invulnerabilidad", () => {
    expect(HERO_TUNING.hurtMs).toBeLessThan(HERO_TUNING.invulnerableMs);
  });

  test("el héroe entra a la sala con al menos un punto de vida", () => {
    expect(HERO_TUNING.maxHp).toBeGreaterThanOrEqual(1);
  });

  // El anuncio tiene que verse: al menos un apagado y un encendido completos.
  test("el anuncio del ataque dura al menos dos parpadeos", () => {
    expect(BUG_TUNING.windupMs).toBeGreaterThanOrEqual(BUG_TUNING.windupBlinkMs * 2);
  });

  test("la pausa de lectura más corta no dura más que la más larga", () => {
    expect(BUG_TUNING.revealMinMs).toBeLessThanOrEqual(BUG_TUNING.revealMaxMs);
  });

  // Los golpes del primer tramo de la pausa se ignoran. Si ese tramo durase
  // tanto como la pausa más corta, nunca habría ocasión de adelantar el veredicto.
  test("el tramo en que los golpes se ignoran acaba antes que la pausa más corta", () => {
    expect(BUG_TUNING.revealLockMs).toBeLessThan(BUG_TUNING.revealMinMs);
  });

  // El haz sigue encendido unos cuadros después de revelar al bug. Si el tramo
  // protegido durase menos que el haz, ese mismo golpe se saltaría la pausa.
  test("ese tramo dura más que el haz: el golpe que revela no adelanta el veredicto", () => {
    expect(BUG_TUNING.revealLockMs).toBeGreaterThan(HERO_TUNING.beamDurationMs);
  });

  test("una escama cabe dentro de la caja del héroe: se recoge al pasar", () => {
    expect(SCALE_TUNING.size).toBeLessThan(HERO_TUNING.height);
  });
});

test.describe("Colores de escena — verdad y mito usan los semánticos del proyecto", () => {
  /** Un color de escena (número de Phaser) como lo escribe Tailwind: "#rrggbb". */
  const hexOf = (color: number) => `#${color.toString(16).padStart(6, "0")}`;

  /** Lee un color del tema de Tailwind por su ruta, en minúsculas. */
  const themeColor = (...path: string[]) =>
    String(
      path.reduce<unknown>(
        (node, key) => (node instanceof Object ? Reflect.get(node, key) : undefined),
        tailwindConfig.theme?.extend?.colors,
      ),
    ).toLowerCase();

  const CASES = [
    { title: "verdad = koatl-pass", scene: FUNDAMENTOS_COLORS.bugTrue, token: "pass" },
    { title: "mito = koatl-fail", scene: FUNDAMENTOS_COLORS.bugMyth, token: "fail" },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(hexOf(testCase.scene)).toBe(themeColor("koatl", testCase.token));
    });
  }

  test("un bug con el veredicto oculto no lleva ninguno de los dos", () => {
    expect([FUNDAMENTOS_COLORS.bugTrue, FUNDAMENTOS_COLORS.bugMyth]).not.toContain(
      FUNDAMENTOS_COLORS.bugHidden,
    );
  });
});
