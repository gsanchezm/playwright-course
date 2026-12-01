import Phaser from "phaser";
import type { EventSink, KoatlEvents } from "./events";
import type { ActionState } from "./input";

type Attention = {
  readonly focused: boolean;
  readonly visible: boolean;
};

// Qué cambia con cada evento de Phaser. BLUR/FOCUS: la ventana pierde o gana el
// foco. HIDDEN/VISIBLE: la pestaña deja de verse o vuelve.
const ATTENTION_EVENTS: ReadonlyMap<string, Partial<Attention>> = new Map([
  [Phaser.Core.Events.BLUR, { focused: false }],
  [Phaser.Core.Events.FOCUS, { focused: true }],
  [Phaser.Core.Events.HIDDEN, { visible: false }],
  [Phaser.Core.Events.VISIBLE, { visible: true }],
]);

type FocusPauseDeps = {
  readonly actions: Pick<ActionState, "releaseAll">;
  readonly events: EventSink<KoatlEvents>;
};

/**
 * Una sola regla: el juego corre si la ventana tiene el foco Y la pestaña se
 * ve. Si falta cualquiera de las dos, se sueltan todas las acciones (para que
 * el héroe no se quede corriendo solo: el keyup de una tecla que se suelta en
 * otra ventana nunca llega) y el juego se pausa. Al volver, reanuda.
 */
export function attachFocusPause(
  game: Phaser.Game,
  { actions, events }: FocusPauseDeps,
): void {
  let attention: Attention = { focused: true, visible: true };
  let running = true;

  const pause = (): void => {
    actions.releaseAll();
    game.pause();
    events.emit("state", { game: "paused" });
  };
  const resume = (): void => {
    game.resume();
    events.emit("state", { game: "running" });
  };

  const update = (change: Partial<Attention>): void => {
    attention = { ...attention, ...change };
    const shouldRun = attention.focused && attention.visible;
    if (shouldRun === running) return;
    running = shouldRun;
    const react = running ? resume : pause;
    react();
  };

  ATTENTION_EVENTS.forEach((change, event) => {
    game.events.on(event, () => update(change));
  });
  events.emit("state", { game: "running" });
}
