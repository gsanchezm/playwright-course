import type Phaser from "phaser";
import { boxAround, boxesOverlap, type Box } from "@/koatl/engine/boxes";
import { HALF, ORIGIN } from "@/koatl/engine/config";
import type { ScaleTuning } from "../config";
import type { Point } from "../rooms/types";

export type ScalesOptions = {
  readonly tuning: ScaleTuning;
  readonly color: number;
};

export type Scales = {
  /** Deja una escama en el suelo: `at` es donde pisaba el bug que la suelta. */
  drop(at: Point): void;
  /** Recoge las escamas que toca esa caja y devuelve cuántas fueron. */
  collect(collector: Box): number;
  /** Quita todas las que queden en la sala. */
  reset(): void;
};

/**
 * Las escamas que hay en la sala. Son placeholders: cuadrados sin física, que
 * se quedan donde caen hasta que el héroe los pisa.
 *
 * Es una fábrica: la lista de escamas vive en este closure, no en un módulo.
 */
export function createScales(
  scene: Phaser.Scene,
  { tuning, color }: ScalesOptions,
): Scales {
  let lying: readonly Phaser.GameObjects.Rectangle[] = [];

  // Una escama se dibuja con el origen en sus pies, como el bug que la suelta.
  const boxOf = (scale: Phaser.GameObjects.Rectangle): Box =>
    boxAround(scale.x, scale.y - tuning.size * HALF, tuning.size, tuning.size);

  return {
    drop(at) {
      const scale = scene.add
        .rectangle(at.x, at.y, tuning.size, tuning.size, color)
        .setOrigin(ORIGIN.center, ORIGIN.end);
      lying = [...lying, scale];
    },
    collect(collector) {
      const touched = lying.filter((scale) =>
        boxesOverlap(collector, boxOf(scale)),
      );
      touched.forEach((scale) => scale.destroy());
      lying = lying.filter((scale) => !touched.includes(scale));
      return touched.length;
    },
    reset() {
      lying.forEach((scale) => scale.destroy());
      lying = [];
    },
  };
}
