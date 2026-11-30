import { t, tCount } from "@/koatl/i18n";
import { useMediaQuery } from "@/koatl/ui/useMediaQuery";
import { LABEL_ART } from "../images";
import type { ShelfEntry, ShelfSummary } from "../shelf";
import { CartridgeCard } from "./CartridgeCard";

const SHELF_TITLE_ID = "koatl-shelf-title";

// Por debajo de este ancho el estante es un carrusel horizontal (ver hub.css).
const CAROUSEL_QUERY = "(max-width: 767px)";

// Cuántos cartuchos caen en el primer pantallazo y cargan sus imágenes de
// inmediato; el resto usa loading="lazy". En el carrusel solo se ve uno; en la
// rejilla de escritorio, la primera fila.
const EAGER_CARDS = { carousel: 1, grid: 3 } as const;

type CartridgeShelfProps = {
  readonly shelf: readonly ShelfEntry[];
  readonly summary: ShelfSummary;
};

/** Estante de cartuchos: rejilla en escritorio, carrusel con snap en móvil. */
export function CartridgeShelf({ shelf, summary }: CartridgeShelfProps) {
  const isCarousel = useMediaQuery(CAROUSEL_QUERY);
  const eagerCards = isCarousel ? EAGER_CARDS.carousel : EAGER_CARDS.grid;

  return (
    <section className="k-section k-shelf-section" aria-labelledby={SHELF_TITLE_ID}>
      <div className="k-sechead">
        <h2 id={SHELF_TITLE_ID} className="k-title k-sechead__title">
          {t("hub.shelf.title")}
        </h2>
        <p className="k-label k-sechead__count">
          <span>{tCount("hub.shelf.count.cartridges", summary.total)}</span>
          <span className="k-sechead__extra">
            {tCount("hub.shelf.count.done", summary.done)}
          </span>
          <span className="k-sechead__extra">
            {tCount("hub.shelf.count.progress", summary.inProgress)}
          </span>
        </p>
      </div>
      {/*
        Como carrusel, la lista recibe foco para poder recorrerla con las
        flechas: los cartuchos bloqueados no son enlaces y, sin esto, quien
        navega con teclado no podría llegar a verlos.
      */}
      <ul
        className="k-shelf"
        aria-labelledby={SHELF_TITLE_ID}
        tabIndex={isCarousel ? 0 : undefined}
      >
        {shelf.map((entry, index) => (
          <li key={entry.meta.id} className="k-shelf__item">
            <CartridgeCard
              entry={entry}
              art={LABEL_ART.get(entry.meta.id)}
              loading={index < eagerCards ? "eager" : "lazy"}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
