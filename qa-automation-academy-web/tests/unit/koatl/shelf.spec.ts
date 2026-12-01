import { test, expect } from "@playwright/test";
import type {
  CartridgeAvailability,
  CartridgeId,
  CartridgeMeta,
} from "@/koatl/cartridges";
import {
  buildShelf,
  completionRatio,
  pickContinueTarget,
  resolveShelfState,
  shelfCounters,
  summarizeShelf,
  type ShelfEntry,
  type ShelfState,
} from "@/koatl/hub/shelf";
import type { CartridgeProgress } from "@/koatl/save/progress";

// Derivaciones del estante (hub/shelf.ts): entran el registro de cartuchos y el
// progreso guardado, y salen datos listos para pintar. Son funciones puras, así
// que aquí se prueban todas sus combinaciones con una fila por caso. Lo que se
// VE con cada estado (chip, color del cartucho, botón) lo comprueban los e2e.

// --- Datos de prueba: se construyen aquí para no depender del registro real.

const meta = (
  id: CartridgeId,
  availability: CartridgeAvailability,
): CartridgeMeta => ({
  id,
  titleKey: `cartridge.${id}.title`,
  subtitleKey: `cartridge.${id}.subtitle`,
  availability,
  level: 1,
});

const entry = (id: CartridgeId, state: ShelfState): ShelfEntry => ({
  meta: meta(id, "available"),
  state,
});

const NOTHING: CartridgeProgress = { completedRooms: [], scales: 0, completed: false };
const ONE_ROOM: CartridgeProgress = { completedRooms: ["sala-1"], scales: 0, completed: false };
const ONLY_SCALES: CartridgeProgress = { completedRooms: [], scales: 3, completed: false };
const COMPLETED: CartridgeProgress = { completedRooms: ["sala-1"], scales: 3, completed: true };
// Marcado como completado sin nada más: sigue siendo "completado".
const ONLY_COMPLETED: CartridgeProgress = { completedRooms: [], scales: 0, completed: true };

test.describe("Estante — estado visible de un cartucho", () => {
  // Precedencia: bloqueado → completado → en progreso → disponible.
  const CASES = [
    { title: "disponible y sin jugar → disponible", availability: "available", progress: NOTHING, expected: "available" },
    { title: "disponible con una sala hecha → en progreso", availability: "available", progress: ONE_ROOM, expected: "progress" },
    { title: "disponible con escamas pero sin salas → en progreso", availability: "available", progress: ONLY_SCALES, expected: "progress" },
    { title: "disponible y completado → completado", availability: "available", progress: COMPLETED, expected: "done" },
    { title: "completado gana a en progreso", availability: "available", progress: ONLY_COMPLETED, expected: "done" },
    { title: "bloqueado y sin jugar → bloqueado", availability: "locked", progress: NOTHING, expected: "locked" },
    // Un cartucho bloqueado en el registro sigue bloqueado aunque haya
    // progreso guardado (de otra versión, o tocado a mano).
    { title: "bloqueado con progreso → sigue bloqueado", availability: "locked", progress: ONE_ROOM, expected: "locked" },
    { title: "bloqueado y completado → sigue bloqueado", availability: "locked", progress: COMPLETED, expected: "locked" },
  ] as const;

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(
        resolveShelfState(
          meta("fundamentos", testCase.availability),
          testCase.progress,
        ),
      ).toBe(testCase.expected);
    });
  }
});

test.describe("Estante — del registro y el progreso a las entradas", () => {
  test("cada cartucho recibe el estado de SU progreso, en el orden del registro", () => {
    const registry = [meta("fundamentos", "available"), meta("fortaleza", "locked")];
    const shelf = buildShelf(registry, {
      cartridges: { fundamentos: ONE_ROOM, fortaleza: COMPLETED },
    });

    expect(shelf).toEqual([
      { meta: registry[0], state: "progress" },
      { meta: registry[1], state: "locked" },
    ]);
  });

  test("un cartucho sin progreso guardado cuenta como no jugado", () => {
    const registry = [meta("fundamentos", "available")];

    expect(buildShelf(registry, { cartridges: {} })).toEqual([
      { meta: registry[0], state: "available" },
    ]);
  });
});

test.describe("Estante — resumen", () => {
  const CASES = [
    { title: "estante vacío", shelf: [], expected: { total: 0, done: 0, inProgress: 0 } },
    {
      title: "uno disponible y uno bloqueado: ninguno cuenta como empezado",
      shelf: [entry("fundamentos", "available"), entry("fortaleza", "locked")],
      expected: { total: 2, done: 0, inProgress: 0 },
    },
    {
      title: "uno en progreso y uno completado",
      shelf: [entry("fundamentos", "progress"), entry("fortaleza", "done")],
      expected: { total: 2, done: 1, inProgress: 1 },
    },
    {
      title: "todos completados",
      shelf: [entry("fundamentos", "done"), entry("fortaleza", "done")],
      expected: { total: 2, done: 2, inProgress: 0 },
    },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(summarizeShelf(testCase.shelf)).toEqual(testCase.expected);
    });
  }
});

test.describe("Estante — contadores del encabezado", () => {
  const CASES = [
    {
      title: "solo se listan los contadores mayores que cero",
      summary: { total: 2, done: 0, inProgress: 1 },
      expected: [
        { key: "hub.shelf.count.cartridges", count: 2, priority: "primary" },
        { key: "hub.shelf.count.progress", count: 1, priority: "secondary" },
      ],
    },
    {
      title: "con todo a la vez, en orden: total, completados, en progreso",
      summary: { total: 3, done: 1, inProgress: 2 },
      expected: [
        { key: "hub.shelf.count.cartridges", count: 3, priority: "primary" },
        { key: "hub.shelf.count.done", count: 1, priority: "secondary" },
        { key: "hub.shelf.count.progress", count: 2, priority: "secondary" },
      ],
    },
    { title: "estante vacío: ningún contador", summary: { total: 0, done: 0, inProgress: 0 }, expected: [] },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(shelfCounters(testCase.summary)).toEqual(testCase.expected);
    });
  }
});

test.describe("Estante — lo que mide el anillo", () => {
  const CASES = [
    { title: "nada completado → 0", summary: { total: 2, done: 0, inProgress: 1 }, expected: 0 },
    { title: "uno de dos → 0.5", summary: { total: 2, done: 1, inProgress: 0 }, expected: 0.5 },
    { title: "todos → 1", summary: { total: 2, done: 2, inProgress: 0 }, expected: 1 },
    // Sin cartuchos no se divide entre cero: el anillo se queda vacío.
    { title: "estante vacío → 0, sin dividir entre cero", summary: { total: 0, done: 0, inProgress: 0 }, expected: 0 },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(completionRatio(testCase.summary)).toBe(testCase.expected);
    });
  }
});

test.describe("Estante — a dónde lleva el botón principal", () => {
  const CONTINUE = "hub.intro.continue";
  const START = "hub.intro.start";

  const CASES = [
    { title: "estante vacío → no hay botón", shelf: [], expected: undefined },
    {
      title: "todo bloqueado → no hay botón",
      shelf: [entry("fundamentos", "locked"), entry("fortaleza", "locked")],
      expected: undefined,
    },
    {
      title: "completado y bloqueado: nada que continuar ni empezar → no hay botón",
      shelf: [entry("fundamentos", "done"), entry("fortaleza", "locked")],
      expected: undefined,
    },
    {
      title: "uno disponible → empezar ese",
      shelf: [entry("fundamentos", "available"), entry("fortaleza", "locked")],
      expected: { cartridgeId: "fundamentos", labelKey: START },
    },
    {
      title: "uno en progreso → continuar ese",
      shelf: [entry("fundamentos", "progress"), entry("fortaleza", "locked")],
      expected: { cartridgeId: "fundamentos", labelKey: CONTINUE },
    },
    // Lo empezado gana a lo disponible aunque vaya después en el estante.
    {
      title: "uno disponible y, después, uno en progreso → continuar el empezado",
      shelf: [entry("fundamentos", "available"), entry("fortaleza", "progress")],
      expected: { cartridgeId: "fortaleza", labelKey: CONTINUE },
    },
    {
      title: "dos en progreso → el primero del estante",
      shelf: [entry("fundamentos", "progress"), entry("fortaleza", "progress")],
      expected: { cartridgeId: "fundamentos", labelKey: CONTINUE },
    },
    {
      title: "uno completado y uno disponible → empezar el disponible",
      shelf: [entry("fundamentos", "done"), entry("fortaleza", "available")],
      expected: { cartridgeId: "fortaleza", labelKey: START },
    },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(pickContinueTarget(testCase.shelf)).toEqual(testCase.expected);
    });
  }
});
