// Entrada abstraída. Este archivo NO importa Phaser: lo usa CartridgePage.
//
// Las entidades del juego leen ACCIONES (left, right, jump, attack), nunca
// teclas ni toques. Cada fuente (teclado, pad táctil) traduce lo suyo a
// acciones y las apunta en un estado compartido; el juego saca una foto de ese
// estado una vez por cuadro.

export const ACTIONS = ["left", "right", "jump", "attack"] as const;
export type Action = (typeof ACTIONS)[number];

/**
 * Quién sostiene una acción: una tecla concreta, un dedo concreto. Mientras
 * quede alguien sosteniéndola, la acción sigue pulsada. Así soltar la flecha
 * no suelta "left" si la A sigue abajo.
 */
export type ActionHolder = string;

/** Foto de las acciones en un cuadro. Es lo único que leen las entidades. */
export type ActionFrame = {
  /** La acción está pulsada ahora mismo. */
  isDown(action: Action): boolean;
  /**
   * La acción se pulsó desde la foto anterior, aunque ya se haya soltado. Un
   * toque corto puede empezar y acabar entre dos cuadros: sin esto se perdería.
   */
  justPressed(action: Action): boolean;
};

/** Lo que usan las fuentes de entrada. */
export type ActionWriter = {
  press(holder: ActionHolder, action: Action): void;
  release(holder: ActionHolder, action: Action): void;
};

export type ActionState = ActionWriter & {
  /** Suelta todo (al perder el foco, por ejemplo). */
  releaseAll(): void;
  /**
   * Avisa cada vez que se suelta todo; devuelve la función que cancela el
   * aviso. Es para las fuentes que recuerdan por su cuenta qué tienen pulsado
   * (el pad táctil recuerda qué dedos tiene encima): con el aviso lo olvidan
   * también, y para volver a pulsar hay que soltar y tocar de nuevo.
   */
  onReleaseAll(listener: () => void): () => void;
  /** Una vez por cuadro: devuelve la foto y olvida las pulsaciones ya vistas. */
  sample(): ActionFrame;
};

/** Un estado de acciones por montaje del juego: sin estado a nivel de módulo. */
export function createActionState(): ActionState {
  const holders = new Map<Action, Set<ActionHolder>>(
    ACTIONS.map((action) => [action, new Set<ActionHolder>()]),
  );
  const pressed = new Set<Action>();
  const releaseListeners = new Set<() => void>();
  const holdersOf = (action: Action) => holders.get(action) ?? new Set();

  return {
    press(holder, action) {
      const holding = holdersOf(action);
      // Solo cuenta como pulsación nueva si nadie la sostenía ya.
      if (holding.size === 0) pressed.add(action);
      holding.add(holder);
    },
    release(holder, action) {
      holdersOf(action).delete(holder);
    },
    releaseAll() {
      holders.forEach((holding) => holding.clear());
      pressed.clear();
      // Al final: quien recibe el aviso ya ve todo suelto.
      releaseListeners.forEach((listener) => listener());
    },
    onReleaseAll(listener) {
      releaseListeners.add(listener);
      return () => {
        releaseListeners.delete(listener);
      };
    },
    sample() {
      const down = new Set(ACTIONS.filter((action) => holdersOf(action).size > 0));
      const fresh = new Set(pressed);
      pressed.clear();
      return {
        isDown: (action) => down.has(action),
        justPressed: (action) => fresh.has(action),
      };
    },
  };
}

// --- Teclado

/**
 * Tecla → acción. La clave es `KeyboardEvent.code`: la posición física de la
 * tecla, igual en cualquier distribución (en AZERTY, "KeyA" sigue siendo la
 * tecla que está donde la A de QWERTY). Agregar un alias es agregar una fila.
 */
export const KEY_BINDINGS: ReadonlyMap<string, Action> = new Map<string, Action>([
  ["ArrowLeft", "left"],
  ["KeyA", "left"],
  ["ArrowRight", "right"],
  ["KeyD", "right"],
  ["Space", "jump"],
  ["ArrowUp", "jump"],
  ["KeyW", "jump"],
  ["KeyJ", "attack"],
  ["KeyX", "attack"],
]);

/**
 * Cómo se le nombra a quien juega la tecla de una acción: la primera de la
 * tabla. De una tecla de letra se dice la letra ("KeyJ" → "J").
 */
export function keyCapFor(action: Action): string {
  const [code = ""] =
    [...KEY_BINDINGS].find(([, bound]) => bound === action) ?? [];
  return code.replace(LETTER_KEY_PREFIX, "");
}

// event.code de una tecla de letra: "KeyJ", "KeyA"…
const LETTER_KEY_PREFIX = /^Key/;

/**
 * Con el foco en uno de estos elementos, la tecla es suya y no del juego: en un
 * campo editable se escribe; en un control interactivo, Espacio y Enter lo
 * activan. El juego ni actúa ni cancela la tecla.
 */
export const KEYBOARD_PASSTHROUGH_SELECTORS: readonly string[] = [
  // Campos editables.
  "input",
  "textarea",
  "[contenteditable]:not([contenteditable='false'])",
  // Controles interactivos.
  "button",
  "a",
  "select",
  "summary",
];

const PASSTHROUGH_SELECTOR = KEYBOARD_PASSTHROUGH_SELECTORS.join(",");

function belongsToControl(event: KeyboardEvent): boolean {
  const { target } = event;
  return target instanceof Element && target.closest(PASSTHROUGH_SELECTOR) !== null;
}

/** Con Ctrl, Alt o Meta es un atajo del navegador o del sistema. */
function isShortcut(event: KeyboardEvent): boolean {
  return event.ctrlKey || event.altKey || event.metaKey;
}

const keyHolder = (code: string): ActionHolder => `key:${code}`;

/** Dónde se escucha el teclado. Llega por parámetro: aquí no hay globales. */
export type KeyboardTarget = Pick<
  Window,
  "addEventListener" | "removeEventListener"
>;

/**
 * Conecta el teclado al estado de acciones y devuelve la función que lo
 * desconecta. Mientras esté conectado, las teclas mapeadas no hacen su acción
 * por defecto (las flechas y el espacio no desplazan la página).
 */
export function attachKeyboard(
  target: KeyboardTarget,
  actions: ActionWriter,
): () => void {
  const onKeyDown = (event: KeyboardEvent): void => {
    const action = KEY_BINDINGS.get(event.code);
    if (!action || isShortcut(event) || belongsToControl(event)) return;
    // También en la autorrepetición: una tecla mantenida sigue pidiendo scroll.
    event.preventDefault();
    if (event.repeat) return;
    actions.press(keyHolder(event.code), action);
  };

  // Soltar no se filtra nunca: si el foco cambió de sitio con la tecla abajo,
  // la acción tiene que soltarse igual o se quedaría pegada.
  const onKeyUp = (event: KeyboardEvent): void => {
    const action = KEY_BINDINGS.get(event.code);
    if (!action) return;
    actions.release(keyHolder(event.code), action);
  };

  target.addEventListener("keydown", onKeyDown);
  target.addEventListener("keyup", onKeyUp);
  return () => {
    target.removeEventListener("keydown", onKeyDown);
    target.removeEventListener("keyup", onKeyUp);
  };
}
