// Vida del héroe. Solo tipos y funciones puras, como heroTiming: no importa
// Phaser ni lleva reloj propio.
import type { HeroTuning } from "../config";

/** Los datos de ajuste que son ventanas de tiempo tras un golpe. */
export type HealthWindows = Pick<HeroTuning, "invulnerableMs" | "hurtMs">;

/** Lo que se deduce del último golpe en este cuadro. */
export type HealthSignals = {
  /** Todavía no puede recibir otro golpe. */
  readonly invulnerable: boolean;
  /** Está tocando a un bug hostil y el golpe cuenta. */
  readonly hurtRequested: boolean;
  /** El retroceso del último golpe ya duró lo suyo. */
  readonly hurtOver: boolean;
};

export type HealthSignalsInput = {
  /** El instante actual del reloj del juego, en ms. */
  readonly now: number;
  /** Cuándo recibió el último golpe (NEVER si no ha recibido ninguno). */
  readonly hurtAt: number;
  readonly tuning: HealthWindows;
  /** Está tocando a un bug hostil en este cuadro. */
  readonly touchingHostile: boolean;
};

/**
 * Qué puede pasar en este cuadro según el tiempo desde el último golpe. Cada
 * ventana incluye su borde: a los 1200 ms exactos de una invulnerabilidad de
 * 1200 ms todavía no le pueden dar.
 */
export function healthSignals({
  now,
  hurtAt,
  tuning,
  touchingHostile,
}: HealthSignalsInput): HealthSignals {
  const sinceHurt = now - hurtAt;
  const invulnerable = sinceHurt <= tuning.invulnerableMs;

  return {
    invulnerable,
    hurtRequested: touchingHostile && !invulnerable,
    hurtOver: sinceHurt >= tuning.hurtMs,
  };
}

/** Puntos de vida después de un golpe: uno menos, sin bajar de cero. */
export function hpAfterHit(hp: number): number {
  return Math.max(0, hp - 1);
}

/**
 * Hacia dónde sale despedido: se aleja de quien lo golpea. Si están en la misma
 * X, sale hacia atrás (al revés de donde mira).
 */
export function knockbackDirection(
  heroX: number,
  threatX: number,
  facing: number,
): number {
  return Math.sign(heroX - threatX) || -Math.sign(facing);
}
