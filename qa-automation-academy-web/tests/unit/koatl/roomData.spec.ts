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
} from "@/koatl/cartridges/fundamentos/config";
import { TEST_ROOM } from "@/koatl/cartridges/fundamentos/rooms/testRoom";
import type { BugSpawn } from "@/koatl/cartridges/fundamentos/rooms/types";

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
