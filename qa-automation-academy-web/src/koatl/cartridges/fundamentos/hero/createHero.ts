import type Phaser from "phaser";
import { arcadeBodyOf } from "@/koatl/engine/arcade";
import { HALF, ORIGIN } from "@/koatl/engine/config";
import type { StatePatch } from "@/koatl/engine/events";
import type { ActionFrame } from "@/koatl/engine/input";
import type { HeroTuning } from "../config";
import type { Point } from "../rooms/types";
import {
  HERO_STATES,
  nextTransition,
  type HeroEffect,
  type HeroSignals,
  type HeroState,
  type HeroTransition,
} from "./heroStates";
import { NEVER, timedSignals, type HeroInstants } from "./heroTiming";

export type HeroOptions = {
  /** Centro en X, pies en Y. */
  readonly spawn: Point;
  readonly tuning: HeroTuning;
  readonly colors: { readonly hero: number; readonly beam: number };
};

export type Hero = {
  /** El rectángulo del héroe: lo sigue la cámara y choca con los sólidos. */
  readonly sprite: Phaser.GameObjects.Rectangle;
  /** Zona de impacto del haz. Su cuerpo solo está activo mientras dura el ataque. */
  readonly beam: Phaser.GameObjects.Rectangle;
  /** Un cuadro de juego: lee las acciones y decide. `now` es el reloj del juego. */
  update(input: ActionFrame, now: number): void;
  /** Estado observable, para el puente de estado. */
  snapshot(): StatePatch;
};

const FACING_RIGHT = 1;

/**
 * Héroe placeholder: un rectángulo con cuerpo de Arcade Physics.
 *
 * Es una fábrica, no una clase que herede de un Game Object: el héroe TIENE un
 * rectángulo y un cuerpo (composición), y su estado vive en este closure.
 */
export function createHero(
  scene: Phaser.Scene,
  { spawn, tuning, colors }: HeroOptions,
): Hero {
  const sprite = scene.add
    .rectangle(spawn.x, spawn.y, tuning.width, tuning.height, colors.hero)
    .setOrigin(ORIGIN.center, ORIGIN.end);
  scene.physics.add.existing(sprite);
  const body = arcadeBodyOf(sprite);
  body.setGravityY(tuning.gravity);
  body.setMaxVelocityY(tuning.maxFallSpeed);
  body.setCollideWorldBounds(true);

  const beam = scene.add
    .rectangle(spawn.x, spawn.y, tuning.beamWidth, tuning.beamHeight, colors.beam)
    .setVisible(false);
  scene.physics.add.existing(beam);
  const beamBody = arcadeBodyOf(beam);
  beamBody.setAllowGravity(false);
  beamBody.setEnable(false);
  // Del centro del héroe al centro del haz, que nace pegado a su costado.
  const beamReach = (tuning.width + tuning.beamWidth) * HALF;

  let state: HeroState = "fall";
  let stateSince = 0;
  let facing = FACING_RIGHT;
  // Lo que el héroe recuerda del reloj del juego. Qué se deduce de estos
  // instantes (márgenes de salto, enfriamiento, fin del haz) lo decide la
  // función pura timedSignals; aquí solo se apuntan.
  let instants: HeroInstants = {
    groundedAt: NEVER,
    jumpPressedAt: NEVER,
    attackStartedAt: NEVER,
  };
  const remember = (known: Partial<HeroInstants>): void => {
    instants = { ...instants, ...known };
  };

  const effects: Readonly<
    Record<HeroEffect, (signals: HeroSignals, now: number) => void>
  > = {
    startJump: () => {
      body.setVelocityY(-tuning.jumpSpeed);
      // Gastados: ni el margen de borde ni el salto pedido valen dos veces.
      remember({ groundedAt: NEVER, jumpPressedAt: NEVER });
    },
    startAttack: (signals, now) => {
      remember({ attackStartedAt: now });
      // En el suelo se planta; en el aire conserva el impulso.
      if (signals.grounded) body.setVelocityX(0);
    },
  };

  const steer = (direction: number): void => {
    body.setVelocityX(direction * tuning.runSpeed);
    facing = direction || facing;
  };

  // Soltar el salto mientras sube limita la velocidad de subida: salto corto.
  const cutJump = (): void => {
    body.setVelocityY(Math.max(body.velocity.y, -tuning.jumpCutSpeed));
  };

  const placeBeam = (active: boolean): void => {
    beam.setVisible(active);
    beamBody.setEnable(active);
    beam.setPosition(body.center.x + facing * beamReach, body.center.y);
  };

  const readSignals = (input: ActionFrame, now: number): HeroSignals => {
    // Recién saltado, el cuerpo todavía "toca" el suelo hasta el siguiente paso
    // de física: por eso además se exige que no vaya hacia arriba.
    const grounded = body.onFloor() && body.velocity.y >= 0;
    if (grounded) remember({ groundedAt: now });
    if (input.justPressed("jump")) remember({ jumpPressedAt: now });

    return {
      grounded,
      rising: body.velocity.y < 0,
      moving: input.isDown("left") !== input.isDown("right"),
      ...timedSignals({
        now,
        instants,
        tuning,
        attackPressed: input.justPressed("attack"),
      }),
    };
  };

  // Cruza una transición: cambia de estado y, si la transición trae efecto, lo aplica.
  const enter = (
    transition: HeroTransition,
    signals: HeroSignals,
    now: number,
  ): void => {
    state = transition.to;
    stateSince = now;
    if (!transition.effect) return;
    effects[transition.effect](signals, now);
  };

  const update = (input: ActionFrame, now: number): void => {
    const signals = readSignals(input, now);
    const transition = nextTransition(state, signals);
    if (transition) enter(transition, signals, now);

    const rules = HERO_STATES[state];
    const direction =
      Number(input.isDown("right")) - Number(input.isDown("left"));
    if (rules.steers) steer(direction);
    if (rules.cutsJump && !input.isDown("jump")) cutJump();
    placeBeam(rules.beam);
  };

  const snapshot = (): StatePatch => ({
    "hero-state": state,
    "hero-state-since": stateSince,
    "hero-x": Math.round(body.center.x),
    "hero-y": Math.round(body.bottom),
  });

  return { sprite, beam, update, snapshot };
}
