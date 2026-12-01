import { defineCartridge } from "@/koatl/engine/defineCartridge";
import { FUNDAMENTOS_COLORS, HERO_TUNING } from "./config";
import { RoomScene } from "./RoomScene";
import { TEST_ROOM } from "./rooms/testRoom";

// El cartucho solo declara sus escenas. Crear y destruir el juego es cosa de
// defineCartridge, igual para todos los cartuchos.
export default defineCartridge({
  id: "fundamentos",
  scenes: (ctx) => [
    new RoomScene({
      room: TEST_ROOM,
      tuning: HERO_TUNING,
      colors: FUNDAMENTOS_COLORS,
      actions: ctx.actions,
      events: ctx.events,
    }),
  ],
});
