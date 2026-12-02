// Bus de eventos del juego hacia fuera. Este archivo NO importa Phaser: lo usa
// CartridgePage, que debe quedar fuera del chunk del motor.
//
// El juego no toca el DOM ni localStorage: emite eventos. Quien quiera hacer
// algo con ellos se suscribe: hoy la página (puente de estado en data-*); en la
// fase de progreso, `save/` escuchará por este mismo bus `roomCompleted` y
// compañía. Agregar un evento es agregar una entrada a KoatlEvents.

/** Valores planos, listos para escribirse como texto. */
export type StateValue = string | number;

/**
 * Trozo de estado publicado por el juego. Las claves las decide quien emite
 * ("hero-state", "game"…): el bus y la página no saben qué es un héroe.
 */
export type StatePatch = Readonly<Record<string, StateValue>>;

export type KoatlEvents = {
  /** Estado observable del juego: para pruebas y accesibilidad. */
  readonly state: StatePatch;
  /**
   * Lo que enseña la zona de texto. Primero la afirmación de un bug recién
   * iluminado (`verdictShown: false`); pasada la pausa de lectura, la misma
   * afirmación con su veredicto y su explicación (`verdictShown: true`).
   */
  readonly revelation: {
    readonly claimId: string;
    readonly verdictShown: boolean;
  };
  /** La vida del héroe cambió (también al empezar y al reaparecer). */
  readonly heroHealth: {
    readonly hp: number;
    readonly maxHp: number;
  };
  /** El héroe recogió escamas. En la fase de progreso lo escuchará save/. */
  readonly scalesEarned: {
    readonly amount: number;
  };
  /** El héroe se quedó sin vida: reaparece y la sala vuelve a empezar. */
  readonly roomReset: {
    readonly roomId: string;
  };
};

type Listener<Payload> = (payload: Payload) => void;

/** Lo que ve el juego: solo puede emitir. */
export type EventSink<Events> = {
  emit<Type extends keyof Events>(type: Type, payload: Events[Type]): void;
};

export type EventBus<Events> = EventSink<Events> & {
  /** Suscribe y devuelve la función que cancela la suscripción. */
  on<Type extends keyof Events>(
    type: Type,
    listener: Listener<Events[Type]>,
  ): () => void;
};

/** Un bus por montaje: nace con la página del cartucho y muere con ella. */
export function createEventBus<Events>(): EventBus<Events> {
  const listeners: { [Type in keyof Events]?: Set<Listener<Events[Type]>> } = {};

  return {
    on(type, listener) {
      const registered = listeners[type] ?? new Set();
      registered.add(listener);
      listeners[type] = registered;
      return () => {
        registered.delete(listener);
      };
    },
    emit(type, payload) {
      listeners[type]?.forEach((listener) => listener(payload));
    },
  };
}
