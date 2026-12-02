import Phaser from "phaser";
import { createGameClock } from "@/koatl/engine/gameClock";
import type { ActionState } from "@/koatl/engine/input";
import { followInRoom } from "./rooms/buildRoom";
import {
  createRoomPlay,
  type RoomColors,
  type RoomPlay,
  type RoomPlayDeps,
} from "./rooms/createRoomPlay";

const SCENE_KEY = "fundamentos:room";

export type RoomSceneDeps = Omit<RoomPlayDeps, "colors"> & {
  readonly colors: RoomColors & { readonly background: number };
  readonly actions: Pick<ActionState, "sample">;
};

/**
 * Una sala jugable: lo que se juega en ella (createRoomPlay) y la cámara.
 *
 * EXCEPCIÓN a "composición sobre herencia": Phaser solo ejecuta escenas que
 * extiendan Phaser.Scene (es quien inyecta `this.add`, `this.physics`,
 * `this.cameras`…). Por eso la clase se deja delgada: recibe sus dependencias
 * por parámetro, y todo lo que pasa en la sala lo delega en createRoomPlay,
 * que a su vez compone fábricas (sala, héroe, bugs, escamas).
 */
export class RoomScene extends Phaser.Scene {
  private readonly deps: RoomSceneDeps;
  private readonly clock = createGameClock();
  private play: RoomPlay | undefined;

  constructor(deps: RoomSceneDeps) {
    super(SCENE_KEY);
    this.deps = deps;
  }

  create(): void {
    const { room, colors, events } = this.deps;
    const camera = this.cameras.main;
    camera.setBackgroundColor(colors.background);

    const play = createRoomPlay(this, this.deps);
    followInRoom(camera, play.hero.sprite, room);
    this.play = play;

    // El estado se publica después de pintar: lo publicado es exactamente lo
    // que hay en pantalla en ese cuadro (la cámara ya siguió al héroe).
    this.events.on(Phaser.Scenes.Events.RENDER, () => {
      events.emit("state", {
        ...play.snapshot(),
        "camera-x": Math.round(camera.scrollX),
      });
    });
  }

  update(_time: number, delta: number): void {
    // Una foto de las acciones y una hora de juego por cuadro, para todos.
    this.play?.update(this.deps.actions.sample(), this.clock.advance(delta));
  }
}
