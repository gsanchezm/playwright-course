import { t, tCount } from "@/koatl/i18n";
import { LABEL_ART } from "../images";
import {
  shelfCounters,
  type ShelfCounterPriority,
  type ShelfEntry,
  type ShelfSummary,
} from "../shelf";
import { CartridgeCard } from "./CartridgeCard";

const SHELF_TITLE_ID = "koatl-shelf-title";

// Cuántos cartuchos cargan sus imágenes de inmediato; el resto usa
// loading="lazy". Es el primero porque es el único que asoma en el primer
// pantallazo de un móvil (la pila pone uno por fila). En la rejilla de
// escritorio caben más en la primera fila, pero una imagen lazy que ya está en
// pantalla se pide igual: lo único que se evita es bajar lo que no se ve.
const EAGER_CARDS = 1;

// Clase de cada contador según su prioridad. Los secundarios se ocultan en
// móvil (ver .k-sechead__extra en hub.css), donde solo cabe el total.
const COUNTER_CLASS: Readonly<Record<ShelfCounterPriority, string | undefined>> =
  {
    primary: undefined,
    secondary: "k-sechead__extra",
  };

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
        {/* Solo los contadores con algo que contar: un "0 completados" no informa. */}
        <p className="k-label k-sechead__count">
          {shelfCounters(summary).map((counter) => (
            <span key={counter.key} className={COUNTER_CLASS[counter.priority]}>
              {tCount(counter.key, counter.count)}
            </span>
          ))}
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
