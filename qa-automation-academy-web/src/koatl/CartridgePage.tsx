import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  findCartridge,
  type Cartridge,
  type CartridgeId,
} from "@/koatl/cartridges";
import { createEventBus, type KoatlEvents } from "@/koatl/engine/events";
import { attachKeyboard, createActionState } from "@/koatl/engine/input";
import { DEFAULT_LANG, t, type MessageKey } from "@/koatl/i18n";
import {
  readProgress,
  safeLocalStorage,
  selectCartridgeProgress,
} from "@/koatl/save/progress";
import { createStateAttributes } from "@/koatl/ui/stateAttributes";
import { TouchPad } from "@/koatl/ui/TouchPad";
// Estilos de la página: Vite los saca a un CSS propio que solo baja con esta ruta.
import "./cartridge.css";

// Esta página no importa Phaser como valor. Cada cartucho (y con él el motor)
// llega por import() dinámico, así el chunk de Phaser solo se descarga aquí.
// engine/events.ts y engine/input.ts sí se importan: no tocan Phaser.
type CartridgeLoader = () => Promise<{ default: Cartridge }>;

const cartridgeLoaders: ReadonlyMap<CartridgeId, CartridgeLoader> = new Map<
  CartridgeId,
  CartridgeLoader
>([["fundamentos", () => import("@/koatl/cartridges/fundamentos")]]);

type LoadStatus = "loading" | "ready" | "error";

type StatusNotice = {
  readonly role: "status" | "alert";
  readonly messageKey: MessageKey;
  readonly className: string;
};

// Qué aviso se pinta sobre el escenario en cada estado de carga. "ready" no
// tiene aviso: ya se ve el juego.
const STATUS_NOTICES: ReadonlyMap<LoadStatus, StatusNotice> = new Map<
  LoadStatus,
  StatusNotice
>([
  [
    "loading",
    {
      role: "status",
      messageKey: "cartridge.loading",
      className: "k-play__status",
    },
  ],
  [
    "error",
    {
      role: "alert",
      messageKey: "cartridge.loadError",
      className: "k-play__status k-play__status--error",
    },
  ],
]);

/** Lleva el foco al escenario sin desplazar la página. */
function focusStage(stage: HTMLElement): void {
  stage.focus({ preventScroll: true });
}

export default function CartridgePage() {
  const { cartridgeId } = useParams();
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  // Un estado de acciones por montaje de la página. Lo escriben el teclado y
  // el pad táctil; lo lee el juego. Llega a todos por parámetro.
  const [actions] = useState(createActionState);

  const meta = findCartridge(cartridgeId);
  const loader =
    meta && meta.availability !== "locked"
      ? cartridgeLoaders.get(meta.id)
      : undefined;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !loader) return;

    let cancelled = false;
    // Todo lo que se abre aquí se apunta para cerrarlo al desmontar.
    const cleanups: (() => void)[] = [];
    setStatus("loading");

    // Puente de estado: el juego publica por el bus y aquí se refleja en
    // atributos data-* del contenedor. Va por ref directo al DOM, sin setState:
    // el juego publica en cada cuadro y la página no debe renderizarse con él.
    const events = createEventBus<KoatlEvents>();
    const attributes = createStateAttributes(container);
    cleanups.push(events.on("state", attributes.write), attributes.clear);

    loader()
      .then((module) => {
        // Si la página se desmontó a media descarga, no se crea ningún juego.
        if (cancelled) return;
        const cartridge = module.default;
        // unmount() termina en game.destroy(true) y quita el canvas del DOM.
        // Se apunta ANTES de montar: es idempotente, y así, si mount() lanza a
        // medias, el juego que ya se hubiera creado se destruye igual al salir.
        cleanups.push(cartridge.unmount);
        // El cartucho recibe solo su porción del progreso guardado.
        cartridge.mount(container, {
          lang: DEFAULT_LANG,
          progress: selectCartridgeProgress(
            readProgress(safeLocalStorage(window)),
            cartridge.id,
          ),
          actions,
          events,
        });
        // El teclado es del juego solo mientras el juego está montado: al
        // salir, las flechas y el espacio vuelven a ser de la página.
        cleanups.push(attachKeyboard(window, actions), actions.releaseAll);
        setStatus("ready");
        // El foco va al escenario: se puede jugar con el teclado nada más
        // cargar. preventScroll, porque enfocar no debe mover la página.
        focusStage(container);
      })
      .catch((error: unknown) => {
        console.error("[koatl] cartridge failed to load", error);
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      // En orden inverso al de apertura: lo último que se abrió se cierra primero.
      cleanups.reverse().forEach((cleanup) => cleanup());
    };
  }, [loader, actions]);

  // Id desconocido o cartucho bloqueado: de vuelta al estante.
  if (!meta || !loader) return <Navigate to="/koatl" replace />;

  const notice = STATUS_NOTICES.get(status);

  // La disposición (qué va arriba, abajo o a los lados, y si hay pad) la decide
  // cartridge.css con media queries; aquí solo se declaran las piezas.
  return (
    <div className="k-play">
      <header className="k-play__bar">
        <Link to="/koatl" className="k-play__back">
          <span aria-hidden="true">← </span>
          {t("cartridge.backToHub")}
        </Link>
      </header>
      <main className="k-play__stage">
        <h1 className="sr-only">{t(meta.titleKey)}</h1>
        {/*
          El escenario. Phaser mide esta caja para escalar el canvas y aquí se
          reflejan los data-*. Es enfocable: role="application" le dice a un
          lector de pantalla que aquí las teclas las maneja la página. Un clic
          o un toque en el canvas le devuelve el foco.
        */}
        <div
          ref={containerRef}
          className="k-play__canvas"
          data-testid="koatl-stage"
          role="application"
          aria-label={t("cartridge.stage")}
          tabIndex={0}
          onPointerDown={(event) => focusStage(event.currentTarget)}
        />
        {notice && (
          <p role={notice.role} className={notice.className}>
            {t(notice.messageKey)}
          </p>
        )}
      </main>
      {/* Reservada para el texto pedagógico (afirmaciones, guía) de las fases siguientes. */}
      <div className="k-play__text" data-testid="koatl-text-zone" />
      <TouchPad actions={actions} />
    </div>
  );
}
