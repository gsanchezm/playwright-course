// Pad táctil. Es DOM, no canvas: así se puede localizar por rol, medir y
// estilar con CSS, y el canvas solo dibuja el mundo del juego.
//
// Que se vea o no lo decide una media query de CSS, (pointer: coarse), en
// cartridge.css. Aquí no hay detección por JavaScript: el componente se
// renderiza siempre y el CSS lo oculta cuando hay ratón.
//
// Nada de esto usa estado de React: las pulsaciones van directo al estado de
// acciones del juego y el resaltado visual, a un atributo data-* por ref. Un
// dedo que se arrastra dispara decenas de eventos por segundo.
import { useRef, type PointerEvent, type SyntheticEvent } from "react";
import type {
  Action,
  ActionHolder,
  ActionWriter,
} from "@/koatl/engine/input";
import { t, type MessageKey } from "@/koatl/i18n";
import { HALF } from "@/koatl/engine/config";
import { directionAt, type MoveAction } from "./padDirection";

type TouchPadProps = {
  readonly actions: ActionWriter;
};

const MOVE_HOLDER: ActionHolder = "touch:move";

// Cada dedo sostiene el botón por su cuenta: si dos dedos lo pisan y uno se
// levanta, el botón sigue pulsado.
const buttonHolder = (action: Action, pointerId: number): ActionHolder =>
  `touch:${action}:${pointerId}`;

// Sin esto, mantener el dedo abre el menú contextual en Android. El CSS evita
// la selección y los gestos, pero el menú solo se cancela desde el evento.
const preventDefault = (event: SyntheticEvent): void => event.preventDefault();

/** Dedos apoyados en la zona, en orden de llegada: id del puntero → su X. */
type FingersOnZone = Map<number, number>;

/** X del centro de la zona, en coordenadas de la ventana. */
function centerOf(zone: HTMLElement): number {
  const box = zone.getBoundingClientRect();
  return box.left + box.width * HALF;
}

/**
 * Dirección que pide la zona: la del dedo que manda, que es el primero que
 * llegó de los que siguen apoyados. Sin dedos, ninguna.
 */
function commandedDirection(
  fingers: FingersOnZone,
  zone: HTMLElement,
): MoveAction | undefined {
  // Un Map recuerda el orden de inserción: su primer valor es el más antiguo.
  const [commandingX] = fingers.values();
  if (commandingX === undefined) return undefined;
  return directionAt(commandingX - centerOf(zone));
}

/**
 * Zona de dirección: UNA sola zona, no dos botones. La acción sale de dónde
 * está el dedo respecto al centro, así que deslizar de ← a → sin levantarlo
 * cambia de sentido, como en un mando de verdad.
 *
 * Puede haber más de un dedo apoyado (al cambiar de pulgar, por ejemplo).
 * Manda el que llegó primero; si se levanta, toma el mando el siguiente, sin
 * que haga falta levantarlo y volver a tocar.
 */
function MoveZone({ actions }: TouchPadProps) {
  // Refs, no estado: cambiarlas no renderiza.
  const fingers = useRef<FingersOnZone>(new Map());
  const current = useRef<MoveAction | undefined>(undefined);

  // Tras cualquier cambio en los dedos: recalcula y aplica solo si cambió.
  const refresh = (zone: HTMLElement): void => {
    const direction = commandedDirection(fingers.current, zone);
    const previous = current.current;
    if (direction === previous) return;
    current.current = direction;
    if (previous) actions.release(MOVE_HOLDER, previous);
    if (direction) actions.press(MOVE_HOLDER, direction);
    // Resaltado de la mitad activa (ver cartridge.css).
    zone.dataset.direction = direction ?? "";
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>): void => {
    // Evita que el toque le quite el foco al escenario.
    event.preventDefault();
    // Con la captura, la zona sigue recibiendo el dedo aunque se salga de ella.
    event.currentTarget.setPointerCapture(event.pointerId);
    fingers.current.set(event.pointerId, event.clientX);
    refresh(event.currentTarget);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>): void => {
    // Solo cuentan los dedos que bajaron en la zona.
    if (!fingers.current.has(event.pointerId)) return;
    // Actualizar una clave que ya existe no cambia su lugar en el orden.
    fingers.current.set(event.pointerId, event.clientX);
    refresh(event.currentTarget);
  };

  // Vale para levantar el dedo, para una cancelación del sistema (una llamada,
  // un gesto del navegador) y para la pérdida de la captura.
  const onPointerEnd = (event: PointerEvent<HTMLElement>): void => {
    if (!fingers.current.delete(event.pointerId)) return;
    refresh(event.currentTarget);
  };

  return (
    <div
      className="k-pad__move"
      role="group"
      aria-label={t("pad.move")}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
      onContextMenu={preventDefault}
    >
      {/* Flechas dibujadas con CSS: son decoración, no texto que traducir. */}
      <span className="k-pad__arrow k-pad__arrow--left" aria-hidden="true" />
      <span className="k-pad__arrow k-pad__arrow--right" aria-hidden="true" />
    </div>
  );
}

type PadButton = {
  readonly action: Action;
  readonly labelKey: MessageKey;
};

// Agregar un botón al pad es agregar una fila aquí.
const PAD_BUTTONS: readonly PadButton[] = [
  { action: "attack", labelKey: "pad.attack" },
  { action: "jump", labelKey: "pad.jump" },
];

function ActionButton({
  action,
  labelKey,
  actions,
}: PadButton & TouchPadProps) {
  const onPointerDown = (event: PointerEvent<HTMLButtonElement>): void => {
    // Evita que el botón se quede con el foco, que debe seguir en el
    // escenario: con el foco en un botón, el teclado deja de ser del juego
    // (ver KEYBOARD_PASSTHROUGH_SELECTORS).
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.pressed = "true";
    actions.press(buttonHolder(action, event.pointerId), action);
  };

  const onPointerEnd = (event: PointerEvent<HTMLButtonElement>): void => {
    delete event.currentTarget.dataset.pressed;
    actions.release(buttonHolder(action, event.pointerId), action);
  };

  return (
    <button
      type="button"
      className="k-pad__button"
      // Fuera del orden de tabulación: quien usa teclado ya tiene las teclas.
      tabIndex={-1}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
      onContextMenu={preventDefault}
    >
      {t(labelKey)}
    </button>
  );
}

/**
 * Pad táctil: zona de dirección + botones de acción. Devuelve dos bloques
 * hermanos para que la rejilla de la página los coloque por separado (juntos
 * abajo en vertical; uno a cada lado del canvas en horizontal).
 */
export function TouchPad({ actions }: TouchPadProps) {
  return (
    <>
      <MoveZone actions={actions} />
      <div className="k-pad__actions">
        {PAD_BUTTONS.map((button) => (
          <ActionButton key={button.action} {...button} actions={actions} />
        ))}
      </div>
    </>
  );
}
