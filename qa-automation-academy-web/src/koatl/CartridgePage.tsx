import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  findCartridge,
  type Cartridge,
  type CartridgeId,
} from "@/koatl/cartridges";
import { DEFAULT_LANG, t } from "@/koatl/i18n";
import {
  readProgress,
  safeLocalStorage,
  selectCartridgeProgress,
} from "@/koatl/save/progress";

// Esta página no importa Phaser como valor. Cada cartucho (y con él el motor)
// llega por import() dinámico, así el chunk de Phaser solo se descarga aquí.
type CartridgeLoader = () => Promise<{ default: Cartridge }>;

const cartridgeLoaders: ReadonlyMap<CartridgeId, CartridgeLoader> = new Map<
  CartridgeId,
  CartridgeLoader
>([["fundamentos", () => import("@/koatl/cartridges/fundamentos")]]);

type LoadStatus = "loading" | "ready" | "error";

export default function CartridgePage() {
  const { cartridgeId } = useParams();
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");

  const meta = findCartridge(cartridgeId);
  const loader =
    meta && meta.availability !== "locked"
      ? cartridgeLoaders.get(meta.id)
      : undefined;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !loader) return;

    let cancelled = false;
    let cartridge: Cartridge | null = null;
    setStatus("loading");

    loader()
      .then((module) => {
        // Si la página se desmontó a media descarga, no se crea ningún juego.
        if (cancelled) return;
        cartridge = module.default;
        // El cartucho recibe solo su porción del progreso guardado.
        cartridge.mount(container, {
          lang: DEFAULT_LANG,
          progress: selectCartridgeProgress(
            readProgress(safeLocalStorage(window)),
            cartridge.id,
          ),
        });
        setStatus("ready");
      })
      .catch((error: unknown) => {
        console.error("[koatl] cartridge failed to load", error);
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      // unmount() termina en game.destroy(true) y quita el canvas del DOM.
      cartridge?.unmount();
    };
  }, [loader]);

  // Id desconocido o cartucho bloqueado: de vuelta al estante.
  if (!meta || !loader) return <Navigate to="/koatl" replace />;

  return (
    <div className="flex min-h-screen flex-col bg-koatl-black font-mono text-koatl-text">
      <header className="flex h-12 shrink-0 items-center px-4">
        <Link
          to="/koatl"
          className="text-xs text-koatl-muted hover:text-koatl-turquoise"
        >
          <span aria-hidden="true">← </span>
          {t("cartridge.backToHub")}
        </Link>
      </header>
      <main className="grid flex-1 place-items-center">
        <h1 className="sr-only">{t(meta.titleKey)}</h1>
        {/* Caja 16:9 que cabe en el viewport; Scale.FIT ajusta el canvas a ella. */}
        <div className="relative aspect-video w-[min(100vw,calc((100dvh_-_3rem)*16/9))]">
          <div ref={containerRef} className="h-full w-full" />
          {status === "loading" && (
            <p
              role="status"
              className="absolute inset-0 grid place-items-center text-xs text-koatl-muted"
            >
              {t("cartridge.loading")}
            </p>
          )}
          {status === "error" && (
            <p
              role="alert"
              className="absolute inset-0 grid place-items-center px-6 text-center text-xs text-koatl-fail"
            >
              {t("cartridge.loadError")}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
