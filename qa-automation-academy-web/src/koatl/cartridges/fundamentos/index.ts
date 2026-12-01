import { findClaim } from "@/koatl/content";
import type { Verdict } from "@/koatl/content/claims";
import { defineCartridge } from "@/koatl/engine/defineCartridge";
import {
  BUG_TUNING,
  FUNDAMENTOS_COLORS,
  HERO_TUNING,
  SCALE_TUNING,
} from "./config";
import { RoomScene } from "./RoomScene";
import { TEST_ROOM } from "./rooms/testRoom";

/**
 * Lo único que el juego necesita saber de una afirmación: si es verdad o mito.
 * Los textos no entran al canvas: los pinta la página, en la zona de texto.
 */
function verdictOf(claimId: string): Verdict {
  const claim = findClaim(claimId);
  // No puede pasar con los datos actuales: tests/unit/koatl/roomData.spec.ts
  // comprueba que cada bug de la sala lleva una afirmación que existe.
  if (!claim) throw new Error(`[koatl] no claim with id "${claimId}"`);
  return claim.verdict;
}

// El cartucho solo declara sus escenas. Crear y destruir el juego es cosa de
// defineCartridge, igual para todos los cartuchos.
export default defineCartridge({
  id: "fundamentos",
  scenes: (ctx) => [
    new RoomScene({
      room: TEST_ROOM,
      tuning: { hero: HERO_TUNING, bug: BUG_TUNING, scale: SCALE_TUNING },
      colors: FUNDAMENTOS_COLORS,
      verdictOf,
      actions: ctx.actions,
      events: ctx.events,
    }),
  ],
});
