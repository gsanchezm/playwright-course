import type Phaser from "phaser";
import type { ClaimFacts } from "@/koatl/content/claims";
import { arcadeBodyOf } from "@/koatl/engine/arcade";
import { boxesOverlap, type Box } from "@/koatl/engine/boxes";
import { OPAQUE, ORIGIN } from "@/koatl/engine/config";
import type { BugTuning } from "../config";
import type { BugSpawn, Point } from "../rooms/types";
import { chaseDirection, patrolDirection, type Heading } from "./bugMotion";
import {
  BUG_STATES,
  nextBugTransition,
  type BugEffect,
  type BugLook,
  type BugMotion,
  type BugSignals,
  type BugState,
  type BugTransition,
} from "./bugStates";
import {
  blinkVisible,
  bugTimedSignals,
  bugTimeWindows,
  fadeAlpha,
} from "./bugTiming";

/** Lo que el bug necesita saber del resto de la sala en un cuadro. */
export type BugFrame = {
  /** La caja del haz del héroe, si está encendido. */
  readonly beam: Box | undefined;
  /** Dónde está el héroe, en X: hacia ahí va un bug que persigue. */
  readonly heroX: number;
  /** Hay un bug en su pausa de lectura: el haz no revela a otro. */
  readonly revealBusy: boolean;
};

export type BugOptions = {
  readonly spawn: BugSpawn;
  /**
   * Lo que el bug sabe de su afirmación: qué resulta ser y cuántas palabras
   * tiene. No conoce el texto.
   */
  readonly claim: ClaimFacts;
  readonly tuning: BugTuning;
  /** Un color por aspecto: con el veredicto oculto, verdad y mito. */
  readonly colors: Readonly<Record<BugLook, number>>;
};

export type Bug = {
  readonly id: string;
  readonly claimId: string;
  /** El rectángulo del bug: choca con los sólidos. */
  readonly sprite: Phaser.GameObjects.Rectangle;
  /**
   * Un cuadro de juego. Devuelve los efectos de la transición que haya cruzado
   * (enseñar la afirmación, soltar una escama…): los aplica la sala, no el bug.
   */
  update(frame: BugFrame, now: number): readonly BugEffect[];
  /** Vuelve a patrullar desde su sitio, con la afirmación oculta otra vez. */
  reset(now: number): void;
  state(): BugState;
  /** Instante del reloj del juego en que entró a su estado actual. */
  stateSince(): number;
  /** Su caja en este cuadro: con ella se decide qué toca. */
  box(): Box;
  centerX(): number;
  /** Dónde pisa: ahí queda la escama que suelta. */
  feet(): Point;
};

const HEADING_RIGHT: Heading = 1;
const NO_EFFECTS: readonly BugEffect[] = [];

/**
 * Bug placeholder: un rectángulo con cuerpo de Arcade Physics.
 *
 * Como el héroe, es una fábrica y no una clase que herede de un Game Object: el
 * bug TIENE un rectángulo y un cuerpo, y su estado vive en este closure. Qué
 * hace en cada estado lo dice la tabla BUG_STATES; aquí solo se obedece.
 */
export function createBug(
  scene: Phaser.Scene,
  { spawn, claim, tuning, colors }: BugOptions,
): Bug {
  // Sus plazos. La pausa de lectura es la de SU afirmación: cuantas más
  // palabras, más tiempo queda a la vista antes del veredicto.
  const windows = bugTimeWindows(claim.wordCount, tuning);

  const sprite = scene.add
    .rectangle(spawn.spawn.x, spawn.spawn.y, tuning.width, tuning.height, colors.hidden)
    .setOrigin(ORIGIN.center, ORIGIN.end);
  scene.physics.add.existing(sprite);
  const body = arcadeBodyOf(sprite);
  body.setGravityY(tuning.gravity);
  body.setCollideWorldBounds(true);

  let state: BugState = "patrol";
  let stateSince = 0;
  let heading = HEADING_RIGHT;

  const box = (): Box => ({
    left: body.left,
    right: body.right,
    top: body.top,
    bottom: body.bottom,
  });

  const readSignals = (frame: BugFrame, now: number): BugSignals => ({
    beamHit: frame.beam !== undefined && boxesOverlap(frame.beam, box()),
    revealBusy: frame.revealBusy,
    myth: claim.verdict === "myth",
    windupVulnerable: tuning.vulnerableDuringWindup,
    ...bugTimedSignals({ now, stateSince, windows }),
  });

  // Cruza una transición: cambia de estado y devuelve sus efectos. Un bug ya
  // resuelto deja de chocar y de ocupar sitio.
  const enter = (transition: BugTransition, now: number): readonly BugEffect[] => {
    state = transition.to;
    stateSince = now;
    body.setEnable(!BUG_STATES[state].resolved);
    return transition.effects;
  };

  // Cómo se mueve en cada cuadro, según el estado. Agregar una forma de
  // moverse es agregar una fila aquí y un valor a BugMotion.
  const motions: Readonly<Record<BugMotion, (frame: BugFrame) => void>> = {
    patrol: () => {
      heading = patrolDirection(body.center.x, heading, spawn.patrol);
      body.setVelocityX(heading * tuning.patrolSpeed);
    },
    still: () => {
      body.setVelocityX(0);
    },
    chase: (frame) => {
      const towardsHero = chaseDirection(
        body.center.x,
        frame.heroX,
        tuning.chaseReach,
      );
      body.setVelocityX(towardsHero * tuning.chaseSpeed);
    },
  };

  // Cómo se ve, según el estado y el tiempo que lleva en él: el color es el
  // del veredicto (o el de "oculto"), el anuncio parpadea y lo resuelto se
  // desvanece. Todo con el reloj del juego: en pausa, se queda como está.
  const paint = (now: number): void => {
    const rules = BUG_STATES[state];
    const inState = now - stateSince;
    sprite
      .setFillStyle(colors[rules.look])
      .setVisible(!rules.blinks || blinkVisible(inState, tuning.windupBlinkMs))
      .setAlpha(rules.resolved ? fadeAlpha(inState, tuning.fadeMs) : OPAQUE);
  };

  const update = (frame: BugFrame, now: number): readonly BugEffect[] => {
    const transition = nextBugTransition(state, readSignals(frame, now));
    const effects = transition ? enter(transition, now) : NO_EFFECTS;
    motions[BUG_STATES[state].motion](frame);
    paint(now);
    return effects;
  };

  const reset = (now: number): void => {
    body.setEnable(true);
    // reset() recoloca el cuerpo y su rectángulo, y lo deja sin velocidad.
    body.reset(spawn.spawn.x, spawn.spawn.y);
    state = "patrol";
    stateSince = now;
    heading = HEADING_RIGHT;
    paint(now);
  };

  return {
    id: spawn.id,
    claimId: spawn.claimId,
    sprite,
    update,
    reset,
    state: () => state,
    stateSince: () => stateSince,
    box,
    centerX: () => body.center.x,
    feet: () => ({ x: body.center.x, y: body.bottom }),
  };
}
