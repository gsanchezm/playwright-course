// Ventanas de tiempo de un bug. Solo tipos y funciones puras: no importa Phaser
// ni lleva reloj propio, así que también se puede probar sin navegador.
import type { BugTuning } from "../config";
import type { BugSignals } from "./bugStates";

/** Los datos de ajuste que dicen a qué ritmo se lee. */
export type ReadingPace = Pick<
  BugTuning,
  "revealMsPerWord" | "revealMinMs" | "revealMaxMs"
>;

/**
 * Cuánto dura la pausa de lectura de un texto de `wordCount` palabras, en ms:
 * tantos por palabra, sin bajar del mínimo ni pasar del máximo. Leer una frase
 * de quince palabras lleva más que leer una de ocho.
 */
export function revealPauseMs(wordCount: number, pace: ReadingPace): number {
  const atReadingPace = wordCount * pace.revealMsPerWord;
  return Math.min(pace.revealMaxMs, Math.max(pace.revealMinMs, atReadingPace));
}

/** Los plazos de UN bug, en ms de reloj de juego. */
export type BugTimeWindows = {
  /** Su pausa de lectura: depende de cuántas palabras tiene su afirmación. */
  readonly revealMs: number;
  /** Primer tramo de esa pausa, en el que los golpes de haz se ignoran. */
  readonly revealLockMs: number;
  /** Lo que dura el anuncio de su ataque, si resulta ser un mito. */
  readonly windupMs: number;
};

/** Los datos de ajuste de los que salen los plazos de un bug. */
export type BugTimeTuning = ReadingPace &
  Pick<BugTuning, "revealLockMs" | "windupMs">;

/**
 * Los plazos del bug que lleva una afirmación de `wordCount` palabras. De un
 * bug a otro solo cambia la pausa de lectura; los demás son los del ajuste.
 */
export function bugTimeWindows(
  wordCount: number,
  tuning: BugTimeTuning,
): BugTimeWindows {
  return {
    revealMs: revealPauseMs(wordCount, tuning),
    revealLockMs: tuning.revealLockMs,
    windupMs: tuning.windupMs,
  };
}

/** Las señales del bug que dependen del tiempo. */
export type BugTimedSignals = Pick<
  BugSignals,
  "revealOver" | "revealLockOver" | "windupOver"
>;

export type BugTimedSignalsInput = {
  /** El instante actual del reloj del juego, en ms. */
  readonly now: number;
  /** Cuándo entró el bug a su estado actual. */
  readonly stateSince: number;
  /** Los plazos de ese bug. */
  readonly windows: BugTimeWindows;
};

/**
 * Qué plazos se han cumplido desde que el bug entró a su estado. Cada plazo
 * incluye su borde: a los 3000 ms exactos de una pausa de 3000 ms, se acabó.
 * La tabla de estados decide cuál le importa a cada estado.
 */
export function bugTimedSignals({
  now,
  stateSince,
  windows,
}: BugTimedSignalsInput): BugTimedSignals {
  const inState = now - stateSince;

  return {
    revealOver: inState >= windows.revealMs,
    revealLockOver: inState >= windows.revealLockMs,
    windupOver: inState >= windows.windupMs,
  };
}

const EVEN = 2;

/**
 * Parpadeo: visible en los tramos pares, invisible en los impares. `elapsedMs`
 * es lo que lleva parpadeando y `blinkMs` lo que dura cada tramo.
 */
export function blinkVisible(elapsedMs: number, blinkMs: number): boolean {
  return Math.floor(elapsedMs / blinkMs) % EVEN === 0;
}

/** Opacidad de algo que se desvanece: de 1 a 0 en `fadeMs`, y ahí se queda. */
export function fadeAlpha(elapsedMs: number, fadeMs: number): number {
  return Math.max(0, 1 - elapsedMs / fadeMs);
}
