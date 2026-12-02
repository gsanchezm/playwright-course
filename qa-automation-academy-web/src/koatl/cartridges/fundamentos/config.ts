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
  /** Puntos de vida con los que entra a la sala. */
  readonly maxHp: number;
  /** Tras un golpe, cuánto tiempo no puede recibir otro, en ms de reloj de juego. */
  readonly invulnerableMs: number;
  /** Tras un golpe, cuánto tiempo sale despedido sin poder dirigirse, en ms. */
  readonly hurtMs: number;
  /** Velocidad del retroceso al recibir un golpe, en px/s: hacia atrás y hacia arriba. */
  readonly knockbackSpeedX: number;
  readonly knockbackSpeedY: number;
  /** Opacidad del héroe mientras es invulnerable (1 = opaco): se ve que no le pueden dar. */
  readonly invulnerableAlpha: number;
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
  maxHp: 3,
  invulnerableMs: 1200,
  hurtMs: 250,
  knockbackSpeedX: 120,
  knockbackSpeedY: 160,
  invulnerableAlpha: 0.5,
};

/**
 * Comportamiento de los bugs. Como con el héroe, cambiar cómo se sienten es
 * cambiar un número de aquí.
 */
export type BugTuning = {
  /** Caja de colisión, en píxeles lógicos. */
  readonly width: number;
  readonly height: number;
  /** Gravedad del bug, en px/s²: si persiguiendo se sale de una plataforma, cae. */
  readonly gravity: number;
  /** Velocidad al patrullar, en px/s. */
  readonly patrolSpeed: number;
  /** Velocidad al perseguir, en px/s. Menor que la del héroe: se le puede dejar atrás. */
  readonly chaseSpeed: number;
  /** A esta distancia o menos del héroe, en px, el bug que persigue ya llegó y se queda quieto. */
  readonly chaseReach: number;
  /**
   * Pausa de lectura, en ms de reloj de juego: lo que el bug queda congelado,
   * con su afirmación a la vista, antes de mostrarse el veredicto. No es fija:
   * dura tantos ms por cada palabra de la afirmación que se está leyendo…
   */
  readonly revealMsPerWord: number;
  /** …pero nunca menos que esto: hasta la frase más corta se queda un momento… */
  readonly revealMinMs: number;
  /** …ni más que esto: una frase larga no detiene el juego sin fin. */
  readonly revealMaxMs: number;
  /**
   * Primer tramo de la pausa de lectura, en ms: los golpes de haz al bug
   * todavía se ignoran. Pasado ese tramo, un golpe adelanta el veredicto.
   * Tiene que durar más que el haz, o el mismo golpe que revela al bug se
   * saltaría su pausa.
   */
  readonly revealLockMs: number;
  /** Anuncio del ataque, en ms: lo que un mito espera, parpadeando, antes de perseguir. */
  readonly windupMs: number;
  /** Cada cuánto cambia de visible a invisible mientras anuncia, en ms. */
  readonly windupBlinkMs: number;
  /**
   * Si un golpe de haz derrota al mito mientras anuncia su ataque. En false, el
   * anuncio es invulnerable y solo cae persiguiendo. Es un dato para poder
   * invertirlo después de jugarlo. Antes de invertirlo: el haz que adelanta el
   * veredicto de un mito sigue encendido un momento, así que con true ese
   * mismo golpe lo derrotaría nada más empezar el anuncio.
   */
  readonly vulnerableDuringWindup: boolean;
  /** Cuánto tarda en desvanecerse un bug ya resuelto, en ms. */
  readonly fadeMs: number;
};

export const BUG_TUNING: BugTuning = {
  width: 16,
  height: 14,
  gravity: 900,
  patrolSpeed: 30,
  chaseSpeed: 60,
  chaseReach: 1,
  revealMsPerWord: 350,
  revealMinMs: 3000,
  revealMaxMs: 6000,
  revealLockMs: 1000,
  windupMs: 800,
  windupBlinkMs: 100,
  vulnerableDuringWindup: false,
  fadeMs: 300,
};

/** Las escamas que sueltan los bugs resueltos. */
export type ScaleTuning = {
  /** Lado del cuadrado, en píxeles lógicos. */
  readonly size: number;
};

export const SCALE_TUNING: ScaleTuning = {
  size: 6,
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
  /** Un bug con el veredicto todavía oculto. */
  bugHidden: 0x9a8fb5,
  /**
   * Veredicto. Son los semánticos del proyecto, los mismos valores que los
   * tokens koatl-pass y koatl-fail de tailwind.config.ts: verdad = pass,
   * mito = fail. tests/unit/koatl/roomData.spec.ts comprueba que coinciden.
   */
  bugTrue: 0x3ddc84,
  bugMyth: 0xe5484d,
  scale: 0x8fd3ff,
} as const;
