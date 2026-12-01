import { test, expect } from "@playwright/test";
import {
  EMPTY_CARTRIDGE_PROGRESS,
  EMPTY_PROGRESS,
  PROGRESS_STORAGE_KEY,
  isCartridgeProgress,
  isKoatlProgress,
  readProgress,
  safeLocalStorage,
  selectCartridgeProgress,
  type KoatlProgress,
  type ReadableStorage,
} from "@/koatl/save/progress";

// Progreso guardado (save/progress.ts). Lo que hay en localStorage no es de
// fiar: puede estar corrupto, venir de otra versión o haberlo tocado alguien a
// mano. Los guards deciden qué se acepta, y readProgress nunca lanza.
//
// El almacén llega por parámetro, así que aquí no hace falta navegador: basta
// un objeto con getItem. Que el hub entero sobreviva a un valor corrupto lo
// comprueba un caso e2e ("progreso inválido" en tests/e2e/koatl.spec.ts).

const VALID_CARTRIDGE = { completedRooms: ["sala-1"], scales: 3, completed: false };
const VALID_PROGRESS: KoatlProgress = {
  cartridges: { fundamentos: VALID_CARTRIDGE },
};

test.describe("Progreso — guard de un cartucho", () => {
  const CASES = [
    { title: "forma correcta", value: VALID_CARTRIDGE, expected: true },
    { title: "sin salas ni escamas (recién empezado)", value: { completedRooms: [], scales: 0, completed: false }, expected: true },
    { title: "campos de sobra no molestan", value: { ...VALID_CARTRIDGE, extra: "x" }, expected: true },
    { title: "falta un campo", value: { completedRooms: [], scales: 0 }, expected: false },
    { title: "completed como texto", value: { ...VALID_CARTRIDGE, completed: "sí" }, expected: false },
    { title: "scales como texto", value: { ...VALID_CARTRIDGE, scales: "3" }, expected: false },
    { title: "scales negativo", value: { ...VALID_CARTRIDGE, scales: -1 }, expected: false },
    { title: "scales no es un número de verdad (NaN)", value: { ...VALID_CARTRIDGE, scales: Number.NaN }, expected: false },
    { title: "scales infinito", value: { ...VALID_CARTRIDGE, scales: Number.POSITIVE_INFINITY }, expected: false },
    { title: "completedRooms no es una lista", value: { ...VALID_CARTRIDGE, completedRooms: "sala-1" }, expected: false },
    { title: "completedRooms con algo que no es texto", value: { ...VALID_CARTRIDGE, completedRooms: ["sala-1", 2] }, expected: false },
    { title: "null", value: null, expected: false },
    { title: "una lista", value: [VALID_CARTRIDGE], expected: false },
    { title: "un texto", value: "progreso", expected: false },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(isCartridgeProgress(testCase.value)).toBe(testCase.expected);
    });
  }
});

test.describe("Progreso — guard del guardado completo", () => {
  const CASES = [
    { title: "sin cartuchos todavía", value: { cartridges: {} }, expected: true },
    { title: "con un cartucho válido", value: VALID_PROGRESS, expected: true },
    { title: "cartridges no es un objeto", value: { cartridges: 7 }, expected: false },
    { title: "cartridges es una lista", value: { cartridges: [VALID_CARTRIDGE] }, expected: false },
    { title: "falta cartridges", value: {}, expected: false },
    // Un solo cartucho mal formado invalida todo: no se acepta a medias.
    {
      title: "un cartucho válido y otro mal formado",
      value: { cartridges: { fundamentos: VALID_CARTRIDGE, fortaleza: { scales: 1 } } },
      expected: false,
    },
    { title: "null", value: null, expected: false },
    { title: "un número", value: 7, expected: false },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(isKoatlProgress(testCase.value)).toBe(testCase.expected);
    });
  }
});

test.describe("Progreso — lectura con un almacén falso", () => {
  /** Almacén falso: solo tiene lo que se le pone, bajo la clave que sea. */
  const storeWith = (entries: Record<string, string>): ReadableStorage => {
    const saved = new Map(Object.entries(entries));
    return { getItem: (key) => saved.get(key) ?? null };
  };
  const saved = (raw: string) => storeWith({ [PROGRESS_STORAGE_KEY]: raw });

  const CASES = [
    { title: "no hay nada guardado → progreso vacío", storage: storeWith({}), expected: EMPTY_PROGRESS },
    { title: "progreso válido → se devuelve tal cual", storage: saved(JSON.stringify(VALID_PROGRESS)), expected: VALID_PROGRESS },
    { title: "no es JSON → progreso vacío", storage: saved("{esto no es json"), expected: EMPTY_PROGRESS },
    { title: "JSON con otra forma → progreso vacío", storage: saved(JSON.stringify({ cartridges: 7 })), expected: EMPTY_PROGRESS },
    {
      title: "campos de tipo incorrecto → progreso vacío",
      storage: saved(JSON.stringify({ cartridges: { fundamentos: { ...VALID_CARTRIDGE, completed: "sí" } } })),
      expected: EMPTY_PROGRESS,
    },
    { title: "un texto vacío → progreso vacío", storage: saved(""), expected: EMPTY_PROGRESS },
    // Solo se lee la clave versionada: lo guardado bajo otra clave se ignora.
    {
      title: "guardado bajo la clave de otra versión → progreso vacío",
      storage: storeWith({ "koatl:progress:v0": JSON.stringify(VALID_PROGRESS) }),
      expected: EMPTY_PROGRESS,
    },
    // En modo privado, o con el almacenamiento bloqueado, leer puede lanzar.
    {
      title: "el almacén lanza al leer → progreso vacío",
      storage: {
        getItem: () => {
          throw new Error("SecurityError");
        },
      },
      expected: EMPTY_PROGRESS,
    },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(readProgress(testCase.storage)).toEqual(testCase.expected);
    });
  }
});

test.describe("Progreso — acceso seguro a localStorage", () => {
  test("si la ventana entrega su almacén, se usa ese", () => {
    // Un Storage completo pero inerte: aquí solo importa que sea ESE objeto.
    const storage: Storage = {
      length: 0,
      clear: () => {},
      getItem: () => null,
      key: () => null,
      removeItem: () => {},
      setItem: () => {},
    };

    expect(safeLocalStorage({ localStorage: storage })).toBe(storage);
  });

  test("si pedirle el almacén a la ventana lanza, se usa uno vacío", () => {
    // Con las cookies bloqueadas, el propio acceso a window.localStorage lanza.
    const blockedWindow = {
      get localStorage(): Storage {
        throw new Error("SecurityError");
      },
    };

    expect(readProgress(safeLocalStorage(blockedWindow))).toEqual(EMPTY_PROGRESS);
  });
});

test.describe("Progreso — porción de un cartucho", () => {
  const CASES = [
    { title: "cartucho con progreso → el suyo", id: "fundamentos", expected: VALID_CARTRIDGE },
    { title: "cartucho nunca jugado → progreso vacío", id: "fortaleza", expected: EMPTY_CARTRIDGE_PROGRESS },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(selectCartridgeProgress(VALID_PROGRESS, testCase.id)).toEqual(
        testCase.expected,
      );
    });
  }
});
