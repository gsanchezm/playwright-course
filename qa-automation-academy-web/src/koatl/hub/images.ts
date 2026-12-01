// Imágenes del hub. Los WebP salen de scripts/koatl-hub-images.mjs (1x y 2x al
// tamaño real de uso). Al importarlos desde aquí, Vite los publica con hash y
// solo los pide la ruta /koatl.
import type { CartridgeId } from "@/koatl/cartridges";

import cartAvailable1x from "./assets/cart-available-432.webp";
import cartAvailable2x from "./assets/cart-available-864.webp";
import cartComplete1x from "./assets/cart-complete-432.webp";
import cartComplete2x from "./assets/cart-complete-864.webp";
import cartLocked1x from "./assets/cart-locked-432.webp";
import cartLocked2x from "./assets/cart-locked-864.webp";
import isotype1x from "./assets/koatl-isotipo-48.webp";
import isotype2x from "./assets/koatl-isotipo-96.webp";
import logo1x from "./assets/koatl-logo-104.webp";
import logo2x from "./assets/koatl-logo-208.webp";
import labelFortaleza1x from "./assets/label-fortaleza-232.webp";
import labelFortaleza2x from "./assets/label-fortaleza-464.webp";
import labelFundamentos1x from "./assets/label-fundamentos-232.webp";
import labelFundamentos2x from "./assets/label-fundamentos-464.webp";

/** Lo que necesita un <img>: fuentes 1x/2x y tamaño intrínseco (evita saltos de layout). */
export type HubImage = {
  readonly src: string;
  readonly srcSet: string;
  readonly width: number;
  readonly height: number;
};

function hubImage(
  oneX: string,
  twoX: string,
  width: number,
  height: number,
): HubImage {
  return { src: oneX, srcSet: `${oneX} 1x, ${twoX} 2x`, width, height };
}

export const LOGO_IMAGE = hubImage(logo1x, logo2x, 104, 34);
export const ISOTYPE_IMAGE = hubImage(isotype1x, isotype2x, 48, 48);

/** Renders físicos del cartucho: jade, oro y gris. */
export const SHELL_IMAGES = {
  available: hubImage(cartAvailable1x, cartAvailable2x, 432, 426),
  complete: hubImage(cartComplete1x, cartComplete2x, 432, 419),
  locked: hubImage(cartLocked1x, cartLocked2x, 432, 423),
} as const;

/** Arte de etiqueta por cartucho. Uno sin arte usa el patrón de escamas. */
export const LABEL_ART: ReadonlyMap<CartridgeId, HubImage> = new Map<
  CartridgeId,
  HubImage
>([
  ["fundamentos", hubImage(labelFundamentos1x, labelFundamentos2x, 232, 310)],
  ["fortaleza", hubImage(labelFortaleza1x, labelFortaleza2x, 232, 311)],
]);
