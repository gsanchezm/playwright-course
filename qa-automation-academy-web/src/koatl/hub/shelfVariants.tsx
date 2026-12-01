// Los cuatro estados del cartucho como DATOS. Agregar un estado es agregar una
// entrada al mapa; CartridgeCard no tiene ningún `if` por estado.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { MessageKey } from "@/koatl/i18n";
import { SHELL_IMAGES, type HubImage } from "./images";
import type { ShelfState } from "./shelf";

export type CardFrameProps = {
  readonly to: string;
  readonly state: ShelfState;
  readonly className: string;
  readonly children: ReactNode;
};

/** El elemento raíz de la tarjeta. Cada variante trae el suyo. */
export type CardFrame = (props: CardFrameProps) => JSX.Element;

/** Cartucho que se puede abrir: un enlace de verdad (foco, teclado, clic medio). */
export const LinkFrame: CardFrame = ({ to, state, className, children }) => (
  <Link
    to={to}
    data-state={state}
    className={`${className} k-cart--interactive`}
  >
    {children}
  </Link>
);

/** Cartucho bloqueado: no es enlace, así que no recibe foco ni navega. */
export const StaticFrame: CardFrame = ({ state, className, children }) => (
  <div data-state={state} className={className}>
    {children}
  </div>
);

export type ShelfVariant = {
  /** Render físico del cartucho. */
  readonly shell: HubImage;
  /** Clase del cartucho (hub.css). */
  readonly cardClass: string;
  /** Clase del chip de estado (hub.css). */
  readonly chipClass: string;
  /** Clave i18n de la etiqueta del chip. */
  readonly labelKey: MessageKey;
  /** Marco: enlace o estático. */
  readonly Frame: CardFrame;
};

const LOCKED_VARIANT: ShelfVariant = {
  shell: SHELL_IMAGES.locked,
  cardClass: "k-cart--locked",
  chipClass: "k-chip--locked",
  labelKey: "hub.state.locked",
  Frame: StaticFrame,
};

export const SHELF_VARIANTS: ReadonlyMap<ShelfState, ShelfVariant> = new Map<
  ShelfState,
  ShelfVariant
>([
  ["locked", LOCKED_VARIANT],
  [
    "available",
    {
      shell: SHELL_IMAGES.available,
      cardClass: "k-cart--available",
      chipClass: "k-chip--available",
      labelKey: "hub.state.available",
      Frame: LinkFrame,
    },
  ],
  [
    "progress",
    {
      shell: SHELL_IMAGES.available,
      cardClass: "k-cart--progress",
      chipClass: "k-chip--progress",
      labelKey: "hub.state.progress",
      Frame: LinkFrame,
    },
  ],
  [
    "done",
    {
      shell: SHELL_IMAGES.complete,
      cardClass: "k-cart--done",
      chipClass: "k-chip--done",
      labelKey: "hub.state.done",
      Frame: LinkFrame,
    },
  ],
]);

/** Un estado sin variante cae a la bloqueada: lo seguro es que no navegue. */
export function variantFor(state: ShelfState): ShelfVariant {
  return SHELF_VARIANTS.get(state) ?? LOCKED_VARIANT;
}
