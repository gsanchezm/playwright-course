import { useMemo } from "react";
import { cartridges } from "@/koatl/cartridges";
import { t } from "@/koatl/i18n";
import { readProgress, safeLocalStorage } from "@/koatl/save/progress";
import { KoatlFonts } from "@/koatl/ui/KoatlFonts";
import { CartridgeShelf } from "./components/CartridgeShelf";
import { HubHeader } from "./components/HubHeader";
import { HubIntro } from "./components/HubIntro";
import { buildShelf, pickContinueTarget, summarizeShelf } from "./shelf";
// Estilos del hub: Vite los saca a un CSS propio que solo baja con esta ruta.
import "./hub.css";

// Hub de Koatl (ruta /koatl). Este archivo no importa Phaser.
// Aquí solo se compone: los datos salen de funciones puras (shelf.ts) y cada
// bloque visual es un componente.
export default function KoatlHubPage() {
  // El progreso se lee una vez al montar; en esta fase nadie lo escribe.
  const shelf = useMemo(
    () => buildShelf(cartridges, readProgress(safeLocalStorage(window))),
    [],
  );
  const summary = summarizeShelf(shelf);

  return (
    <div className="k-hub">
      <KoatlFonts />
      <HubHeader summary={summary} />
      <main>
        <HubIntro continueTarget={pickContinueTarget(shelf)} />
        <CartridgeShelf shelf={shelf} summary={summary} />
      </main>
      <footer className="k-footer">
        <span className="k-label">{t("hub.footer.tagline")}</span>
      </footer>
    </div>
  );
}
