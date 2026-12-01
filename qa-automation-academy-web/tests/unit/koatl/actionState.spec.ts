import { test, expect } from "@playwright/test";
import {
  ACTIONS,
  createActionState,
  type Action,
  type ActionFrame,
  type ActionState,
} from "@/koatl/engine/input";

// Estado de acciones (engine/input.ts). Las fuentes de entrada (teclado, pad)
// apuntan aquí quién sostiene cada acción, y el juego saca una FOTO por cuadro
// con sample(). La foto dice dos cosas de cada acción:
//
//   isDown       está pulsada ahora mismo;
//   justPressed  se pulsó desde la foto anterior, aunque ya se haya soltado.
//
// No hay teclado ni dedos de verdad: cada caso es un guion de llamadas y las
// fotos que deben salir. Que una tecla real llegue hasta aquí es cosa de los e2e.

// Quién sostiene una acción: una tecla concreta, un dedo concreto.
const SPACE = "key:Space";
const ARROW_UP = "key:ArrowUp";
const ARROW_LEFT = "key:ArrowLeft";
const FINGER = "touch:jump:1";

/** Una foto resumida: qué acciones están abajo y cuáles son recién pulsadas. */
type Shot = { readonly down: readonly Action[]; readonly fresh: readonly Action[] };

const NOTHING: Shot = { down: [], fresh: [] };

const shotOf = (frame: ActionFrame): Shot => ({
  down: ACTIONS.filter((action) => frame.isDown(action)),
  fresh: ACTIONS.filter((action) => frame.justPressed(action)),
});

type ActionCase = {
  readonly title: string;
  /** El guion: usa el estado y devuelve las fotos que fue sacando. */
  readonly run: (actions: ActionState) => readonly ActionFrame[];
  readonly expected: readonly Shot[];
};

const CASES: readonly ActionCase[] = [
  {
    title: "sin tocar nada, la foto sale vacía",
    run: (actions) => [actions.sample()],
    expected: [NOTHING],
  },
  {
    title: "pulsar deja la acción abajo y cuenta como recién pulsada",
    run: (actions) => {
      actions.press(SPACE, "jump");
      return [actions.sample()];
    },
    expected: [{ down: ["jump"], fresh: ["jump"] }],
  },
  {
    title: "\"recién pulsada\" dura una sola foto; \"abajo\" dura mientras se sostenga",
    run: (actions) => {
      actions.press(SPACE, "jump");
      return [actions.sample(), actions.sample()];
    },
    expected: [
      { down: ["jump"], fresh: ["jump"] },
      { down: ["jump"], fresh: [] },
    ],
  },
  {
    title: "soltar deja la acción arriba",
    run: (actions) => {
      actions.press(SPACE, "jump");
      const held = actions.sample();
      actions.release(SPACE, "jump");
      return [held, actions.sample()];
    },
    expected: [{ down: ["jump"], fresh: ["jump"] }, NOTHING],
  },
  {
    // Un toque corto puede empezar y acabar entre dos cuadros.
    title: "un toque que empieza y acaba entre dos fotos no se pierde",
    run: (actions) => {
      actions.press(FINGER, "jump");
      actions.release(FINGER, "jump");
      return [actions.sample(), actions.sample()];
    },
    expected: [{ down: [], fresh: ["jump"] }, NOTHING],
  },
  {
    title: "cada acción va por su cuenta",
    run: (actions) => {
      actions.press(ARROW_LEFT, "left");
      const first = actions.sample();
      actions.press(SPACE, "jump");
      return [first, actions.sample()];
    },
    expected: [
      { down: ["left"], fresh: ["left"] },
      { down: ["left", "jump"], fresh: ["jump"] },
    ],
  },
  {
    // Espacio y ↑ son la misma acción: soltar una no la suelta si la otra sigue.
    title: "con dos teclas sosteniendo la misma acción, soltar una no la suelta",
    run: (actions) => {
      actions.press(SPACE, "jump");
      actions.press(ARROW_UP, "jump");
      actions.release(SPACE, "jump");
      const oneLeft = actions.sample();
      actions.release(ARROW_UP, "jump");
      return [oneLeft, actions.sample()];
    },
    expected: [{ down: ["jump"], fresh: ["jump"] }, NOTHING],
  },
  {
    // Límite conocido (CLAUDE.md): con la acción ya sostenida, una segunda
    // tecla alias no cuenta como pulsación nueva.
    title: "una segunda tecla sobre una acción ya sostenida no cuenta como pulsación nueva",
    run: (actions) => {
      actions.press(SPACE, "jump");
      const first = actions.sample();
      actions.press(ARROW_UP, "jump");
      return [first, actions.sample()];
    },
    expected: [
      { down: ["jump"], fresh: ["jump"] },
      { down: ["jump"], fresh: [] },
    ],
  },
  {
    title: "soltar y volver a pulsar sí es una pulsación nueva",
    run: (actions) => {
      actions.press(SPACE, "jump");
      const first = actions.sample();
      actions.release(SPACE, "jump");
      actions.press(SPACE, "jump");
      return [first, actions.sample()];
    },
    expected: [
      { down: ["jump"], fresh: ["jump"] },
      { down: ["jump"], fresh: ["jump"] },
    ],
  },
  {
    title: "que suelte quien no la sostenía no cambia nada",
    run: (actions) => {
      actions.press(SPACE, "jump");
      actions.release(ARROW_UP, "jump");
      return [actions.sample()];
    },
    expected: [{ down: ["jump"], fresh: ["jump"] }],
  },
  {
    title: "una foto no cambia después de sacada",
    run: (actions) => {
      const before = actions.sample();
      actions.press(SPACE, "jump");
      return [before];
    },
    expected: [NOTHING],
  },
  {
    title: "releaseAll suelta todas las acciones y olvida las pulsaciones pendientes",
    run: (actions) => {
      actions.press(ARROW_LEFT, "left");
      actions.press(SPACE, "jump");
      actions.releaseAll();
      return [actions.sample()];
    },
    expected: [NOTHING],
  },
  {
    // Decisión cerrada (CLAUDE.md): tras una pausa, una entrada que sigue
    // mantenida no se reanuda sola. La tecla sigue físicamente abajo, pero para
    // el juego ya no hay nada sostenido; cuando por fin llega su keyup no pasa
    // nada, y hace falta una pulsación nueva.
    title: "tras releaseAll, lo que seguía mantenido no se reanuda solo: hay que soltar y volver a pulsar",
    run: (actions) => {
      actions.press(ARROW_LEFT, "left");
      const running = actions.sample();
      actions.releaseAll();
      const afterPause = actions.sample();
      const stillHeld = actions.sample();
      actions.release(ARROW_LEFT, "left");
      const afterKeyUp = actions.sample();
      actions.press(ARROW_LEFT, "left");
      return [running, afterPause, stillHeld, afterKeyUp, actions.sample()];
    },
    expected: [
      { down: ["left"], fresh: ["left"] },
      NOTHING,
      NOTHING,
      NOTHING,
      { down: ["left"], fresh: ["left"] },
    ],
  },
];

test.describe("Estado de acciones — pulsar, soltar y sacar la foto", () => {
  for (const testCase of CASES) {
    test(testCase.title, () => {
      const frames = testCase.run(createActionState());

      expect(frames.map(shotOf)).toEqual(testCase.expected);
    });
  }

  test("cada estado es independiente: no hay estado compartido entre montajes", () => {
    const first = createActionState();
    const second = createActionState();

    first.press(SPACE, "jump");

    expect(shotOf(second.sample())).toEqual(NOTHING);
  });
});

// El pad táctil recuerda por su cuenta qué dedos tiene encima. Cuando el juego
// suelta todo (al pausarse), el pad tiene que enterarse para olvidarlos
// también: si no, seguiría dibujando una dirección que ya no está pulsada.
test.describe("Estado de acciones — avisar de que se soltó todo", () => {
  /** Lo que oyó cada suscriptor, en orden. */
  type Heard = string[];

  type NoticeCase = {
    readonly title: string;
    readonly run: (actions: ActionState, heard: Heard) => void;
    readonly expected: Heard;
  };

  const NOTICES: readonly NoticeCase[] = [
    {
      title: "quien se suscribe se entera de cada releaseAll",
      run: (actions, heard) => {
        actions.onReleaseAll(() => heard.push("todo suelto"));
        actions.releaseAll();
        actions.releaseAll();
      },
      expected: ["todo suelto", "todo suelto"],
    },
    {
      title: "varios suscriptores se enteran todos",
      run: (actions, heard) => {
        actions.onReleaseAll(() => heard.push("zona"));
        actions.onReleaseAll(() => heard.push("botón"));
        actions.releaseAll();
      },
      expected: ["zona", "botón"],
    },
    {
      title: "soltar una sola acción no es soltar todo: no avisa",
      run: (actions, heard) => {
        actions.onReleaseAll(() => heard.push("todo suelto"));
        actions.press(SPACE, "jump");
        actions.release(SPACE, "jump");
      },
      expected: [],
    },
    {
      title: "cancelar el aviso deja de recibirlo",
      run: (actions, heard) => {
        const cancel = actions.onReleaseAll(() => heard.push("todo suelto"));
        actions.releaseAll();
        cancel();
        actions.releaseAll();
      },
      expected: ["todo suelto"],
    },
    {
      // Quien recibe el aviso puede fiarse: ya no queda nada sostenido.
      title: "cuando llega el aviso, las acciones ya están sueltas",
      run: (actions, heard) => {
        actions.press(ARROW_LEFT, "left");
        actions.onReleaseAll(() =>
          heard.push(JSON.stringify(shotOf(actions.sample()))),
        );
        actions.releaseAll();
      },
      expected: [JSON.stringify(NOTHING)],
    },
  ];

  for (const testCase of NOTICES) {
    test(testCase.title, () => {
      const heard: Heard = [];

      testCase.run(createActionState(), heard);

      expect(heard).toEqual(testCase.expected);
    });
  }
});
