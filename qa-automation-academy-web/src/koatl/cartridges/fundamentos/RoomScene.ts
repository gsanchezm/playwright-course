import Phaser from "phaser";
import type { EventSink, KoatlEvents } from "@/koatl/engine/events";
import { createGameClock } from "@/koatl/engine/gameClock";
import type { ActionState } from "@/koatl/engine/input";
import type { HeroTuning } from "./config";
import { createHero, type Hero } from "./hero/createHero";
import { buildRoom, followInRoom } from "./rooms/buildRoom";
import type { RoomData } from "./rooms/types";

const SCENE_KEY = "fundamentos:room";

export type RoomSceneDeps = {
  readonly room: RoomData;
  readonly tuning: HeroTuning;
  readonly colors: {
    readonly background: number;
    readonly solid: number;
    readonly hero: number;
    readonly beam: number;
  };
  readonly actions: Pick<ActionState, "sample">;
  readonly events: EventSink<KoatlEvents>;
};

/**
 * Una sala jugable: la sala (datos), el héroe y la cámara.
 *
 * EXCEPCIÓN a "composición sobre herencia": Phaser solo ejecuta escenas que
 * extiendan Phaser.Scene (es quien inyecta `this.add`, `this.physics`,
 * `this.cameras`…). Por eso la clase se deja delgada: recibe sus dependencias
 * por parámetro, y todo lo que hace lo delega en fábricas (buildRoom,
 * createHero) que sí son composición.
 */
export class RoomScene extends Phaser.Scene {
  private readonly deps: RoomSceneDeps;
  private readonly clock = createGameClock();
  private hero: Hero | undefined;

  constructor(deps: RoomSceneDeps) {
    super(SCENE_KEY);
    this.deps = deps;
  }

  create(): void {
    const { room, tuning, colors, events } = this.deps;
    const camera = this.cameras.main;
    camera.setBackgroundColor(colors.background);

    const solids = buildRoom(this, room, colors.solid);
    const hero = createHero(this, { spawn: room.spawn, tuning, colors });
    this.physics.add.collider(hero.sprite, solids);
    followInRoom(camera, hero.sprite, room);
    this.hero = hero;

    // El estado se publica después de pintar: lo publicado es exactamente lo
    // que hay en pantalla en ese cuadro (la cámara ya siguió al héroe).
    this.events.on(Phaser.Scenes.Events.RENDER, () => {
      events.emit("state", {
        ...hero.snapshot(),
        "camera-x": Math.round(camera.scrollX),
      });
    });
  }

  update(_time: number, delta: number): void {
    // Una foto de las acciones y una hora de juego por cuadro, para todos.
    this.hero?.update(this.deps.actions.sample(), this.clock.advance(delta));
  }
}
