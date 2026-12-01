// Datos de ajuste del cartucho Fundamentos. Solo datos: este archivo no importa
// nada (ni Phaser ni otros módulos), así que también lo pueden leer los tests
// e2e para comparar contra los mismos valores que usa el juego.

/**
 * Sensación del héroe. Cambiar cómo se mueve es cambiar un número de aquí;
 * ninguna escena ni entidad lleva números propios.
 */
export type HeroTuning = {
  /** Caja de colisión, en píxeles lógicos. */
  readonly width: number;
  readonly height: number;
  /** Velocidad al caminar, en px/s. */
  readonly runSpeed: number;
  /** Gravedad del héroe, en px/s². */
  readonly gravity: number;
  /** Velocidad inicial del salto, en px/s (hacia arriba). */
  readonly jumpSpeed: number;
  /** Tope de subida al soltar el salto antes de tiempo, en px/s: salto corto. */
  readonly jumpCutSpeed: number;
  /** Velocidad máxima de caída, en px/s. */
  readonly maxFallSpeed: number;
  /** Margen para saltar justo después de salir de un borde, en ms. */
  readonly coyoteMs: number;
  /** Margen para saltar si se pulsó justo antes de tocar el suelo, en ms. */
  readonly jumpBufferMs: number;
  /** Zona de impacto del haz de luz, en píxeles lógicos. */
  readonly beamWidth: number;
  readonly beamHeight: number;
  /** Cuánto dura encendido el haz, en ms de reloj de juego. */
  readonly beamDurationMs: number;
  /** Tiempo mínimo entre el inicio de un ataque y el del siguiente, en ms. */
  readonly attackCooldownMs: number;
};

export const HERO_TUNING: HeroTuning = {
  width: 12,
  height: 24,
  runSpeed: 90,
  gravity: 900,
  jumpSpeed: 280,
  jumpCutSpeed: 90,
  maxFallSpeed: 360,
  coyoteMs: 90,
  jumpBufferMs: 90,
  beamWidth: 28,
  beamHeight: 10,
  beamDurationMs: 120,
  attackCooldownMs: 350,
};

/**
 * Colores de ambientación, en el formato numérico de Phaser. No son tokens de
 * Tailwind: jade y oro se reservan para el hub y el HUD.
 */
export const FUNDAMENTOS_COLORS = {
  background: 0x3d4a5c,
  solid: 0x1b222c,
  hero: 0xe8e6df,
  beam: 0xffe9a8,
} as const;
