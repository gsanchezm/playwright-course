import { findClaim } from "@/koatl/content";
import type { ClaimFacts } from "@/koatl/content/claims";
import { countWords } from "@/koatl/content/words";
import { defineCartridge } from "@/koatl/engine/defineCartridge";
import { t, type Lang } from "@/koatl/i18n";
import {
  BUG_TUNING,
  FUNDAMENTOS_COLORS,
  HERO_TUNING,
  SCALE_TUNING,
} from "./config";
import { RoomScene } from "./RoomScene";
import { TEST_ROOM } from "./rooms/testRoom";

/**
 * Lo único que el juego necesita saber de una afirmación: si es verdad o mito,
 * y cuántas palabras tiene (de ahí sale lo que dura su pausa de lectura). Los
 * textos no entran al canvas: los pinta la página, en la zona de texto.
 *
 * Las palabras se cuentan sobre el texto que se va a leer, en el idioma con el
 * que se montó el cartucho: una traducción más larga espera más.
 */
const claimFactsIn =
  (lang: Lang) =>
  (claimId: string): ClaimFacts => {
    const claim = findClaim(claimId);
    // No puede pasar con los datos actuales: tests/unit/koatl/roomData.spec.ts
    // comprueba que cada bug de la sala lleva una afirmación que existe.
    if (!claim) throw new Error(`[koatl] no claim with id "${claimId}"`);
    return {
      verdict: claim.verdict,
      wordCount: countWords(t(claim.textKey, lang)),
    };
  };

// El cartucho solo declara sus escenas. Crear y destruir el juego es cosa de
// defineCartridge, igual para todos los cartuchos.
export default defineCartridge({
  id: "fundamentos",
  scenes: (ctx) => [
    new RoomScene({
      room: TEST_ROOM,
      tuning: { hero: HERO_TUNING, bug: BUG_TUNING, scale: SCALE_TUNING },
      colors: FUNDAMENTOS_COLORS,
      claimFacts: claimFactsIn(ctx.lang),
      actions: ctx.actions,
      events: ctx.events,
    }),
  ],
});
