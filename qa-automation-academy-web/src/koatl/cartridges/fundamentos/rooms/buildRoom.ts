import type Phaser from "phaser";
import { ORIGIN } from "@/koatl/engine/config";
import type { RoomData } from "./types";

/**
 * Convierte los datos de una sala en mundo físico: límites del mundo y un
 * rectángulo estático por cada sólido. Devuelve el grupo contra el que chocan
 * las entidades. Sirve para cualquier sala: no hay nada de la sala de prueba aquí.
 */
export function buildRoom(
  scene: Phaser.Scene,
  room: RoomData,
  solidColor: number,
): Phaser.Physics.Arcade.StaticGroup {
  scene.physics.world.setBounds(0, 0, room.width, room.height);

  const solids = scene.physics.add.staticGroup();
  room.solids.forEach(({ x, y, width, height }) => {
    // Origen arriba a la izquierda, como en los datos de la sala.
    solids.add(
      scene.add
        .rectangle(x, y, width, height, solidColor)
        .setOrigin(ORIGIN.start),
    );
  });
  return solids;
}

/** La cámara sigue a su objetivo sin enseñar nada de fuera de la sala. */
export function followInRoom(
  camera: Phaser.Cameras.Scene2D.Camera,
  target: Phaser.GameObjects.GameObject,
  room: RoomData,
): void {
  camera.setBounds(0, 0, room.width, room.height);
  camera.startFollow(target, true);
}
