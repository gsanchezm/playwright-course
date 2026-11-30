import type Phaser from "phaser";
import type { Cartridge } from "@/koatl/cartridges";
import { createGame, destroyGame } from "@/koatl/engine/createGame";
import { LoadingRoomScene } from "./LoadingRoomScene";

// Un solo juego vivo por cartucho.
let game: Phaser.Game | null = null;

function unmount(): void {
  if (!game) return;
  destroyGame(game);
  game = null;
}

const fundamentos: Cartridge = {
  id: "fundamentos",
  mount(container, ctx) {
    // Si quedara un juego anterior, se destruye antes de crear otro.
    unmount();
    game = createGame({
      parent: container,
      scenes: [new LoadingRoomScene(ctx)],
    });
  },
  unmount,
};

export default fundamentos;
