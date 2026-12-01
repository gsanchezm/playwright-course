import { test, expect } from "@playwright/test";
import {
  EMPTY_SCOREBOARD,
  SCOREBOARD_EVENTS,
  SCOREBOARD_UPDATES,
  type Scoreboard,
} from "@/koatl/ui/scoreboard";

// Marcador provisional (ui/scoreboard.ts): vida y escamas en una línea, dentro
// de la zona de texto. El juego no le manda "el marcador": emite eventos por el
// bus (la vida cambió, se ganaron escamas, la sala se reinició) y el marcador
// se deduce de ellos. Cada evento tiene su función pura: entra el marcador de
// antes y lo que trae el evento, sale el marcador nuevo.

const FULL_HEALTH = { hp: 3, maxHp: 3 };

/** Un marcador a media partida: una vida perdida y dos escamas. */
const MID_GAME: Scoreboard = { health: { hp: 2, maxHp: 3 }, scales: 2 };

test.describe("Marcador — antes de que el juego diga nada", () => {
  test("no hay vida que mostrar y las escamas están a cero", () => {
    expect(EMPTY_SCOREBOARD).toEqual({ health: undefined, scales: 0 });
  });

  // La zona de texto se suscribe a la lista SCOREBOARD_EVENTS: un evento con
  // función pero fuera de la lista nunca llegaría al marcador.
  test("la lista de eventos a escuchar y la tabla de funciones coinciden", () => {
    expect([...SCOREBOARD_EVENTS].sort()).toEqual(
      Object.keys(SCOREBOARD_UPDATES).sort(),
    );
  });
});

test.describe("Marcador — la vida cambió", () => {
  const CASES = [
    { title: "el primer aviso pone la vida y no toca las escamas", before: EMPTY_SCOREBOARD, health: FULL_HEALTH, expected: { health: FULL_HEALTH, scales: 0 } },
    { title: "un golpe baja la vida y conserva las escamas", before: MID_GAME, health: { hp: 1, maxHp: 3 }, expected: { health: { hp: 1, maxHp: 3 }, scales: 2 } },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(
        SCOREBOARD_UPDATES.heroHealth(testCase.before, testCase.health),
      ).toEqual(testCase.expected);
    });
  }
});

test.describe("Marcador — se ganaron escamas", () => {
  const CASES = [
    { title: "la primera escama", before: EMPTY_SCOREBOARD, amount: 1, expected: 1 },
    { title: "se suman a las que ya había", before: MID_GAME, amount: 1, expected: 3 },
    { title: "varias de una vez", before: MID_GAME, amount: 3, expected: 5 },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const after = SCOREBOARD_UPDATES.scalesEarned(testCase.before, {
        amount: testCase.amount,
      });

      expect(after.scales).toBe(testCase.expected);
      // La vida no se toca.
      expect(after.health).toEqual(testCase.before.health);
    });
  }
});

test.describe("Marcador — la sala se reinició", () => {
  // Al quedarse sin vida, el héroe reaparece y los bugs vuelven: las escamas de
  // la sala vuelven a cero. Si no, se podrían acumular muriendo a propósito.
  test("las escamas vuelven a cero", () => {
    const after = SCOREBOARD_UPDATES.roomReset(MID_GAME, { roomId: "any" });

    expect(after.scales).toBe(0);
  });

  // La vida llena la anuncia el juego con su propio evento, justo después.
  test("la vida se queda como estaba hasta que el juego la anuncie", () => {
    const after = SCOREBOARD_UPDATES.roomReset(MID_GAME, { roomId: "any" });

    expect(after.health).toEqual(MID_GAME.health);
  });
});

test.describe("Marcador — no cambia el marcador que recibe", () => {
  // Cada función devuelve un marcador nuevo: React solo vuelve a pintar si el
  // objeto es otro, y nadie más ve cambiar el suyo por sorpresa.
  const FROZEN: Scoreboard = Object.freeze({
    health: Object.freeze({ hp: 2, maxHp: 3 }),
    scales: 2,
  });
  const CASES = [
    { title: "al cambiar la vida", update: () => SCOREBOARD_UPDATES.heroHealth(FROZEN, FULL_HEALTH) },
    { title: "al ganar escamas", update: () => SCOREBOARD_UPDATES.scalesEarned(FROZEN, { amount: 1 }) },
    { title: "al reiniciar la sala", update: () => SCOREBOARD_UPDATES.roomReset(FROZEN, { roomId: "any" }) },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(testCase.update()).not.toBe(FROZEN);
      expect(FROZEN).toEqual({ health: { hp: 2, maxHp: 3 }, scales: 2 });
    });
  }
});
