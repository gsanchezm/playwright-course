import { test, expect } from "@playwright/test";
import { createEventBus, type EventBus } from "@/koatl/engine/events";

// Bus de eventos (engine/events.ts): por aquí el juego cuenta lo que pasa, sin
// tocar el DOM ni el almacenamiento. Es una fábrica sin dependencias, así que
// se prueba con un bus recién creado en cada caso.

// Dos tipos de evento inventados para la prueba: el bus no sabe cuáles existen.
type TestEvents = {
  readonly score: number;
  readonly message: string;
};

/** Lo que oyó cada suscriptor, en el orden en que lo oyó. */
type Heard = string[];

type BusCase = {
  readonly title: string;
  /** Usa el bus y apunta en `heard` lo que oye cada suscriptor. */
  readonly run: (bus: EventBus<TestEvents>, heard: Heard) => void;
  readonly expected: Heard;
};

const CASES: readonly BusCase[] = [
  {
    title: "emitir sin que nadie escuche no falla",
    run: (bus) => {
      bus.emit("score", 1);
    },
    expected: [],
  },
  {
    title: "quien se suscribe recibe lo que se emite",
    run: (bus, heard) => {
      bus.on("score", (score) => heard.push(`score ${score}`));
      bus.emit("score", 10);
    },
    expected: ["score 10"],
  },
  {
    title: "varios suscriptores reciben todos, en el orden en que se suscribieron",
    run: (bus, heard) => {
      bus.on("score", (score) => heard.push(`primero ${score}`));
      bus.on("score", (score) => heard.push(`segundo ${score}`));
      bus.emit("score", 5);
    },
    expected: ["primero 5", "segundo 5"],
  },
  {
    title: "cada emisión llega una vez, en orden",
    run: (bus, heard) => {
      bus.on("score", (score) => heard.push(`score ${score}`));
      bus.emit("score", 1);
      bus.emit("score", 2);
    },
    expected: ["score 1", "score 2"],
  },
  {
    title: "un suscriptor solo recibe su tipo de evento",
    run: (bus, heard) => {
      bus.on("score", (score) => heard.push(`score ${score}`));
      bus.on("message", (message) => heard.push(`message ${message}`));
      bus.emit("message", "hola");
    },
    expected: ["message hola"],
  },
  {
    title: "lo emitido antes de suscribirse no se recibe después",
    run: (bus, heard) => {
      bus.emit("score", 1);
      bus.on("score", (score) => heard.push(`score ${score}`));
    },
    expected: [],
  },
  {
    title: "cancelar la suscripción deja de recibir",
    run: (bus, heard) => {
      const cancel = bus.on("score", (score) => heard.push(`score ${score}`));
      bus.emit("score", 1);
      cancel();
      bus.emit("score", 2);
    },
    expected: ["score 1"],
  },
  {
    title: "cancelar una suscripción no afecta a las demás",
    run: (bus, heard) => {
      const cancel = bus.on("score", (score) => heard.push(`primero ${score}`));
      bus.on("score", (score) => heard.push(`segundo ${score}`));
      cancel();
      bus.emit("score", 3);
    },
    expected: ["segundo 3"],
  },
  {
    title: "cancelar dos veces no hace daño",
    run: (bus, heard) => {
      const cancel = bus.on("score", (score) => heard.push(`score ${score}`));
      cancel();
      cancel();
      bus.emit("score", 4);
    },
    expected: [],
  },
];

test.describe("Bus de eventos", () => {
  for (const testCase of CASES) {
    test(testCase.title, () => {
      const heard: Heard = [];

      testCase.run(createEventBus<TestEvents>(), heard);

      expect(heard).toEqual(testCase.expected);
    });
  }

  test("cada bus es independiente: no hay estado compartido entre montajes", () => {
    const heard: Heard = [];
    const first = createEventBus<TestEvents>();
    const second = createEventBus<TestEvents>();
    first.on("score", (score) => heard.push(`primer bus ${score}`));

    second.emit("score", 9);

    expect(heard).toEqual([]);
  });
});
