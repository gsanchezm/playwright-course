import { Link } from "react-router-dom";
import { cartridges, type CartridgeMeta } from "@/koatl/cartridges";
import { t } from "@/koatl/i18n";

// Placeholder del estante: sin diseño final. Este archivo no importa Phaser.

const CARD_BASE =
  "flex min-h-[8.5rem] w-64 flex-col justify-between gap-4 rounded-md border-2 bg-koatl-panel p-5";

function CartridgeCard({ cartridge }: { cartridge: CartridgeMeta }) {
  const title = (
    <h2 className="text-lg font-bold tracking-wide">
      {t(cartridge.titleKey)}
    </h2>
  );
  const subtitle = (
    <p className="text-xs leading-relaxed">{t(cartridge.subtitleKey)}</p>
  );

  // Bloqueado: no es enlace, así que no recibe foco ni navega.
  if (cartridge.status === "locked") {
    return (
      <div
        data-status="locked"
        className={`${CARD_BASE} border-koatl-line text-koatl-muted`}
      >
        <div className="space-y-2">
          {title}
          {subtitle}
        </div>
        <span className="text-[11px] uppercase tracking-widest">
          {t("hub.status.locked")}
        </span>
      </div>
    );
  }

  return (
    <Link
      to={`/koatl/${cartridge.id}`}
      data-status="available"
      className={`${CARD_BASE} border-koatl-turquoise text-koatl-text transition-colors hover:border-koatl-gold-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-koatl-gold-light`}
    >
      <div className="space-y-2">
        {title}
        <div className="text-koatl-muted">{subtitle}</div>
      </div>
    </Link>
  );
}

export default function KoatlHubPage() {
  return (
    <div className="min-h-screen bg-koatl-black font-mono text-koatl-text">
      <main className="mx-auto flex max-w-4xl flex-col items-center gap-12 px-6 py-16">
        <h1 className="text-4xl font-extrabold tracking-[0.3em] text-koatl-gold">
          {t("hub.title")}
        </h1>
        <ul
          aria-label={t("hub.shelf.label")}
          className="flex flex-wrap justify-center gap-6"
        >
          {cartridges.map((cartridge) => (
            <li key={cartridge.id}>
              <CartridgeCard cartridge={cartridge} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
