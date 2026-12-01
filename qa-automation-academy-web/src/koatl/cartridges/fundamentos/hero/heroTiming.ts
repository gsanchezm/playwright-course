// Ventanas de tiempo del héroe. Solo tipos y una función pura: no importa
// Phaser ni lleva reloj propio, así que también se puede probar sin navegador.
import type { HeroTuning } from "../config";
import type { HeroSignals } from "./heroStates";

/** Todavía no ha pasado: cualquier "hace cuánto que…" da infinito. */
export const NEVER = Number.NEGATIVE_INFINITY;

/** Instantes del reloj del juego que el héroe recuerda, en ms. */
export type HeroInstants = {
  /** La última vez que tuvo suelo bajo los pies. */
  readonly groundedAt: number;
  /** La última vez que se pidió saltar. */
  readonly jumpPressedAt: number;
  /** Cuándo empezó el último ataque. */
  readonly attackStartedAt: number;
};

/** Los datos de ajuste que son márgenes de tiempo. */
export type HeroTimeWindows = Pick<
  HeroTuning,
  "coyoteMs" | "jumpBufferMs" | "attackCooldownMs" | "beamDurationMs"
>;

/** Las señales del héroe que dependen del tiempo. */
export type TimedSignals = Pick<
  HeroSignals,
  "jumpRequested" | "attackRequested" | "attackOver"
>;

export type TimedSignalsInput = {
  /** El instante actual del reloj del juego, en ms. */
  readonly now: number;
  readonly instants: HeroInstants;
  readonly tuning: HeroTimeWindows;
  /** Se acaba de pulsar atacar en este cuadro. */
  readonly attackPressed: boolean;
};

/**
 * Qué puede pasar en este cuadro según el tiempo transcurrido. Cada ventana
 * incluye su borde: a los 90 ms exactos de un margen de 90 ms todavía vale.
 */
export function timedSignals({
  now,
  instants,
  tuning,
  attackPressed,
}: TimedSignalsInput): TimedSignals {
  const sinceJumpPressed = now - instants.jumpPressedAt;
  const sinceGrounded = now - instants.groundedAt;
  const sinceAttackStarted = now - instants.attackStartedAt;

  return {
    // Salto pedido hace poco (buffer) y suelo pisado hace poco (coyote time).
    jumpRequested:
      sinceJumpPressed <= tuning.jumpBufferMs &&
      sinceGrounded <= tuning.coyoteMs,
    attackRequested:
      attackPressed && sinceAttackStarted >= tuning.attackCooldownMs,
    attackOver: sinceAttackStarted >= tuning.beamDurationMs,
  };
}
