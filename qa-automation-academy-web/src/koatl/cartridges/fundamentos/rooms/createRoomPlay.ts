import type Phaser from "phaser";
import type { ClaimFacts } from "@/koatl/content/claims";
import { boxesOverlap } from "@/koatl/engine/boxes";
import type {
  EventSink,
  KoatlEvents,
  StatePatch,
} from "@/koatl/engine/events";
import type { ActionFrame } from "@/koatl/engine/input";
import { BUG_STATES, countUnresolved, type BugEffect } from "../bugs/bugStates";
import { createBug, type Bug } from "../bugs/createBug";
import type { BugTuning, HeroTuning, ScaleTuning } from "../config";
import { createHero, type Hero } from "../hero/createHero";
import { createScales } from "../scales/createScales";
import { buildRoom } from "./buildRoom";
import type { RoomData } from "./types";

export type RoomColors = {
  readonly solid: number;
  readonly hero: number;
  readonly beam: number;
  readonly bugHidden: number;
  readonly bugTrue: number;
  readonly bugMyth: number;
  readonly scale: number;
};

export type RoomPlayDeps = {
  readonly room: RoomData;
  readonly tuning: {
    readonly hero: HeroTuning;
    readonly bug: BugTuning;
    readonly scale: ScaleTuning;
  };
  readonly colors: RoomColors;
  /**
   * Lo que el juego sabe de una afirmación: su veredicto y cuántas palabras
   * tiene. La sala no conoce los textos, solo esto.
   */
  readonly claimFacts: (claimId: string) => ClaimFacts;
  readonly events: EventSink<KoatlEvents>;
};

export type RoomPlay = {
  /** El héroe: la cámara lo sigue. */
  readonly hero: Hero;
  /** Un cuadro de juego para todo lo que vive en la sala. */
  update(input: ActionFrame, now: number): void;
  /** Estado observable, para el puente de estado. */
  snapshot(): StatePatch;
};

/** En el puente de estado: todavía no se ha iluminado ningún bug. */
const NO_BUG = "none";

/**
 * Lo que se juega en una sala: el héroe, los bugs y las escamas, y las reglas
 * que los relacionan (el haz revela, un hostil quita vida, una escama se
 * recoge, sin vida se vuelve a empezar).
 *
 * Es el único sitio que conoce a todos. Cada pieza es una fábrica que no sabe
 * de las demás: el bug no conoce al héroe (recibe una caja y una X), el héroe
 * no conoce a los bugs (recibe "algo hostil te toca"), y ninguno conoce el bus
 * de eventos: lo que pasa se cuenta desde aquí.
 */
export function createRoomPlay(
  scene: Phaser.Scene,
  { room, tuning, colors, claimFacts, events }: RoomPlayDeps,
): RoomPlay {
  const solids = buildRoom(scene, room, colors.solid);

  const hero = createHero(scene, {
    spawn: room.spawn,
    tuning: tuning.hero,
    colors,
  });
  scene.physics.add.collider(hero.sprite, solids);

  const bugs: readonly Bug[] = room.bugs.map((spawn) =>
    createBug(scene, {
      spawn,
      claim: claimFacts(spawn.claimId),
      tuning: tuning.bug,
      colors: {
        hidden: colors.bugHidden,
        true: colors.bugTrue,
        myth: colors.bugMyth,
      },
    }),
  );
  bugs.forEach((bug) => scene.physics.add.collider(bug.sprite, solids));

  const scales = createScales(scene, {
    tuning: tuning.scale,
    color: colors.scale,
  });

  // El último bug iluminado: el que tiene su afirmación en la zona de texto.
  let activeBug: Bug | undefined;
  let scalesHeld = 0;
  let resets = 0;
  // La última vida anunciada: solo se emite cuando cambia.
  let announcedHp: number | undefined;

  const isRevealing = (bug: Bug): boolean => bug.state() === "reveal";
  const isHurting = (bug: Bug): boolean => BUG_STATES[bug.state()].hurts;

  // Qué hace la sala con cada efecto de un bug. El bug dice QUÉ pasó; aquí se
  // decide a quién se le cuenta.
  const bugEffects: Readonly<Record<BugEffect, (bug: Bug) => void>> = {
    showClaim: (bug) => {
      activeBug = bug;
      events.emit("revelation", { claimId: bug.claimId, verdictShown: false });
    },
    showVerdict: (bug) => {
      events.emit("revelation", { claimId: bug.claimId, verdictShown: true });
    },
    dropScale: (bug) => {
      scales.drop(bug.feet());
    },
  };

  const updateBug = (bug: Bug, now: number): void => {
    bug
      .update(
        {
          beam: hero.beamBox(),
          heroX: hero.centerX(),
          // Se pregunta bug a bug, no una vez por cuadro: si el haz alcanza a
          // dos a la vez, el primero se revela y el segundo ya lo ve ocupado.
          revealBusy: bugs.some(isRevealing),
        },
        now,
      )
      .forEach((effect) => bugEffects[effect](bug));
  };

  const collectScales = (): void => {
    const amount = scales.collect(hero.box());
    if (amount === 0) return;
    scalesHeld += amount;
    events.emit("scalesEarned", { amount });
  };

  // Sin vida: el héroe reaparece al inicio y la sala vuelve a empezar. Los
  // bugs resueltos regresan y las escamas de la sala se pierden.
  const restartIfDefeated = (now: number): void => {
    if (hero.hp() > 0) return;
    hero.respawn(now);
    bugs.forEach((bug) => bug.reset(now));
    scales.reset();
    scalesHeld = 0;
    activeBug = undefined;
    resets += 1;
    events.emit("roomReset", { roomId: room.id });
  };

  const announceHealth = (): void => {
    const hp = hero.hp();
    if (hp === announcedHp) return;
    announcedHp = hp;
    events.emit("heroHealth", { hp, maxHp: tuning.hero.maxHp });
  };

  const update = (input: ActionFrame, now: number): void => {
    const threat = bugs.find(
      (bug) => isHurting(bug) && boxesOverlap(bug.box(), hero.box()),
    );
    hero.update(input, now, threat && { x: threat.centerX() });
    bugs.forEach((bug) => updateBug(bug, now));
    collectScales();
    restartIfDefeated(now);
    announceHealth();
  };

  const snapshot = (): StatePatch => ({
    ...hero.snapshot(),
    scales: scalesHeld,
    "bugs-remaining": countUnresolved(bugs.map((bug) => bug.state())),
    "bug-active": activeBug?.id ?? NO_BUG,
    "bug-state": activeBug?.state() ?? NO_BUG,
    "bug-state-since": activeBug?.stateSince() ?? 0,
    "room-resets": resets,
  });

  return { hero, update, snapshot };
}
