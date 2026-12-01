import { t, tCount } from "@/koatl/i18n";
import { LABEL_ART } from "../images";
import type { ShelfEntry, ShelfSummary } from "../shelf";
import { CartridgeCard } from "./CartridgeCard";

const SHELF_TITLE_ID = "koatl-shelf-title";

// Cuántos cartuchos cargan sus imágenes de inmediato; el resto usa
// loading="lazy". Es el primero porque es el único que asoma en el primer
// pantallazo de un móvil (la pila pone uno por fila). En la rejilla de
// escritorio caben más en la primera fila, pero una imagen lazy que ya está en
// pantalla se pide igual: lo único que se evita es bajar lo que no se ve.
const EAGER_CARDS = 1;

type CartridgeShelfProps = {
  readonly shelf: readonly ShelfEntry[];
  readonly summary: ShelfSummary;
};

/** Estante de cartuchos: pila vertical en móvil, rejilla en escritorio (ver hub.css). */
export function CartridgeShelf({ shelf, summary }: CartridgeShelfProps) {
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
      <ul className="k-shelf" aria-labelledby={SHELF_TITLE_ID}>
        {shelf.map((entry, index) => (
          <li key={entry.meta.id} className="k-shelf__item">
            <CartridgeCard
              entry={entry}
              art={LABEL_ART.get(entry.meta.id)}
              loading={index < EAGER_CARDS ? "eager" : "lazy"}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
