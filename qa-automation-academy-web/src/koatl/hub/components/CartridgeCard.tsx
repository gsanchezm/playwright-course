import { MAX_CARTRIDGE_LEVEL, type CartridgeLevel } from "@/koatl/cartridges";
import { t, tParams } from "@/koatl/i18n";
import { ISOTYPE_IMAGE, type HubImage } from "../images";
import type { ShelfEntry } from "../shelf";
import { variantFor } from "../shelfVariants";

type ImageLoading = "eager" | "lazy";

const LEVEL_STEPS = Array.from(
  { length: MAX_CARTRIDGE_LEVEL },
  (_, index) => index + 1,
);

/** Nivel del cartucho en rombos. Para lectores de pantalla es una sola frase. */
function LevelPips({ level }: { readonly level: CartridgeLevel }) {
  return (
    <div
      className="k-pips"
      role="img"
      aria-label={tParams("hub.level", { level, max: MAX_CARTRIDGE_LEVEL })}
    >
      {LEVEL_STEPS.map((step) => (
        <span
          key={step}
          className={step <= level ? "k-pip k-pip--on" : "k-pip"}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

type CartridgeArtProps = {
  readonly art: HubImage | undefined;
  readonly loading: ImageLoading;
};

/** Arte de la etiqueta. Decorativo: el nombre ya está en texto, así que alt vacío. */
function CartridgeArt({ art, loading }: CartridgeArtProps) {
  // Cartucho sin arte: placeholder oscuro con el patrón de escamas.
  if (!art) return <div className="k-cart__art k-scales-bg" />;

  return (
    <img
      className="k-cart__art"
      src={art.src}
      srcSet={art.srcSet}
      width={art.width}
      height={art.height}
      alt=""
      loading={loading}
      decoding="async"
    />
  );
}

type CartridgeCardProps = {
  readonly entry: ShelfEntry;
  readonly art: HubImage | undefined;
  readonly loading: ImageLoading;
};

/**
 * Cartucho físico (render) con la etiqueta compuesta en HTML dentro de su
 * ventana. Todo lo que cambia con el estado sale de la variante: shell, clases,
 * texto del chip y marco (enlace o estático). Aquí no hay `if` por estado.
 */
export function CartridgeCard({ entry, art, loading }: CartridgeCardProps) {
  const { meta, state } = entry;
  const variant = variantFor(state);
  const { Frame, shell } = variant;

  return (
    <Frame
      to={`/koatl/${meta.id}`}
      state={state}
      className={`k-cart ${variant.cardClass}`}
    >
      <img
        className="k-cart__shell"
        src={shell.src}
        srcSet={shell.srcSet}
        width={shell.width}
        height={shell.height}
        alt=""
        loading={loading}
        decoding="async"
      />
      <div className="k-cart__window">
        <CartridgeArt art={art} loading={loading} />
        <div className="k-cart__strip">
          <h3 className="k-cart__name">{t(meta.titleKey)}</h3>
          <p className="k-cart__topic">{t(meta.subtitleKey)}</p>
          <div className="k-cart__meta">
            <LevelPips level={meta.level} />
            <span className={`k-chip ${variant.chipClass}`}>
              {t(variant.labelKey)}
            </span>
          </div>
        </div>
      </div>
      <img
        className="k-cart__iso"
        src={ISOTYPE_IMAGE.src}
        srcSet={ISOTYPE_IMAGE.srcSet}
        width={ISOTYPE_IMAGE.width}
        height={ISOTYPE_IMAGE.height}
        alt=""
        loading={loading}
        decoding="async"
      />
    </Frame>
  );
}
