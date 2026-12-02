// Marcador provisional de la zona de texto: vida y escamas. No importa Phaser
// ni React: son datos y funciones puras, y por eso se prueban sin navegador.
//
// El juego no manda "el marcador": emite eventos por el bus y el marcador se
// deduce de ellos. Así `scalesEarned` es el mismo evento que escuchará save/
// cuando llegue la fase de progreso. Lo sustituye el HUD de la fase 6.
import type { KoatlEvents } from "@/koatl/engine/events";

export type Scoreboard = {
  /** Sin valor hasta que el juego la anuncia por primera vez. */
  readonly health: KoatlEvents["heroHealth"] | undefined;
  /** Escamas recogidas en la sala desde que empezó o se reinició. */
  readonly scales: number;
};

export const EMPTY_SCOREBOARD: Scoreboard = { health: undefined, scales: 0 };

/** Los eventos del bus que cambian el marcador: quien lo pinta se suscribe a estos. */
export const SCOREBOARD_EVENTS = [
  "heroHealth",
  "scalesEarned",
  "roomReset",
] as const;

export type ScoreboardEvent = (typeof SCOREBOARD_EVENTS)[number];

type ScoreboardUpdates = {
  readonly [Type in ScoreboardEvent]: (
    board: Scoreboard,
    payload: KoatlEvents[Type],
  ) => Scoreboard;
};

/** Qué le hace cada evento al marcador. Agregar un evento es agregar una fila. */
export const SCOREBOARD_UPDATES: ScoreboardUpdates = {
  heroHealth: (board, health) => ({ ...board, health }),
  scalesEarned: (board, { amount }) => ({
    ...board,
    scales: board.scales + amount,
  }),
  // Las escamas de la sala vuelven a cero con ella. La vida llena la anuncia
  // el juego con su propio `heroHealth`, justo después.
  roomReset: (board) => ({ ...board, scales: 0 }),
};
