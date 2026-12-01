import Phaser from "phaser";

/**
 * Cuerpo dinámico de Arcade Physics de un Game Object.
 *
 * `gameObject.body` está tipado como "cualquier cuerpo de cualquier motor de
 * física, o ninguno". En vez de forzar el tipo con `as`, se comprueba: si
 * alguien olvida `physics.add.existing(...)`, el error dice qué falta.
 */
export function arcadeBodyOf(
  gameObject: Phaser.GameObjects.GameObject,
): Phaser.Physics.Arcade.Body {
  const { body } = gameObject;
  if (!(body instanceof Phaser.Physics.Arcade.Body)) {
    throw new Error("[koatl] the game object has no Arcade dynamic body");
  }
  return body;
}
