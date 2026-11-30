import Phaser from "phaser";
import type { CartridgeContext } from "@/koatl/cartridges";
import {
  GAME_CENTER_X,
  GAME_CENTER_Y,
  ORIGIN_CENTER,
  PLACEHOLDER_TEXT_STYLE,
  SCENE_COLORS,
} from "@/koatl/engine/config";
import { t } from "@/koatl/i18n";

const SCENE_KEY = "fundamentos:loading-room";

/** Escena placeholder: fondo azul-gris y un texto. Todavía sin gameplay. */
export class LoadingRoomScene extends Phaser.Scene {
  private readonly ctx: CartridgeContext;

  constructor(ctx: CartridgeContext) {
    super(SCENE_KEY);
    this.ctx = ctx;
  }

  create(): void {
    this.cameras.main.setBackgroundColor(SCENE_COLORS.blueGray);
    this.add
      .text(
        GAME_CENTER_X,
        GAME_CENTER_Y,
        t("fundamentos.loadingRoom", this.ctx.lang),
        PLACEHOLDER_TEXT_STYLE,
      )
      .setOrigin(ORIGIN_CENTER);
  }
}
