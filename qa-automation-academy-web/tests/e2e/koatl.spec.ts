import { test, expect, type Locator, type Page } from "@playwright/test";
// Los tests leen los MISMOS datos de ajuste que el juego (son archivos de solo
// datos, sin Phaser): si mañana el enfriamiento pasa de 350 a 500 ms, el test
// sigue comparando contra el valor real y no contra una copia desactualizada.
import { revealPauseMs } from "../../src/koatl/cartridges/fundamentos/bugs/bugTiming";
import {
  BUG_TUNING,
  HERO_TUNING,
} from "../../src/koatl/cartridges/fundamentos/config";
import { TEST_ROOM } from "../../src/koatl/cartridges/fundamentos/rooms/testRoom";
import type { BugSpawn } from "../../src/koatl/cartridges/fundamentos/rooms/types";
// Con el contenido pasa lo mismo: las afirmaciones, sus límites de longitud y
// los textos de la interfaz salen de donde los lee la página (content/ e
// i18n/). Ningún test lleva escrita una frase que pueda quedarse vieja.
import { findClaim } from "../../src/koatl/content";
import { CLAIM_LIMITS, type Claim } from "../../src/koatl/content/claims";
import { countWords } from "../../src/koatl/content/words";
import { GAME_HEIGHT, GAME_WIDTH } from "../../src/koatl/engine/config";
import { keyCapFor } from "../../src/koatl/engine/input";
import { t, tParams } from "../../src/koatl/i18n";

// Koatl es la capa gamificada de la academia: un hub con estante de cartuchos
// (/koatl) y un juego por cartucho (/koatl/:id).
//
// Esta suite corre contra el build de producción (playwright.config.ts hace
// `pnpm build` antes de `pnpm preview`): los guardianes de bundle solo tienen
// sentido contra los archivos que de verdad se publican.

// El motor (Phaser) pesa ~1.7 MB y vive en un chunk propio. vite.config.ts le da
// nombre estable con manualChunks: assets/phaser-<hash>.js. El patrón ignora el
// hash a propósito, porque cambia en cada build.
const PHASER_CHUNK = /\/assets\/phaser-[\w-]+\.js$/;

// Las fuentes de Koatl se piden a Google Fonts solo desde sus páginas. "Michroma"
// aparece tanto en la URL de la hoja de estilos como en la de los .woff2.
const KOATL_FONT = /michroma/i;

// Clave y forma del progreso guardado (ver src/koatl/save/progress.ts).
const PROGRESS_KEY = "koatl:progress:v1";

type SavedCartridge = {
  completedRooms: string[];
  scales: number;
  completed: boolean;
};
type SavedProgress = { cartridges: Record<string, SavedCartridge> };

const IN_PROGRESS: SavedCartridge = {
  completedRooms: ["sala-1"],
  scales: 3,
  completed: false,
};
const COMPLETED: SavedCartridge = {
  completedRooms: ["sala-1", "sala-2"],
  scales: 9,
  completed: true,
};

/** Anota las URL que la página pida y que cumplan el patrón. */
function trackRequests(page: Page, pattern: RegExp): string[] {
  const requested: string[] = [];
  page.on("request", (request) => {
    if (pattern.test(request.url())) requested.push(request.url());
  });
  return requested;
}

/** Anota las excepciones de JavaScript que nadie capturó en la página. */
function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

/**
 * Siembra localStorage ANTES de que cargue la app. addInitScript corre en cada
 * navegación, antes que cualquier script de la página: así el hub arranca ya
 * con ese progreso, igual que le pasaría a alguien que vuelve otro día.
 */
async function seedStorage(page: Page, rawValue: string): Promise<void> {
  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [PROGRESS_KEY, rawValue] as const,
  );
}

function seedProgress(page: Page, progress: SavedProgress): Promise<void> {
  return seedStorage(page, JSON.stringify(progress));
}

const shelfOf = (page: Page) => page.getByRole("list", { name: "Estante" });
const cardOf = (page: Page, name: string) =>
  shelfOf(page).getByRole("listitem").filter({ hasText: name });

// ---------------------------------------------------------------------------
// Puente de estado del cartucho
//
// Playwright no ve dentro de un <canvas>: para él es una imagen. Por eso el
// juego publica su estado en atributos data-* del contenedor del canvas:
//   data-game              running | paused
//   data-hero-state        idle | run | jump | fall | attack | hurt
//   data-hero-state-since  instante del RELOJ DEL JUEGO (ms) en que entró al estado
//   data-hero-x / -y       posición redondeada (centro y pies), en píxeles lógicos
//   data-camera-x          desplazamiento de la cámara, en píxeles lógicos
// Los tests leen esos atributos; nunca miran píxeles ni esperan "un ratito".
// ---------------------------------------------------------------------------

const stageOf = (page: Page) => page.getByTestId("koatl-stage");

/** Abre el cartucho y espera a que el héroe esté de pie en la sala. */
async function openCartridge(page: Page): Promise<void> {
  await page.goto("/koatl/fundamentos");
  await expect(stageOf(page)).toHaveAttribute("data-hero-state", "idle");
}

/** Lee un atributo numérico del puente. */
async function stageNumber(page: Page, attribute: string): Promise<number> {
  return Number(await stageOf(page).getAttribute(attribute));
}

type HeroSample = {
  state: string;
  since: number;
  x: number;
  y: number;
  cameraX: number;
};
type KeyLogEntry = { code: string; prevented: boolean };
/** Lo que el puente dice de la partida en un instante: héroe y bug iluminado. */
type PlaySample = {
  heroState: string;
  heroSince: number;
  heroX: number;
  hp: number;
  invulnerable: string;
  bugsRemaining: number;
  bugState: string;
  bugSince: number;
};

declare global {
  interface Window {
    koatlHeroSamples?: HeroSample[];
    koatlPlaySamples?: PlaySample[];
    koatlZoneTexts?: string[];
    koatlZoneOriginals?: { node: Text; data: string }[];
    koatlWrites?: string[];
    koatlKeyLog?: KeyLogEntry[];
    koatlFrames?: number;
  }
}

/**
 * Graba el estado del héroe cada vez que cambia. Hace falta porque algunos
 * estados duran muy poco ("attack" vive 120 ms): consultando desde el test se
 * escaparían entre una consulta y la siguiente. Un MutationObserver corre
 * DENTRO de la página y no se pierde ninguno.
 *
 * Devuelve una función que trae lo grabado hasta ese momento.
 */
async function recordHero(page: Page): Promise<() => Promise<HeroSample[]>> {
  await stageOf(page).evaluate((stage) => {
    const read = (): HeroSample => ({
      state: stage.dataset.heroState ?? "",
      since: Number(stage.dataset.heroStateSince),
      x: Number(stage.dataset.heroX),
      y: Number(stage.dataset.heroY),
      cameraX: Number(stage.dataset.cameraX),
    });
    const samples = [read()];
    window.koatlHeroSamples = samples;
    new MutationObserver(() => samples.push(read())).observe(stage, {
      attributes: true,
    });
  });
  return () => page.evaluate(() => window.koatlHeroSamples ?? []);
}

/** De todas las muestras, solo las entradas a un estado nuevo. */
function stateChanges(samples: HeroSample[]): HeroSample[] {
  return samples.filter(
    (sample, index) => index === 0 || sample.since !== samples[index - 1].since,
  );
}

const statesOf = (samples: HeroSample[]) =>
  stateChanges(samples).map((sample) => sample.state);

/** Un salto completo, visto desde el puente. */
const FULL_JUMP = ["idle", "jump", "fall", "idle"];

/**
 * Machaca el ataque mucho más rápido que el enfriamiento y comprueba que el
 * juego lo respeta. La comparación es en TIEMPO DE JUEGO (data-hero-state-since),
 * no en tiempo real: da igual si la máquina va lenta o si el test se pausa.
 */
async function expectCooldownRespected(
  page: Page,
  attackOnce: () => Promise<void>,
): Promise<void> {
  const samples = await recordHero(page);
  const attackStarts = async () =>
    stateChanges(await samples()).filter((entry) => entry.state === "attack");

  // expect.poll repite la función hasta que la aserción se cumple. Aquí cada
  // intento, además de leer, pulsa el ataque: varias pulsaciones por cada
  // ataque que el enfriamiento deja pasar.
  let presses = 0;
  await expect
    .poll(
      async () => {
        await attackOnce();
        presses += 1;
        return (await attackStarts()).length;
      },
      { intervals: [20], timeout: 15_000 },
    )
    .toBeGreaterThanOrEqual(3);

  const entries = stateChanges(await samples());
  const attacks = entries.filter((entry) => entry.state === "attack");
  // Control: si cada pulsación hubiera atacado, el test no probaría nada.
  expect(presses, "el enfriamiento debe descartar pulsaciones").toBeGreaterThan(
    attacks.length,
  );

  // Entre el inicio de un ataque y el del siguiente pasa, como mínimo, el
  // enfriamiento. Sin tolerancias: el juego decide con este mismo reloj.
  const gaps = attacks
    .slice(1)
    .map((attack, index) => attack.since - attacks[index].since);
  for (const gap of gaps) {
    expect(gap).toBeGreaterThanOrEqual(HERO_TUNING.attackCooldownMs);
  }

  // Y el haz dura lo que dicen los datos: el estado siguiente a cada ataque
  // empieza, como pronto, al acabar el haz (y antes de que venza el enfriamiento).
  const beamTimes = entries.flatMap((entry, index) => {
    const next = entries[index + 1];
    return entry.state === "attack" && next ? [next.since - entry.since] : [];
  });
  expect(beamTimes.length).toBeGreaterThan(0);
  for (const beamTime of beamTimes) {
    expect(beamTime).toBeGreaterThanOrEqual(HERO_TUNING.beamDurationMs);
    expect(beamTime).toBeLessThan(HERO_TUNING.attackCooldownMs);
  }

  await expect(stageOf(page)).toHaveAttribute("data-hero-state", "idle");
}

/**
 * Anota cada keydown y si alguien canceló su acción por defecto.
 *
 * El dato se lee con setTimeout, cuando el evento YA terminó de recorrer todos
 * los listeners: leerlo dentro del listener solo vería lo que hicieron los
 * registrados antes que este, y el orden de registro no debe decidir el test.
 */
async function logKeydowns(page: Page): Promise<void> {
  await page.evaluate(() => {
    const log: KeyLogEntry[] = [];
    window.koatlKeyLog = log;
    window.addEventListener("keydown", (event) => {
      setTimeout(() =>
        log.push({ code: event.code, prevented: event.defaultPrevented }),
      );
    });
  });
}

const keyLog = (page: Page) => page.evaluate(() => window.koatlKeyLog ?? []);

type Point = { x: number; y: number };

/** Un punto dentro de un elemento: (0.5, 0.5) es el centro. */
async function pointIn(
  locator: Locator,
  xRatio = 0.5,
  yRatio = 0.5,
): Promise<Point> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("El elemento no está en pantalla");
  return { x: box.x + box.width * xRatio, y: box.y + box.height * yRatio };
}

/**
 * Dedos de verdad sobre la pantalla.
 *
 * page.touchscreen solo sabe dar un toque corto con un dedo. Para mantener
 * pulsado, deslizar y usar dos dedos a la vez hay que hablarle a Chromium por
 * su protocolo de depuración (CDP), con Input.dispatchTouchEvent. De ahí el
 * navegador genera eventos de puntero reales (isTrusted, un pointerId por dedo).
 *
 * La lista de dedos que recibe no significa lo mismo en cada tipo de evento:
 *   touchStart / touchMove → TODOS los dedos que hay en pantalla en ese momento;
 *   touchEnd               → solo los dedos que se LEVANTAN.
 * Confundirlo levanta el dedo equivocado, y el test seguiría en verde si no
 * comprobara qué pasa con el otro.
 *
 * Solo funciona en Chromium: lo que estos tests no pueden decir de Safari en
 * un iPhone hay que probarlo a mano.
 */
async function createFingers(page: Page) {
  type Finger = Point & { id: number };
  const cdp = await page.context().newCDPSession(page);
  let touching: Finger[] = [];
  const send = (
    type: "touchStart" | "touchMove" | "touchEnd" | "touchCancel",
    touchPoints: Finger[],
  ) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });

  const down = async (id: number, point: Point): Promise<void> => {
    touching = [...touching, { id, ...point }];
    await send("touchStart", touching);
  };
  const move = async (id: number, point: Point): Promise<void> => {
    touching = touching.map((finger) =>
      finger.id === id ? { id, ...point } : finger,
    );
    await send("touchMove", touching);
  };
  const up = async (id: number): Promise<void> => {
    const lifted = touching.filter((finger) => finger.id === id);
    touching = touching.filter((finger) => finger.id !== id);
    await send("touchEnd", lifted);
  };
  const tap = async (id: number, point: Point): Promise<void> => {
    await down(id, point);
    await up(id);
  };
  // El sistema se queda con el toque (entra una llamada, salta un gesto del
  // navegador): la página recibe pointercancel en vez de pointerup.
  const cancel = async (): Promise<void> => {
    touching = [];
    await send("touchCancel", []);
  };

  return { down, move, up, tap, cancel };
}

// El pad se localiza como lo haría un lector de pantalla: por rol y nombre.
const moveZoneOf = (page: Page) => page.getByRole("group", { name: /Moverse/ });
const jumpButtonOf = (page: Page) =>
  page.getByRole("button", { name: "Saltar", exact: true });
const attackButtonOf = (page: Page) =>
  page.getByRole("button", { name: "Atacar", exact: true });

// ---------------------------------------------------------------------------
// Bugs con afirmación
//
// En la sala patrullan bugs con una afirmación oculta. Al iluminar uno con el
// haz, su afirmación aparece en la zona de texto (que es DOM, no canvas) y,
// pasada una pausa de lectura, su veredicto. Para lo que pasa dentro del
// canvas, el puente de estado dice además:
//   data-hero-hp            puntos de vida del héroe
//   data-hero-invulnerable  true | false
//   data-scales             escamas recogidas en la sala
//   data-bugs-remaining     bugs que quedan por resolver
//   data-bug-active         id del último bug iluminado (none si ninguno)
//   data-bug-state          patrol | reveal | windup | chase | dissolved | defeated
//   data-bug-state-since    instante del RELOJ DEL JUEGO en que entró a ese estado
//   data-room-resets        veces que la sala volvió a empezar
// ---------------------------------------------------------------------------

const textZoneOf = (page: Page) => page.getByTestId("koatl-text-zone");
const scoreboardOf = (page: Page) => page.getByTestId("koatl-scoreboard");

// Cada bug lleva siempre la misma afirmación (asignación fija, en los datos de
// la sala): el primero que se encuentra lleva una verdad y el segundo, un mito.
// Lo fija tests/unit/koatl/roomData.spec.ts; aquí solo se usa.
const [TRUE_BUG, MYTH_BUG] = TEST_ROOM.bugs;
const TOTAL_BUGS = TEST_ROOM.bugs.length;

function claimOf(bug: BugSpawn): Claim {
  const claim = findClaim(bug.claimId);
  if (!claim) throw new Error(`${bug.id} lleva una afirmación que no existe`);
  return claim;
}

/** Texto del marcador, hecho con la misma plantilla que usa la página. */
const scoreboardText = (hp: number, scales: number) =>
  tParams("play.scoreboard", { hp, max: HERO_TUNING.maxHp, scales });

// Mientras dura la pausa de lectura, una línea de la zona de texto dice cómo
// no esperar: iluminar al bug otra vez. Como la pista inicial, nombra el
// control de atacar: la tecla o el botón del pad, según el dispositivo.
const PAUSE_HINT = {
  keyboard: tParams("play.hint.pause.keyboard", { key: keyCapFor("attack") }),
  touch: tParams("play.hint.pause.touch", { button: t("pad.attack") }),
};

/**
 * Lo que dura la pausa de lectura de una afirmación. No es un número fijo:
 * depende de cuántas palabras tiene el texto que se lee. El test hace la misma
 * cuenta que el juego, con la misma función y los mismos datos de ajuste.
 */
const readingPauseOf = (claim: Claim) =>
  revealPauseMs(countWords(t(claim.textKey)), BUG_TUNING);

// La pausa de lectura dura varios segundos DE JUEGO. Quien espera a lo que
// viene después necesita más margen que los 5 s por defecto de expect.
const AFTER_READING = { timeout: 20_000 };

// Para medir con calma algo que solo dura unos segundos de juego, se detiene el
// juego. Perder el foco de la ventana lo pausa (y con él su reloj: lo que
// estuviera a medias sigue a medias al volver). Playwright no puede quitarle el
// foco a su ventana, así que se reproduce lo que vería la página: el evento.
async function freezeGame(page: Page): Promise<void> {
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(stageOf(page)).toHaveAttribute("data-game", "paused");
}

async function unfreezeGame(page: Page): Promise<void> {
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(stageOf(page)).toHaveAttribute("data-game", "running");
}

/** Abre el cartucho y espera a que la sala tenga todos sus bugs patrullando. */
async function openRoom(page: Page): Promise<void> {
  await openCartridge(page);
  await expect(stageOf(page)).toHaveAttribute(
    "data-bugs-remaining",
    String(TOTAL_BUGS),
  );
}

/** Camina a la derecha hasta pasar de `x` y se detiene. */
async function walkRightTo(page: Page, x: number): Promise<void> {
  await page.keyboard.down("ArrowRight");
  await expect
    .poll(() => stageNumber(page, "data-hero-x"), { intervals: [20] })
    .toBeGreaterThanOrEqual(x);
  await page.keyboard.up("ArrowRight");
  await expect(stageOf(page)).toHaveAttribute("data-hero-state", "idle");
}

/**
 * Ataca hasta que el haz alcance al bug. El bug patrulla, así que no se sabe
 * en qué cuadro pasará por delante: en vez de calcularlo, el test hace lo que
 * haría una persona, que es seguir atacando hasta acertar. expect.poll repite
 * la función (ataque incluido) hasta que el puente dice que ese bug se iluminó.
 */
async function lightUp(
  page: Page,
  bug: BugSpawn,
  attackOnce: () => Promise<void> = () => page.keyboard.press("KeyJ"),
): Promise<void> {
  await expect
    .poll(
      async () => {
        await attackOnce();
        return stageOf(page).getAttribute("data-bug-active");
      },
      { intervals: [100], timeout: 20_000 },
    )
    .toBe(bug.id);
}

/**
 * Graba lo que el puente dice de la partida cada vez que cambia algo. Como
 * recordHero, corre DENTRO de la página: ningún estado se le escapa por durar
 * poco ("hurt" vive 250 ms).
 */
async function recordPlay(page: Page): Promise<() => Promise<PlaySample[]>> {
  await stageOf(page).evaluate((stage) => {
    const read = (): PlaySample => ({
      heroState: stage.dataset.heroState ?? "",
      heroSince: Number(stage.dataset.heroStateSince),
      heroX: Number(stage.dataset.heroX),
      hp: Number(stage.dataset.heroHp),
      invulnerable: stage.dataset.heroInvulnerable ?? "",
      bugsRemaining: Number(stage.dataset.bugsRemaining),
      bugState: stage.dataset.bugState ?? "",
      bugSince: Number(stage.dataset.bugStateSince),
    });
    const samples = [read()];
    window.koatlPlaySamples = samples;
    new MutationObserver(() => samples.push(read())).observe(stage, {
      attributes: true,
    });
  });
  return () => page.evaluate(() => window.koatlPlaySamples ?? []);
}

/** De todas las muestras, solo las entradas del bug iluminado a un estado nuevo. */
const bugChanges = (samples: PlaySample[]) =>
  samples.filter(
    (sample, index) =>
      index === 0 || sample.bugSince !== samples[index - 1].bugSince,
  );

/** De todas las muestras, solo las entradas del héroe a un estado nuevo. */
const heroChanges = (samples: PlaySample[]) =>
  samples.filter(
    (sample, index) =>
      index === 0 || sample.heroSince !== samples[index - 1].heroSince,
  );

/** Graba cada texto distinto que va mostrando la zona de texto. */
async function recordZone(page: Page): Promise<() => Promise<string[]>> {
  await textZoneOf(page).evaluate((zone) => {
    const texts = [zone.textContent ?? ""];
    window.koatlZoneTexts = texts;
    new MutationObserver(() => texts.push(zone.textContent ?? "")).observe(zone, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
  return () => page.evaluate(() => window.koatlZoneTexts ?? []);
}

/**
 * Alarga los textos de la zona hasta su peor caso. Las afirmaciones tienen un
 * límite de longitud como dato (CLAIM_LIMITS) y una traducción puede salir un
 * 30 % más larga: el peor caso es el límite más ese 30 %, no el texto de hoy.
 * Como en "cadenas largas", se alarga con palabras de relleno, para que el
 * texto pueda partirse entre palabras sin cortar ninguna.
 *
 * Cada texto que se alarga se apunta con su valor original, para poder
 * dejarlo como estaba (restoreZoneTexts) y seguir jugando.
 */
async function stretchZoneToWorstCase(page: Page): Promise<void> {
  const GROWTH = 1.3;
  await page.evaluate(
    ({ claimLength, explanationLength, growth }) => {
      const FILLER = ["uno", "dos", "tres", "cuatro", "cinco", "seis"];
      const originals = window.koatlZoneOriginals ?? [];
      window.koatlZoneOriginals = originals;
      const stretchTo = (text: string, target: number) => {
        let longer = text;
        for (let i = 0; longer.length < target; i++) {
          longer += ` ${FILLER[i % FILLER.length]}`;
        }
        return longer;
      };
      const stretch = (selector: string, target: (length: number) => number) => {
        document.querySelectorAll(selector).forEach((element) => {
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          const textNodes: Text[] = [];
          while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
          textNodes
            .filter((node) => /\p{L}{2,}/u.test(node.data))
            .forEach((node) => {
              originals.push({ node, data: node.data });
              const text = node.data.trim();
              node.data = stretchTo(text, target(text.length));
            });
        });
      };
      stretch(".k-text__claim", () => claimLength);
      stretch(".k-text__explanation", () => explanationLength);
      // El resto de textos de la franja no tiene límite propio: un 30 % más.
      // Entre ellos, las pistas (la inicial y la de la pausa de lectura).
      stretch(
        ".k-text__score, .k-text__hint, .k-text__label, .k-text__more, .k-play__back",
        (length) => Math.ceil(length * growth),
      );
    },
    {
      claimLength: Math.ceil(CLAIM_LIMITS.textMaxLength * GROWTH),
      explanationLength: Math.ceil(CLAIM_LIMITS.explanationMaxLength * GROWTH),
      growth: GROWTH,
    },
  );
}

/** Deja como estaban los textos que alargó stretchZoneToWorstCase. */
async function restoreZoneTexts(page: Page): Promise<void> {
  await page.evaluate(() => {
    (window.koatlZoneOriginals ?? []).forEach(({ node, data }) => {
      node.data = data;
    });
    window.koatlZoneOriginals = [];
  });
}

/**
 * Revisa que la zona de texto se lea entera y no estorbe. Cada comprobación que
 * falla deja una frase: el informe dice QUÉ se salió, no solo que algo falló.
 */
async function zoneProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const TOLERANCE = 0.5;
    const found: string[] = [];
    const overlap = (a: DOMRect, b: DOMRect) =>
      a.left < b.right - TOLERANCE &&
      b.left < a.right - TOLERANCE &&
      a.top < b.bottom - TOLERANCE &&
      b.top < a.bottom - TOLERANCE;

    const zone = document.querySelector<HTMLElement>(
      '[data-testid="koatl-text-zone"]',
    )!;
    const zoneBox = zone.getBoundingClientRect();
    if (zoneBox.width === 0 || zoneBox.height === 0) {
      found.push("la zona de texto no se ve");
    }
    // overflow: hidden recorta lo que no cabe. Si el contenido mide más que la
    // caja, hay texto que nadie puede leer.
    if (zone.scrollHeight > zone.clientHeight + 1) {
      found.push(
        `el texto no cabe a lo alto: mide ${zone.scrollHeight} px y la zona ${zone.clientHeight}`,
      );
    }
    if (zone.scrollWidth > zone.clientWidth + 1) {
      found.push("el texto no cabe a lo ancho");
    }
    if (
      zoneBox.top < -TOLERANCE ||
      zoneBox.left < -TOLERANCE ||
      zoneBox.bottom > window.innerHeight + TOLERANCE ||
      zoneBox.right > window.innerWidth + TOLERANCE
    ) {
      found.push("la zona de texto se sale de la ventana");
    }
    // El texto nunca va encima del juego: no puede tapar al héroe.
    if (overlap(zoneBox, document.querySelector("canvas")!.getBoundingClientRect())) {
      found.push("la zona de texto tapa el canvas");
    }

    // Cada texto que se ve: entero dentro de la zona, y sin encimarse con el
    // enlace de volver (en ventanas bajas comparten la franja de arriba) ni
    // con otro texto.
    const texts = Array.from(zone.querySelectorAll<HTMLElement>("p, a")).filter(
      (element) => element.getClientRects().length > 0,
    );
    const back = document
      .querySelector<HTMLElement>(".k-play__back")!
      .getBoundingClientRect();
    texts.forEach((text, index) => {
      const box = text.getBoundingClientRect();
      const name = `"${text.textContent}"`;
      if (
        box.top < zoneBox.top - TOLERANCE ||
        box.left < zoneBox.left - TOLERANCE ||
        box.bottom > zoneBox.bottom + TOLERANCE ||
        box.right > zoneBox.right + TOLERANCE
      ) {
        found.push(`${name} se sale de la zona de texto`);
      }
      if (overlap(box, back)) {
        found.push(`${name} se encima con el enlace de volver`);
      }
      texts
        .slice(index + 1)
        .filter((other) => overlap(box, other.getBoundingClientRect()))
        .forEach((other) => {
          found.push(`${name} se encima con "${other.textContent}"`);
        });
    });

    const root = document.documentElement;
    if (
      root.scrollWidth > root.clientWidth ||
      root.scrollHeight > root.clientHeight
    ) {
      found.push("la página tiene scroll");
    }
    return found;
  });
}

test.describe("Koatl — hub", () => {
  test("muestra cabecera, introducción y una tarjeta por cartucho", async ({
    page,
  }) => {
    await page.goto("/koatl");

    await expect(
      page.getByRole("img", { name: "Koatl", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Elige tu cartucho" }),
    ).toBeVisible();

    await expect(shelfOf(page).getByRole("listitem")).toHaveCount(2);

    // Cartucho disponible: es un enlace a su juego.
    const fundamentos = shelfOf(page).getByRole("link", { name: /Fundamentos/ });
    await expect(fundamentos).toHaveAttribute("href", "/koatl/fundamentos");
    await expect(fundamentos).toHaveAttribute("data-state", "available");
    await expect(fundamentos).toContainText("Bases del testing");
    await expect(fundamentos).toContainText("Disponible");

    // Cartucho bloqueado: se ve, pero no es un enlace.
    const fortaleza = cardOf(page, "Fortaleza");
    await expect(fortaleza).toContainText("Bloqueado");
    await expect(fortaleza.getByRole("link")).toHaveCount(0);

    // Sin nada empezado, el botón principal invita a empezar el disponible.
    await expect(
      page.getByRole("link", { name: "Empezar", exact: true }),
    ).toHaveAttribute("href", "/koatl/fundamentos");

    // Anillo: cartuchos completados sobre el total, con el signo de porcentaje
    // en una segunda línea. Mide 56 px para que quepan las dos a 11 px.
    const ring = page.getByRole("img", { name: /Progreso total: 0 %/ });
    await expect(ring).toBeVisible();
    await expect(ring).toHaveText("0%");
    expect(await ring.boundingBox()).toMatchObject({ width: 56, height: 56 });
    // Vitrina: tres logros vacíos.
    await expect(
      page.getByRole("list", { name: "Logros" }).getByRole("listitem"),
    ).toHaveCount(3);

    // El contador sale de los datos reales, no del mockup de diseño.
    const main = page.getByRole("main");
    await expect(main).toContainText("2 cartuchos");
    await expect(main).not.toContainText(/nivel 7|null pointer|\bXP\b/i);
    // Un contador en cero no informa de nada: no se pinta. toContainText lee
    // también el texto oculto por CSS, así que esto comprueba que ni siquiera
    // está en el DOM (en móvil esos contadores existen, pero ocultos).
    await expect(main).not.toContainText(/\b0 (completados|en progreso)/);
  });

  test("un cartucho bloqueado o inexistente vuelve al estante", async ({
    page,
  }) => {
    for (const path of ["/koatl/fortaleza", "/koatl/no-existe"]) {
      await page.goto(path);
      await expect(page, `${path} debe redirigir`).toHaveURL(/\/koatl$/);
    }
  });
});

test.describe("Koatl — estados del estante", () => {
  // El estado visible se deriva del progreso guardado. Cada caso siembra un
  // progreso distinto y comprueba todo lo que cambia con él: chip, render del
  // cartucho, botón principal, anillo y contador.
  const CASES = [
    {
      title: "en progreso",
      saved: IN_PROGRESS,
      state: "progress",
      chip: "En progreso",
      shell: /cart-available-/,
      ring: /Progreso total: 0 %/,
      counter: "1 en progreso",
      zeroCounter: "0 completados",
      cta: "Continuar misión",
    },
    {
      title: "completado",
      saved: COMPLETED,
      state: "done",
      chip: "Completado",
      shell: /cart-complete-/,
      ring: /Progreso total: 50 %/,
      counter: "1 completado",
      zeroCounter: "0 en progreso",
      // Completado y sin más cartuchos abiertos: no hay nada que continuar.
      cta: null,
    },
  ] as const;

  for (const scenario of CASES) {
    test(`cartucho ${scenario.title}`, async ({ page }) => {
      await seedProgress(page, { cartridges: { fundamentos: scenario.saved } });
      await page.goto("/koatl");

      const fundamentos = shelfOf(page).getByRole("link", {
        name: /Fundamentos/,
      });
      await expect(fundamentos).toHaveAttribute("data-state", scenario.state);
      await expect(fundamentos).toContainText(scenario.chip);
      // El render del cartucho es decorativo (alt vacío), así que no tiene rol
      // accesible: se localiza por etiqueta. Es la primera imagen de la tarjeta.
      await expect(fundamentos.locator("img").first()).toHaveAttribute(
        "src",
        scenario.shell,
      );

      await expect(page.getByRole("img", { name: scenario.ring })).toBeVisible();
      await expect(page.getByRole("main")).toContainText(scenario.counter);
      // El otro contador vale cero: no aparece.
      await expect(page.getByRole("main")).not.toContainText(
        scenario.zeroCounter,
      );

      const cta = page.getByRole("link", {
        name: /^(Continuar misión|Empezar)$/,
      });
      await expect(cta).toHaveText(scenario.cta ? [scenario.cta] : []);
    });
  }

  // Que un cartucho bloqueado siga bloqueado aunque tenga progreso guardado es
  // la precedencia de resolveShelfState, una función pura: sus ocho
  // combinaciones están en tests/unit/koatl/shelf.spec.ts. Aquí se queda lo que
  // se VE con cada estado.

  test("en un cartucho bloqueado los rombos de nivel también van desaturados", async ({
    page,
  }) => {
    await page.goto("/koatl");
    // Los rombos son un solo elemento con rol img: "Nivel 1 de 5".
    const pipsOf = (name: string) =>
      cardOf(page, name).getByRole("img", { name: /^Nivel \d de \d$/ });
    const filterOf = (element: Locator) =>
      element.evaluate((node) => getComputedStyle(node).filter);

    // Control: en un cartucho disponible los rombos conservan su oro.
    await expect(pipsOf("Fundamentos")).toBeVisible();
    expect(await filterOf(pipsOf("Fundamentos"))).toBe("none");

    // Bloqueado: exactamente el mismo filtro que el arte de la etiqueta. El
    // arte es decorativo (sin rol accesible): se localiza por su clase.
    const lockedArt = cardOf(page, "Fortaleza").locator(".k-cart__art");
    const lockedFilter = await filterOf(pipsOf("Fortaleza"));
    expect(lockedFilter).toContain("grayscale(1)");
    expect(lockedFilter).toBe(await filterOf(lockedArt));
  });

  // Lo que hay en localStorage no es de fiar: puede estar corrupto, venir de
  // otra versión o haberlo tocado alguien a mano. El hub debe ignorarlo.
  //
  // Aquí va UN caso, el más bruto, y comprueba lo que solo se ve con la página
  // entera: que el estante se pinta igual y que no salta ningún error. Qué
  // valores se rechazan y por qué es lógica pura de save/progress.ts: esos
  // casos, uno por fila, están en tests/unit/koatl/progress.spec.ts.
  test("un progreso guardado corrupto se ignora y el hub sigue en pie", async ({
    page,
  }) => {
    const errors = trackPageErrors(page);
    await seedStorage(page, "{esto no es json");
    await page.goto("/koatl");

    await expect(
      shelfOf(page).getByRole("link", { name: /Fundamentos/ }),
    ).toHaveAttribute("data-state", "available");
    expect(errors).toEqual([]);
  });
});

test.describe("Koatl — accesibilidad del hub", () => {
  test("el foco se ve y el cartucho bloqueado no lo recibe", async ({
    page,
  }) => {
    await page.goto("/koatl");
    const fundamentos = shelfOf(page).getByRole("link", { name: /Fundamentos/ });
    const fortaleza = cardOf(page, "Fortaleza");

    // Recorre la página con Tab, como alguien que no usa ratón.
    const MAX_TABS = 8;
    let reachedCard = false;
    for (let step = 0; step < MAX_TABS && !reachedCard; step++) {
      await page.keyboard.press("Tab");
      const focusIsInsideLocked = await fortaleza.evaluate((item) =>
        item.contains(document.activeElement),
      );
      expect(focusIsInsideLocked, "el bloqueado no debe recibir foco").toBe(false);
      reachedCard = await fundamentos.evaluate(
        (link) => link === document.activeElement,
      );
    }
    expect(reachedCard, "Tab debe llegar al cartucho disponible").toBe(true);

    // Foco visible: al llegar con teclado, el enlace dibuja un contorno.
    const outline = await fundamentos.evaluate((link) => {
      const style = getComputedStyle(link);
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
    });
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThan(0);
  });

  test("imágenes con tamaño explícito y alt correcto", async ({ page }) => {
    await page.goto("/koatl");
    // evaluateAll no espera: toma lo que haya en ese instante. La ruta es lazy,
    // así que primero se espera, con una aserción, a que el hub esté pintado.
    await expect(
      page.getByRole("img", { name: "Koatl", exact: true }),
    ).toBeVisible();

    const images = await page.locator("img").evaluateAll((nodes) =>
      nodes.map((node) => ({
        alt: node.getAttribute("alt"),
        hasSize: node.hasAttribute("width") && node.hasAttribute("height"),
      })),
    );

    // width y height explícitos reservan el hueco y evitan saltos de layout.
    expect(images.every((image) => image.hasSize)).toBe(true);
    // Solo el logotipo aporta información; el resto es decorativo (alt="").
    expect(images.map((image) => image.alt).sort()).toEqual(
      ["", "", "", "", "", "", "Koatl"].sort(),
    );
  });

  test("las tarjetas ocupan su sitio antes de que lleguen las imágenes", async ({
    page,
  }) => {
    // Red lenta simulada: page.route retiene las imágenes "en camino" hasta que
    // el test las suelta. Así se puede medir la página tal como se ve en el
    // primer pintado de una carga real, cuando el texto ya está y el arte no.
    let releaseImages = () => {};
    const imagesHeld = new Promise<void>((resolve) => {
      releaseImages = resolve;
    });
    await page.route(/\.webp$/, async (route) => {
      await imagesHeld;
      await route.continue();
    });

    // El evento "load" esperaría a las imágenes retenidas: basta con el HTML.
    await page.goto("/koatl", { waitUntil: "domcontentloaded" });
    const cards = shelfOf(page).getByRole("listitem");
    await expect(cards).not.toHaveCount(0);
    const cardSizes = () =>
      cards.evaluateAll((items) =>
        items.map((item) => {
          const box = item.getBoundingClientRect();
          return { width: Math.round(box.width), height: Math.round(box.height) };
        }),
      );

    const sizesWithoutImages = await cardSizes();

    releaseImages();
    // naturalWidth pasa de 0 al ancho real cuando la imagen termina de cargar.
    for (const image of await cards.locator("img").all()) {
      await image.scrollIntoViewIfNeeded(); // las lazy solo se piden al acercarse
      await expect
        .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }

    // Si la tarjeta creciera al llegar su imagen, empujaría todo lo que tiene
    // debajo: eso es un salto de layout (CLS).
    expect(await cardSizes()).toEqual(sizesWithoutImages);
  });

  test("respeta prefers-reduced-motion", async ({ page }) => {
    const fundamentos = shelfOf(page).getByRole("link", { name: /Fundamentos/ });
    // Duración de la transición en segundos ("0.15s" → 0.15).
    const transitionSeconds = () =>
      fundamentos.evaluate((link) =>
        parseFloat(getComputedStyle(link).transitionDuration),
      );
    const IMPERCEPTIBLE = 0.001; // un milisegundo

    // Control: sin la preferencia, la tarjeta anima su hover (150 ms).
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/koatl");
    expect(await transitionSeconds()).toBeGreaterThan(0.1);

    // Y al pasar el cursor, la tarjeta sube 3 px.
    // DOMMatrix convierte el transform calculado en números; m42 es translateY.
    const liftOnHover = () =>
      fundamentos.evaluate(
        (link) => new DOMMatrix(getComputedStyle(link).transform).m42,
      );
    await fundamentos.hover();
    await expect.poll(liftOnHover).toBe(-3);

    // Con la preferencia activada, la transición desaparece. No se compara con
    // "0s": la regla global del sitio la deja en 0.001 ms, que es lo mismo a
    // efectos prácticos.
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await transitionSeconds()).toBeLessThan(IMPERCEPTIBLE);
    // Y el cursor sigue encima, pero la tarjeta ya no se mueve (regla de hub.css).
    await expect.poll(liftOnHover).toBe(0);
  });

  test("ningún texto visible del hub baja de 11 px", async ({ page }) => {
    const MIN_FONT_SIZE = 11; // px

    await page.goto("/koatl");
    // evaluate no espera y la ruta es lazy: primero, una aserción que sí espera.
    await expect(
      page.getByRole("img", { name: "Koatl", exact: true }),
    ).toBeVisible();

    // Un TreeWalker recorre los nodos de TEXTO, no los elementos: así no se
    // escapa ningún texto por estar en una etiqueta o una clase que nadie
    // pensó en revisar. El tamaño se lee del elemento que lo contiene.
    // La raíz del hub no tiene rol accesible: se localiza por su clase.
    const texts = await page.locator(".k-hub").evaluate((hub) => {
      const walker = document.createTreeWalker(hub, NodeFilter.SHOW_TEXT);
      const found: { text: string; size: number }[] = [];
      while (walker.nextNode()) {
        const text = walker.currentNode.textContent?.trim() ?? "";
        const parent = walker.currentNode.parentElement;
        // checkVisibility() descarta lo que no se pinta (display: none, propio
        // o heredado): por ejemplo, los contadores que el móvil oculta.
        if (!text || !parent?.checkVisibility()) continue;
        found.push({ text, size: parseFloat(getComputedStyle(parent).fontSize) });
      }
      return found;
    });

    // Sin esto, un selector roto dejaría la lista vacía y el test en verde.
    expect(texts.length, "el recorrido debe encontrar textos").toBeGreaterThan(0);
    // Se comparan frases, no números: el informe dice QUÉ texto es pequeño.
    const tooSmall = texts
      .filter(({ size }) => size < MIN_FONT_SIZE)
      .map(({ text, size }) => `"${text}" mide ${size} px`);
    expect(tooSmall).toEqual([]);
  });

  test("pila móvil: se llega a todos los cartuchos solo con scroll vertical", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "En escritorio el estante es una rejilla: hay cartuchos lado a lado");
    await page.goto("/koatl");

    const shelf = shelfOf(page);
    const cards = shelf.getByRole("listitem");
    // evaluate y all() no esperan: antes, una aserción que sí lo hace.
    await expect(cards.first()).toBeVisible();

    // Nada queda a los lados: ni la página ni el estante se desplazan en horizontal.
    const sideways = await shelf.evaluate((list) => ({
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      shelf: list.scrollWidth - list.clientWidth,
    }));
    expect(sideways).toEqual({ page: 0, shelf: 0 });

    // Una tarjeta por fila: cada una empieza donde acaba la anterior, o más abajo.
    const rows = await cards.evaluateAll((items) =>
      items.map((item) => {
        const box = item.getBoundingClientRect();
        return { top: box.top, bottom: box.bottom };
      }),
    );
    rows.slice(1).forEach((row, index) => {
      expect(row.top, `la tarjeta ${index + 2} va debajo de la ${index + 1}`)
        .toBeGreaterThanOrEqual(rows[index].bottom);
    });

    // Se llega a cada cartucho moviendo solo el eje vertical. A propósito no se
    // usa scrollIntoViewIfNeeded(): también desplaza en horizontal, así que
    // pasaría igual con un carrusel, que es justo lo que este test debe impedir.
    for (const card of await cards.all()) {
      await card.evaluate((item) => {
        const box = item.getBoundingClientRect();
        const centered = box.top + window.scrollY - (window.innerHeight - box.height) / 2;
        window.scrollTo(0, centered);
      });
      // ratio: 1 = la tarjeta entera cabe en pantalla, no solo una esquina.
      await expect(card).toBeInViewport({ ratio: 1 });
    }
  });
});

test.describe("Koatl — cadenas largas", () => {
  // Pseudo-localización: antes de traducir, se alargan los textos un 30 % y se
  // comprueba que nada desborda. Aquí se alarga cada nodo de texto añadiendo
  // palabras de relleno (el mismo truco del pseudo-locale en-XA de Android), así
  // el texto puede partirse entre palabras pero ninguna palabra se corta.
  //
  // Los dos proyectos de Playwright cubren los anchos de referencia: 1440 px
  // (chromium-desktop) y 393 px (mobile-chrome, Pixel 5).
  const SCENARIOS: { title: string; saved: SavedProgress | null }[] = [
    { title: "disponible", saved: null },
    { title: "en progreso", saved: { cartridges: { fundamentos: IN_PROGRESS } } },
    { title: "completado", saved: { cartridges: { fundamentos: COMPLETED } } },
  ];

  for (const scenario of SCENARIOS) {
    test(`el hub aguanta textos un 30 % más largos (${scenario.title})`, async ({
      page,
    }, testInfo) => {
      if (scenario.saved) await seedProgress(page, scenario.saved);
      await page.goto("/koatl", { waitUntil: "networkidle" });
      // Sin las fuentes reales las medidas no valen: Michroma es muy ancha.
      await page.evaluate(async () => {
        await document.fonts.ready;
      });

      await testInfo.attach(`hub-${scenario.title}-real`, {
        body: await page.screenshot({ fullPage: true }),
        contentType: "image/png",
      });

      await page.evaluate(() => {
        const FILLER = ["uno", "dos", "tres", "cuatro", "cinco", "seis"];
        const elongate = (text: string) => {
          const target = Math.ceil(text.length * 1.3);
          let longer = text;
          for (let i = 0; longer.length < target; i++) {
            longer += ` ${FILLER[i % FILLER.length]}`;
          }
          return longer;
        };
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const textNodes: Text[] = [];
        while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
        textNodes
          .filter((node) => /\p{L}{2,}/u.test(node.data))
          .forEach((node) => {
            node.data = elongate(node.data.trim());
          });
        // El número del anillo no tiene letras que alargar: su peor caso es el
        // valor más ancho que puede mostrar. Solo se cambia el número: el signo
        // de porcentaje va en su propia línea y tiene que seguir ahí.
        document.querySelector(".k-ring__number")!.textContent = "100";
      });

      await testInfo.attach(`hub-${scenario.title}-largo`, {
        body: await page.screenshot({ fullPage: true }),
        contentType: "image/png",
      });

      // Cada comprobación que falla deja una frase: el informe dice QUÉ desbordó.
      const problems = await page.evaluate(() => {
        const TOLERANCE = 0.5;
        const MAX_STRIP_SHARE = 0.5; // la franja de texto deja ver al menos medio arte
        const found: string[] = [];

        const root = document.documentElement;
        if (root.scrollWidth > root.clientWidth) {
          found.push("la página tiene scroll horizontal");
        }

        document.querySelectorAll<HTMLElement>(".k-cart").forEach((card) => {
          const name = card.querySelector(".k-cart__name")?.textContent ?? "?";
          const windowBox = card
            .querySelector<HTMLElement>(".k-cart__window")!
            .getBoundingClientRect();
          const strip = card.querySelector<HTMLElement>(".k-cart__strip")!;
          const stripBox = strip.getBoundingClientRect();
          const padding = getComputedStyle(strip);
          const contentTop = stripBox.top + parseFloat(padding.paddingTop);
          const contentRight = stripBox.right - parseFloat(padding.paddingRight);

          const firstBox = strip.firstElementChild!.getBoundingClientRect();
          if (firstBox.top < contentTop - TOLERANCE) {
            found.push(`${name}: el texto se sale por arriba de la franja`);
          }
          if (stripBox.height > windowBox.height * MAX_STRIP_SHARE + TOLERANCE) {
            found.push(`${name}: la franja tapa más de la mitad del arte`);
          }
          strip.querySelectorAll<HTMLElement>("h3, p, .k-chip").forEach((text) => {
            if (text.getBoundingClientRect().right > contentRight + TOLERANCE) {
              found.push(`${name}: "${text.textContent}" se sale por la derecha`);
            }
          });
        });

        // Botones y títulos: el texto no puede quedar más ancho que su caja.
        document
          .querySelectorAll<HTMLElement>(".k-btn, .k-title, .k-label, .k-badge__name")
          .forEach((box) => {
            if (box.scrollWidth > box.clientWidth + 1) {
              found.push(`"${box.textContent}" no cabe en su caja`);
            }
          });

        // Anillo: el número queda dentro del círculo que dejan libre los
        // segmentos. El radio interior se saca del propio SVG (un punto del
        // trazo menos medio grosor), pasado de unidades del viewBox a píxeles.
        const svg = document.querySelector<SVGSVGElement>(".k-ring svg")!;
        const segment = svg.querySelector("path")!;
        const svgBox = svg.getBoundingClientRect();
        const viewBox = svg.viewBox.baseVal;
        const onStroke = segment.getPointAtLength(0);
        const strokeRadius = Math.hypot(
          onStroke.x - viewBox.width / 2,
          onStroke.y - viewBox.height / 2,
        );
        const halfStroke = parseFloat(getComputedStyle(segment).strokeWidth) / 2;
        const innerRadius = (strokeRadius - halfStroke) * (svgBox.width / viewBox.width);
        const center = {
          x: svgBox.left + svgBox.width / 2,
          y: svgBox.top + svgBox.height / 2,
        };
        const numberRange = document.createRange();
        numberRange.selectNodeContents(document.querySelector(".k-ring__value")!);
        const numberBox = numberRange.getBoundingClientRect();
        // Un rectángulo cabe en un círculo si caben sus cuatro esquinas.
        const farthestCorner = Math.max(
          ...[numberBox.left, numberBox.right].flatMap((x) =>
            [numberBox.top, numberBox.bottom].map((y) =>
              Math.hypot(x - center.x, y - center.y),
            ),
          ),
        );
        if (farthestCorner > innerRadius + TOLERANCE) {
          found.push(`el número del anillo ("${numberRange.toString()}") toca los segmentos`);
        }
        // Lo medido tiene que ser el bloque entero: número y signo, dos líneas.
        if (numberRange.toString() !== "100%") {
          found.push(`el anillo debería decir "100%" y dice "${numberRange.toString()}"`);
        }

        return found;
      });

      expect(problems).toEqual([]);
    });
  }
});

test.describe("Koatl — guardián de bundle", () => {
  test("ni Phaser ni las fuentes de Koatl se descargan en Home ni en docs", async ({
    page,
  }) => {
    const phaser = trackRequests(page, PHASER_CHUNK);
    const fonts = trackRequests(page, KOATL_FONT);

    for (const path of ["/", "/docs/setup/overview"]) {
      // networkidle: espera a que terminen también los chunks lazy de la ruta.
      await page.goto(path, { waitUntil: "networkidle" });

      expect(phaser, `Phaser se pidió en ${path}`).toEqual([]);
      expect(fonts, `las fuentes de Koatl se pidieron en ${path}`).toEqual([]);
      // Tampoco debe quedar precargado con <link rel="modulepreload">.
      await expect(
        page.locator('link[rel="modulepreload"][href*="phaser"]'),
        `Phaser se precargó en ${path}`,
      ).toHaveCount(0);
    }
  });

  test("Phaser tampoco se descarga en el hub", async ({ page }) => {
    const phaser = trackRequests(page, PHASER_CHUNK);

    await page.goto("/koatl", { waitUntil: "networkidle" });

    expect(phaser).toEqual([]);
  });

  // Controles positivos. Sin ellos, los tests anteriores pasarían también con un
  // patrón mal escrito, o contra `pnpm dev`, donde no existe assets/phaser-<hash>.js.
  test("Phaser sí se descarga al abrir un cartucho", async ({ page }) => {
    const phaser = trackRequests(page, PHASER_CHUNK);

    await page.goto("/koatl/fundamentos");
    await expect(page.locator("canvas")).toBeVisible();

    expect(phaser.length).toBeGreaterThan(0);
  });

  test("las fuentes de Koatl sí se piden en el hub, con un solo <link>", async ({
    page,
  }) => {
    const fonts = trackRequests(page, KOATL_FONT);
    const fontLinks = page.locator('link[rel="stylesheet"][href*="Michroma"]');

    await page.goto("/koatl", { waitUntil: "networkidle" });
    expect(fonts.length).toBeGreaterThan(0);
    await expect(fontLinks).toHaveCount(1);

    // Ir a un cartucho y volver no acumula hojas de estilo.
    await shelfOf(page).getByRole("link", { name: /Fundamentos/ }).click();
    await expect(page).toHaveURL(/\/koatl\/fundamentos$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/koatl$/);
    await expect(fontLinks).toHaveCount(1);
  });
});

test.describe("Koatl — cartucho", () => {
  test("ida y vuelta hub ↔ cartucho: un solo canvas y cero pageerror", async ({
    page,
  }) => {
    const errors = trackPageErrors(page);
    // Sin .first(): si hubiera dos canvas, toBeVisible() fallaría por
    // "strict mode violation". El localizador estricto ya es parte del chequeo.
    const canvas = page.locator("canvas");
    const fundamentos = shelfOf(page).getByRole("link", { name: /Fundamentos/ });

    // Ida: del estante al cartucho.
    await page.goto("/koatl");
    // La navegación entre el hub y el cartucho es del lado del cliente: la
    // página no se recarga, así que este registro de teclas vive todo el test.
    await logKeydowns(page);
    await fundamentos.click();
    await expect(page).toHaveURL(/\/koatl\/fundamentos$/);
    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveCount(1);
    // Resolución lógica del juego: 320×180 (Scale.FIT lo escala por CSS).
    await expect(canvas).toHaveAttribute("width", "320");
    await expect(canvas).toHaveAttribute("height", "180");

    // Con el juego montado, Espacio es "saltar": el juego cancela el scroll.
    await expect(stageOf(page)).toHaveAttribute("data-hero-state", "idle");
    await page.keyboard.press("Space");
    await expect
      .poll(() => keyLog(page))
      .toEqual([{ code: "Space", prevented: true }]);

    // Vuelta: al salir, el juego se destruye y su canvas desaparece.
    await page.goBack();
    await expect(page).toHaveURL(/\/koatl$/);
    await expect(canvas).toHaveCount(0);
    // Y el teclado vuelve a ser de la página: si el cartucho dejara su
    // listener colgado, Espacio seguiría cancelado aquí, en el estante.
    await page.keyboard.press("Space");
    await expect.poll(() => keyLog(page)).toEqual([
      { code: "Space", prevented: true },
      { code: "Space", prevented: false },
    ]);

    // Segunda ida: se monta un juego nuevo, no se acumula con el anterior.
    await fundamentos.click();
    await expect(page).toHaveURL(/\/koatl\/fundamentos$/);
    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveCount(1);

    expect(errors).toEqual([]);
  });
});

test.describe("Koatl — cartucho que falla al montarse", () => {
  test("si el montaje falla a medias, al salir no queda un juego corriendo", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      // Sabotaje: la primera escritura del puente de estado (data-game) lanza
      // una excepción. Para entonces Phaser ya creó el juego, así que el
      // montaje se queda a medias: es el peor momento para fallar.
      const setAttribute = Element.prototype.setAttribute;
      Element.prototype.setAttribute = function (name, value) {
        if (name === "data-game") throw new Error("Fallo provocado por el test");
        setAttribute.call(this, name, value);
      };

      // Un juego vivo pide un cuadro al navegador decenas de veces por
      // segundo. Contar esas peticiones dice si queda alguno corriendo.
      const requestFrame = window.requestAnimationFrame.bind(window);
      window.koatlFrames = 0;
      window.requestAnimationFrame = (callback) => {
        window.koatlFrames = (window.koatlFrames ?? 0) + 1;
        return requestFrame(callback);
      };
    });

    await page.goto("/koatl/fundamentos");
    await expect(page.getByRole("alert")).toHaveText(
      "No se pudo cargar el cartucho. Recarga la página.",
    );

    await page.getByRole("link", { name: "Volver al estante" }).click();
    await expect(page).toHaveURL(/\/koatl$/);

    // De vuelta en el estante nadie debería pedir cuadros: el contador se
    // queda quieto. expect.poll compara cada lectura con la anterior; con un
    // juego huérfano el contador no dejaría de subir y esto no se cumpliría.
    let previous = -1;
    await expect
      .poll(async () => {
        const frames = await page.evaluate(() => window.koatlFrames ?? 0);
        const quiet = frames === previous;
        previous = frames;
        return quiet;
      })
      .toBe(true);
  });
});

test.describe("Koatl — movimiento con teclado", () => {
  test("mantener una dirección mueve al héroe y soltarla lo detiene", async ({
    page,
  }) => {
    await openCartridge(page);
    const stage = stageOf(page);
    const startX = await stageNumber(page, "data-hero-x");
    expect(startX).toBe(TEST_ROOM.spawn.x);

    // keyboard.down mantiene la tecla hasta el keyboard.up: es "dejarla pulsada".
    await page.keyboard.down("ArrowRight");
    await expect(stage).toHaveAttribute("data-hero-state", "run");
    // expect.poll vuelve a leer hasta que se cumple: no hace falta saber cuánto
    // tarda el héroe, solo que acaba avanzando más que su propio ancho.
    await expect
      .poll(() => stageNumber(page, "data-hero-x"))
      .toBeGreaterThan(startX + HERO_TUNING.width);
    await page.keyboard.up("ArrowRight");
    await expect(stage).toHaveAttribute("data-hero-state", "idle");

    // WASD son alias de las flechas: A camina hacia la izquierda.
    const farX = await stageNumber(page, "data-hero-x");
    await page.keyboard.down("KeyA");
    await expect(stage).toHaveAttribute("data-hero-state", "run");
    await expect.poll(() => stageNumber(page, "data-hero-x")).toBeLessThan(farX);
    await page.keyboard.up("KeyA");
    await expect(stage).toHaveAttribute("data-hero-state", "idle");
  });

  test("saltar pasa por jump y fall, y vuelve a idle al caer", async ({
    page,
  }) => {
    await openCartridge(page);
    const samples = await recordHero(page);
    const floorY = await stageNumber(page, "data-hero-y");

    await page.keyboard.down("Space");
    await expect.poll(async () => statesOf(await samples())).toEqual(FULL_JUMP);
    await page.keyboard.up("Space");

    // En pantalla la Y crece hacia abajo: saltar es que la Y baje de valor.
    const heights = (await samples()).map((sample) => floorY - sample.y);
    expect(Math.max(...heights)).toBeGreaterThan(HERO_TUNING.height);
    expect(heights.at(-1)).toBe(0);
  });

  test("soltar pronto el salto lo acorta", async ({ page }) => {
    await openCartridge(page);
    const samples = await recordHero(page);
    const floorY = await stageNumber(page, "data-hero-y");
    const highestSoFar = async () =>
      Math.max(...(await samples()).map((sample) => floorY - sample.y));

    // keyboard.press pulsa y suelta en el acto: un toque.
    await page.keyboard.press("Space");
    await expect.poll(async () => statesOf(await samples())).toEqual(FULL_JUMP);
    const hop = await highestSoFar();

    // Mismo salto, pero con la tecla mantenida hasta volver al suelo.
    await page.keyboard.down("Space");
    await expect
      .poll(async () => statesOf(await samples()))
      .toEqual([...FULL_JUMP, ...FULL_JUMP.slice(1)]);
    await page.keyboard.up("Space");

    expect(hop).toBeGreaterThan(0);
    expect(await highestSoFar()).toBeGreaterThan(hop * 2);
  });

  test("atacar pasa por attack y respeta el enfriamiento", async ({ page }) => {
    await openCartridge(page);
    await expectCooldownRespected(page, () => page.keyboard.press("KeyJ"));
  });

  // Dos formas de "irse" del juego. Playwright no puede provocar ninguna de
  // verdad (su ventana nunca pierde el foco ni se oculta), así que cada caso
  // reproduce lo que vería la página: el evento y, si hace falta, el estado
  // del documento que el juego consulta al recibirlo.
  const setTabHidden = (hidden: boolean) => {
    Object.defineProperty(document, "hidden", {
      value: hidden,
      configurable: true,
    });
    Object.defineProperty(document, "visibilityState", {
      value: hidden ? "hidden" : "visible",
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  };
  const AWAY_CASES = [
    {
      title: "perder el foco de la ventana",
      leave: (page: Page) =>
        page.evaluate(() => window.dispatchEvent(new Event("blur"))),
      comeBack: (page: Page) =>
        page.evaluate(() => window.dispatchEvent(new Event("focus"))),
    },
    {
      title: "ocultar la pestaña",
      leave: (page: Page) => page.evaluate(setTabHidden, true),
      comeBack: (page: Page) => page.evaluate(setTabHidden, false),
    },
  ];

  for (const away of AWAY_CASES) {
    test(`${away.title} suelta las acciones y pausa el juego`, async ({
      page,
    }) => {
      await openCartridge(page);
      const stage = stageOf(page);
      await expect(stage).toHaveAttribute("data-game", "running");

      await page.keyboard.down("ArrowRight");
      await expect(stage).toHaveAttribute("data-hero-state", "run");

      await away.leave(page);
      await expect(stage).toHaveAttribute("data-game", "paused");
      await away.comeBack(page);
      await expect(stage).toHaveAttribute("data-game", "running");

      // Una tecla mantenida se repite sola: el sistema sigue enviando keydown,
      // marcados como repetición (event.repeat). No son pulsaciones nuevas y
      // el juego no las cuenta; si las contara, el héroe echaría a correr
      // nada más volver. Playwright marca como repetición un segundo down de
      // una tecla que no se ha soltado.
      await page.keyboard.down("ArrowRight");

      // La tecla sigue "pulsada" (nunca hubo keyup), pero la acción se soltó.
      await expect(stage).toHaveAttribute("data-hero-state", "idle");

      // "Está en idle" no basta: también lo estaría un instante antes de echar
      // a correr. Hace falta que pase tiempo DE JUEGO y ver que no se movió. Un
      // salto en el sitio sirve de reloj: dura lo que dura, sin esperas fijas.
      const samples = await recordHero(page);
      await page.keyboard.press("Space");
      await expect
        .poll(async () => statesOf(await samples()))
        .toEqual(FULL_JUMP);
      await page.keyboard.up("ArrowRight");

      const positions = new Set((await samples()).map((sample) => sample.x));
      expect(positions.size, "el héroe no debe moverse en horizontal").toBe(1);
    });
  }

  test("el escenario tiene el foco al empezar y lo recupera al pulsar el canvas", async ({
    page,
    isMobile,
  }) => {
    await openCartridge(page);
    // Se localiza como lo anuncia un lector de pantalla: una aplicación (un
    // área donde las teclas las maneja la página) con su nombre.
    const stage = page.getByRole("application", { name: "Área de juego" });
    const back = page.getByRole("link", { name: "Volver al estante" });

    // Nada más cargar ya se puede jugar con el teclado, sin hacer clic antes.
    await expect(stage).toBeFocused();

    // El foco se va a otro sitio...
    await back.focus();
    await expect(stage).not.toBeFocused();
    // ...y vuelve al pulsar el canvas: con un clic, o con un toque en el móvil.
    const canvas = page.locator("canvas");
    await (isMobile ? canvas.tap() : canvas.click());
    await expect(stage).toBeFocused();
  });

  test("el foco del escenario se ve al llegar con el teclado", async ({
    page,
  }) => {
    await openCartridge(page);
    const stage = page.getByRole("application", { name: "Área de juego" });

    // Ida y vuelta solo con el teclado: Mayús+Tab sube al enlace, Tab regresa.
    await page.keyboard.press("Shift+Tab");
    await expect(
      page.getByRole("link", { name: "Volver al estante" }),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(stage).toBeFocused();

    // El foco se dibuja como un contorno fino sobre el propio canvas.
    const outline = await page.locator("canvas").evaluate((canvas) => {
      const style = getComputedStyle(canvas);
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
    });
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThan(0);

    // Y solo ahí. El sitio dibuja su anillo de foco general con box-shadow; en
    // la caja del escenario, que va de lado a lado de la ventana, serían dos
    // rayas cruzando la pantalla. La caja no debe pintar ninguno.
    const ring = await stage.evaluate(
      (element) => getComputedStyle(element).boxShadow,
    );
    expect(ring).toBe("none");
  });

  test("con el foco en un enlace, las teclas son del enlace y no del juego", async ({
    page,
  }) => {
    await openCartridge(page);
    const back = page.getByRole("link", { name: "Volver al estante" });
    const samples = await recordHero(page);

    // Con el foco en un control interactivo, el juego no escucha: ni ataca...
    await back.focus();
    await page.keyboard.press("KeyJ");
    // ...ni camina, aunque la tecla siga pulsada cuando el foco ya volvió.
    await page.keyboard.down("ArrowRight");
    // Un clic en el canvas devuelve el foco al escenario: el teclado es otra
    // vez del juego, pero la flecha se pulsó cuando no lo era y no cuenta.
    await page.locator("canvas").click();
    await expect(
      page.getByRole("application", { name: "Área de juego" }),
    ).toBeFocused();

    // Otra vez el salto en el sitio como reloj del juego.
    await page.keyboard.press("Space");
    await expect.poll(async () => statesOf(await samples())).toEqual(FULL_JUMP);
    await page.keyboard.up("ArrowRight");
    const positions = new Set((await samples()).map((sample) => sample.x));
    expect(positions.size, "el héroe no debe moverse en horizontal").toBe(1);

    // Y Enter sigue haciendo lo suyo: activar el enlace.
    await back.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/koatl$/);
  });

  test("soltar una tecla suelta la acción aunque el foco haya cambiado de sitio", async ({
    page,
  }) => {
    await openCartridge(page);
    const stage = stageOf(page);

    await page.keyboard.down("ArrowRight");
    await expect(stage).toHaveAttribute("data-hero-state", "run");

    // Con la tecla todavía abajo, el foco se va a un enlace (un Tab, un clic).
    await page.getByRole("link", { name: "Volver al estante" }).focus();
    await page.keyboard.up("ArrowRight");

    // Pulsar con el foco en un enlace se ignora; SOLTAR, nunca. Si el juego
    // ignorara también este keyup, el héroe se quedaría corriendo para siempre.
    await expect(stage).toHaveAttribute("data-hero-state", "idle");
  });

  test("las teclas del juego no desplazan la página; las demás siguen libres", async ({
    page,
  }) => {
    await openCartridge(page);
    await logKeydowns(page);

    await page.keyboard.down("Space");
    // Un segundo down sin soltar es la autorrepetición de una tecla mantenida
    // (event.repeat): también hay que cancelarla, o la página haría scroll.
    await page.keyboard.down("Space");
    await page.keyboard.up("Space");
    await page.keyboard.press("ArrowUp");
    // Sin acción asignada: el juego no la toca.
    await page.keyboard.press("KeyQ");
    // Con Ctrl es un atajo del navegador (aquí, seleccionar todo), no "izquierda".
    await page.keyboard.press("Control+KeyA");
    // Con el foco en un enlace, la tecla es del enlace.
    await page.getByRole("link", { name: "Volver al estante" }).focus();
    await page.keyboard.press("ArrowRight");

    await expect.poll(() => keyLog(page)).toEqual([
      { code: "Space", prevented: true },
      { code: "Space", prevented: true },
      { code: "ArrowUp", prevented: true },
      { code: "KeyQ", prevented: false },
      { code: "ControlLeft", prevented: false },
      { code: "KeyA", prevented: false },
      { code: "ArrowRight", prevented: false },
    ]);
  });

  test("el puente solo escribe un atributo cuando su valor cambia", async ({
    page,
  }) => {
    await openCartridge(page);
    const samples = await recordHero(page);
    // Un MutationObserver ve CADA escritura de un atributo, también las que
    // repiten el valor que ya tenía. Si el juego reescribiera todo en cada
    // cuadro, data-hero-x aparecería aquí decenas de veces.
    await stageOf(page).evaluate((stage) => {
      const writes: string[] = [];
      window.koatlWrites = writes;
      new MutationObserver((records) => {
        writes.push(...records.map((record) => record.attributeName ?? ""));
      }).observe(stage, { attributes: true });
    });

    // Salto en el sitio: la Y cambia en muchos cuadros; la X, en ninguno.
    await page.keyboard.down("Space");
    await expect.poll(async () => statesOf(await samples())).toEqual(FULL_JUMP);
    await page.keyboard.up("Space");

    const writes = await page.evaluate(() => window.koatlWrites ?? []);
    const timesWritten = (attribute: string) =>
      writes.filter((name) => name === attribute).length;
    expect(timesWritten("data-hero-y")).toBeGreaterThan(5);
    expect(timesWritten("data-hero-x")).toBe(0);
    // Tres cambios de estado: jump, fall, idle.
    expect(timesWritten("data-hero-state")).toBe(3);
    expect(timesWritten("data-hero-state-since")).toBe(3);
  });

  test("la cámara sigue al héroe y se detiene en los bordes de la sala", async ({
    page,
  }) => {
    await openCartridge(page);
    const samples = await recordHero(page);
    const screenWidth = Number(
      await page.locator("canvas").getAttribute("width"),
    );
    const cameraLimit = TEST_ROOM.width - screenWidth;
    const rightWall = TEST_ROOM.width - HERO_TUNING.width / 2;

    // Al empezar, el héroe está cerca de la pared izquierda. La cámara querría
    // centrarlo, pero no puede enseñar nada de fuera de la sala.
    expect(await stageNumber(page, "data-camera-x")).toBe(0);

    // Cruzar la sala entera lleva unos segundos: se amplía el plazo del poll.
    await page.keyboard.down("ArrowRight");
    await expect
      .poll(() => stageNumber(page, "data-hero-x"), { timeout: 20_000 })
      .toBe(rightWall);
    await page.keyboard.up("ArrowRight");
    expect(await stageNumber(page, "data-camera-x")).toBe(cameraLimit);

    // Por el camino, lejos de los bordes, la cámara lleva al héroe en el
    // centro. Posición y cámara se publican redondeadas: 1 px de margen.
    const centred = (await samples()).filter(
      (sample) => sample.cameraX > 0 && sample.cameraX < cameraLimit,
    );
    expect(centred.length).toBeGreaterThan(0);
    for (const sample of centred) {
      const offCentre = sample.x - sample.cameraX - screenWidth / 2;
      expect(Math.abs(offCentre)).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("Koatl — escala y disposición", () => {
  // Alto mínimo de la zona de texto pedagógico en cualquier disposición
  // (cartridge.css): el que tiene en la franja de arriba y en escritorio ancho.
  const TEXT_ZONE_MIN = 96;

  /** Escala real del canvas: píxeles de pantalla por cada píxel lógico. */
  const canvasScale = (page: Page) =>
    page
      .locator("canvas")
      .evaluate(
        (canvas: HTMLCanvasElement) =>
          canvas.getBoundingClientRect().width / canvas.width,
      );

  /** Caja de un elemento, con sus bordes derecho e inferior ya calculados. */
  async function boxOf(locator: Locator) {
    const box = await locator.boundingBox();
    if (!box) throw new Error("El elemento no está en pantalla");
    return { ...box, right: box.x + box.width, bottom: box.y + box.height };
  }

  // Un canvas ajustado a su caja toca el borde de lo que tiene al lado, y las
  // medidas del navegador llevan decimales: "justo debajo" admite medio píxel.
  const SUBPIXEL = 0.5;

  /**
   * Cuánto del ajuste a su caja (FIT) ocupa el canvas: 1 si la llena en al
   * menos un eje; menos si un tope de escala entera lo deja más pequeño.
   */
  async function shareOfFit(page: Page): Promise<number> {
    const stage = await boxOf(stageOf(page));
    const fitScale = Math.min(
      stage.width / GAME_WIDTH,
      stage.height / GAME_HEIGHT,
    );
    return (await canvasScale(page)) / fitScale;
  }

  // Regla de escala. En pixel-art cada píxel lógico debe ocupar un número
  // ENTERO de píxeles físicos de la pantalla, o unos se ven más anchos que
  // otros. Un píxel físico no es un píxel CSS: en una pantalla de densidad 1.25
  // (devicePixelRatio = 1.25), un factor CSS de 4 son 5 píxeles físicos exactos.
  //
  //   1. Se elige el mayor factor entero, en píxeles físicos, que quepa.
  //   2. Si ese factor desaprovecha demasiada pantalla (queda por debajo del
  //      85 % de lo que daría ajustar el canvas a su caja), se ajusta a la caja.
  //   3. En una pantalla densa (densidad 2 o más) siempre se ajusta a la caja:
  //      ahí los píxeles físicos son tan pequeños que la diferencia entre uno
  //      y otro no se ve, y la pantalla que se pierde sí.
  //
  // La regla en sí es una función pura, y sus casos (todas las ventanas del
  // proyecto y los bordes de la regla) están en tests/unit/koatl/scaleChoice.spec.ts.
  // Aquí quedan cuatro ventanas: lo que solo se puede comprobar con un
  // navegador de verdad.
  //
  //   1440×900             el tope entero se aplica: el canvas NO llena su caja;
  //   1440×789             sin tope, el canvas se ajusta a la caja que deja la página;
  //   1440×900 a densidad 2  la densidad de la pantalla llega hasta la regla: es
  //                        la misma ventana del primer caso, y ahora sí la llena;
  //   393×851 a 2.75       un móvil en vertical: el canvas va de borde a borde.
  //
  // Cada caso es una ventana distinta: tamaño, densidad y si es táctil.
  type ScaleCase = {
    title: string;
    viewport: { width: number; height: number };
    pixelRatio: number;
    touch: boolean;
    /** Lo que debe medirse en pantalla. */
    expected: {
      /** Píxeles físicos por cada píxel lógico. */
      physicalScale: number;
      /** El canvas llena su caja al menos en un eje (ajuste, sin tope). */
      fitsItsBox: boolean;
    };
  };
  const SCALE_CASES: ScaleCase[] = [
    { title: "1440×900 (entero: 4 píxeles físicos)", viewport: { width: 1440, height: 900 }, pixelRatio: 1, touch: false, expected: { physicalScale: 4, fitsItsBox: false } },
    // Cabría 3×, pero se quedaría en el 84 % de lo que da el ajuste: no compensa.
    // La caja mide 645 px de alto (789 menos la barra y la zona de texto), y el
    // canvas lógico mide 180: ajustado, cada píxel lógico ocupa 645 / 180.
    { title: "1440×789 (ajustado a la caja)", viewport: { width: 1440, height: 789 }, pixelRatio: 1, touch: false, expected: { physicalScale: 645 / 180, fitsItsBox: true } },
    // La ventana del primer caso en una pantalla densa. Cabrían 8 píxeles
    // físicos exactos (el 95 % del ajuste), pero con densidad 2 o más no se
    // busca el entero: el canvas llena los 756 px de alto de su caja.
    { title: "1440×900 a densidad 2 (pantalla densa: ajustado a la caja)", viewport: { width: 1440, height: 900 }, pixelRatio: 2, touch: false, expected: { physicalScale: (756 / 180) * 2, fitsItsBox: true } },
    // Un móvil en vertical: el canvas ocupa los 393 px de ancho de la pantalla.
    { title: "móvil vertical 393×851 a densidad 2.75 (pantalla densa: ajustado a la caja)", viewport: { width: 393, height: 851 }, pixelRatio: 2.75, touch: true, expected: { physicalScale: (393 / 320) * 2.75, fitsItsBox: true } },
  ];

  for (const scaleCase of SCALE_CASES) {
    test(`escala del canvas en ${scaleCase.title}`, async ({
      browser,
      baseURL,
      isMobile,
    }, testInfo) => {
      test.skip(isMobile, "Cada caso abre su propia ventana: basta un proyecto");
      // Un contexto nuevo es una ventana con sus propias características. No
      // hereda las del proyecto, así que la URL base se le pasa a mano.
      const context = await browser.newContext({
        baseURL,
        viewport: scaleCase.viewport,
        deviceScaleFactor: scaleCase.pixelRatio,
        hasTouch: scaleCase.touch,
        isMobile: scaleCase.touch,
      });
      const page = await context.newPage();
      await openCartridge(page);

      const measure = async () => {
        const stage = await boxOf(stageOf(page));
        const canvas = await boxOf(page.locator("canvas"));
        return {
          physicalScale: (await canvasScale(page)) * scaleCase.pixelRatio,
          // Ajustado a la caja: el canvas la llena al menos en un eje.
          fitsItsBox:
            Math.abs(canvas.width - stage.width) < 1 ||
            Math.abs(canvas.height - stage.height) < 1,
        };
      };

      // Una sola comprobación para todos los casos, sin "si es este caso, mira
      // esto otro": cada fila dice las dos cosas que deben medirse.
      await expect.poll(measure).toEqual({
        physicalScale: expect.closeTo(scaleCase.expected.physicalScale, 2),
        fitsItsBox: scaleCase.expected.fitsItsBox,
      });

      // Deja la medida en el informe: juntas, las anotaciones de estos tests
      // son la tabla de escala del proyecto.
      const canvas = await boxOf(page.locator("canvas"));
      const cssScale = await canvasScale(page);
      testInfo.annotations.push({
        type: "escala",
        description:
          `${scaleCase.title}: canvas ${Math.round(canvas.width)}×${Math.round(canvas.height)} px CSS, ` +
          `factor CSS ${cssScale.toFixed(3)}, ` +
          `${(cssScale * scaleCase.pixelRatio).toFixed(3)} px físicos por píxel lógico`,
      });
      await context.close();
    });
  }

  test("escritorio: la escala se recalcula al cambiar el tamaño de la ventana", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Los tamaños de este test son ventanas de escritorio");
    await openCartridge(page);

    // De más a menos y de vuelta: la regla se aplica otra vez en cada cambio.
    const SIZES = [
      { width: 1440, height: 900, scale: 4 },
      { width: 1366, height: 768, scale: 3 },
      { width: 1440, height: 900, scale: 4 },
    ];
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await expect
        .poll(() => canvasScale(page), `${size.width}×${size.height}`)
        .toBe(size.scale);
    }
  });

  test("escritorio: la zona de texto queda reservada bajo el canvas y no hay pad", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "En móvil la disposición es otra (ver el test siguiente)");
    await openCartridge(page);

    const canvas = await boxOf(page.locator("canvas"));
    const zone = await boxOf(textZoneOf(page));
    expect(zone.height).toBeGreaterThanOrEqual(TEXT_ZONE_MIN);
    expect(zone.y).toBeGreaterThanOrEqual(canvas.bottom);
    // Todo cabe en la ventana: la página del juego no tiene scroll.
    expect(zone.bottom).toBeLessThanOrEqual(page.viewportSize()!.height);

    // El pad depende de (pointer: coarse): con ratón no se pinta.
    await expect(jumpButtonOf(page)).toBeHidden();
    await expect(moveZoneOf(page)).toBeHidden();
  });

  test("móvil: la disposición sigue a la orientación, sin forzar ninguna", async ({
    page,
    isMobile,
  }, testInfo) => {
    test.skip(!isMobile, "El pad solo existe con puntero grueso");
    await openCartridge(page);
    const canvas = page.locator("canvas");

    // Densidad de píxeles del dispositivo emulado (2.75 en un Pixel 5). Es una
    // pantalla densa: en las dos orientaciones el canvas se ajusta a la caja
    // que le deja la página, sin buscar una escala entera.
    const pixelRatio = await page.evaluate(() => window.devicePixelRatio);
    type Size = { width: number; height: number };
    /** Deja una medida en el informe, junto a las de los tests de escala. */
    const noteScale = (window: string, measured: { canvas: Size; zone: Size }) =>
      testInfo.annotations.push({
        type: "escala",
        description:
          `${window} a densidad ${pixelRatio}: ` +
          `canvas ${Math.round(measured.canvas.width)}×${Math.round(measured.canvas.height)} px CSS, ` +
          `zona de texto de ${Math.round(measured.zone.height)} px de alto`,
      });

    // --- Vertical: canvas arriba, zona de texto en medio, pad abajo. El canvas
    // va de borde a borde de la pantalla.
    await page.setViewportSize({ width: 393, height: 851 });
    await expect.poll(() => shareOfFit(page)).toBeCloseTo(1, 2);
    const portrait = {
      canvas: await boxOf(canvas),
      zone: await boxOf(textZoneOf(page)),
      move: await boxOf(moveZoneOf(page)),
      jump: await boxOf(jumpButtonOf(page)),
      attack: await boxOf(attackButtonOf(page)),
    };
    expect(portrait.canvas.width).toBeCloseTo(393, 0);
    noteScale("móvil vertical 393×851", portrait);
    expect(portrait.zone.y).toBeGreaterThanOrEqual(
      portrait.canvas.bottom - SUBPIXEL,
    );
    expect(portrait.zone.height).toBeGreaterThanOrEqual(TEXT_ZONE_MIN);
    for (const control of [portrait.move, portrait.jump, portrait.attack]) {
      expect(control.y).toBeGreaterThanOrEqual(portrait.zone.bottom);
      expect(control.bottom).toBeLessThanOrEqual(851);
    }
    await testInfo.attach("pad-vertical-393x851", {
      body: await page.screenshot(),
      contentType: "image/png",
    });

    // --- Horizontal: pad a los lados del canvas. En 393 px de alto no cabe
    // otra fila bajo el canvas, así que la zona de texto sube a la franja de
    // arriba, junto al enlace de volver. No es una capa sobre el juego: el
    // canvas empieza donde ella acaba, y por eso nunca tapa al héroe.
    await page.setViewportSize({ width: 851, height: 393 });
    await expect(textZoneOf(page)).toBeVisible();
    // La franja deja al escenario una caja de 579×297, y el canvas la llena a
    // lo alto. Cabrían 4 píxeles físicos exactos por píxel lógico (el 88 % de
    // ese tamaño), pero en una pantalla densa no se busca el entero: se
    // perdería una quinta parte del ancho por una diferencia que no se ve.
    await expect.poll(() => shareOfFit(page)).toBeCloseTo(1, 2);
    const landscape = {
      canvas: await boxOf(canvas),
      stage: await boxOf(stageOf(page)),
      zone: await boxOf(textZoneOf(page)),
      move: await boxOf(moveZoneOf(page)),
      jump: await boxOf(jumpButtonOf(page)),
      attack: await boxOf(attackButtonOf(page)),
    };
    expect(landscape.canvas.height).toBeCloseTo(landscape.stage.height, 0);
    noteScale("móvil horizontal 851×393", landscape);
    expect(landscape.zone.height).toBeGreaterThanOrEqual(TEXT_ZONE_MIN);
    expect(landscape.zone.bottom).toBeLessThanOrEqual(
      landscape.canvas.y + SUBPIXEL,
    );
    expect(landscape.move.right).toBeLessThanOrEqual(landscape.canvas.x);
    expect(landscape.jump.x).toBeGreaterThanOrEqual(landscape.canvas.right);
    expect(landscape.attack.x).toBeGreaterThanOrEqual(landscape.canvas.right);
    await testInfo.attach("pad-horizontal-851x393", {
      body: await page.screenshot(),
      contentType: "image/png",
    });

    // De vuelta a vertical: la escala se recalcula también al girar, y el
    // canvas vuelve a medir lo mismo que antes.
    await page.setViewportSize({ width: 393, height: 851 });
    await expect
      .poll(async () => (await boxOf(canvas)).width)
      .toBeCloseTo(portrait.canvas.width, 0);

    // En ninguna de las dos orientaciones aparece scroll.
    const overflow = await page.evaluate(() => ({
      x: document.documentElement.scrollWidth - window.innerWidth,
      y: document.documentElement.scrollHeight - window.innerHeight,
    }));
    expect(overflow).toEqual({ x: 0, y: 0 });
  });
});

test.describe("Koatl — pad táctil", () => {
  // Todo este bloque necesita un dispositivo táctil: es el proyecto mobile-chrome.
  test.skip(({ isMobile }) => !isMobile, "El pad solo existe con puntero grueso");

  test("mantener un lado de la zona de dirección mueve al héroe", async ({
    page,
  }) => {
    await openCartridge(page);
    const stage = stageOf(page);
    const fingers = await createFingers(page);
    const startX = await stageNumber(page, "data-hero-x");

    // Un dedo en la mitad derecha de la zona.
    await fingers.down(0, await pointIn(moveZoneOf(page), 0.8));
    await expect(stage).toHaveAttribute("data-hero-state", "run");
    await expect
      .poll(() => stageNumber(page, "data-hero-x"))
      .toBeGreaterThan(startX + HERO_TUNING.width);

    await fingers.up(0);
    await expect(stage).toHaveAttribute("data-hero-state", "idle");
  });

  test("deslizar de ← a → sin levantar el dedo cambia de dirección", async ({
    page,
  }) => {
    await openCartridge(page);
    const stage = stageOf(page);
    const fingers = await createFingers(page);
    const startX = await stageNumber(page, "data-hero-x");

    // El dedo baja en la mitad izquierda: el héroe camina a la izquierda.
    await fingers.down(0, await pointIn(moveZoneOf(page), 0.2));
    await expect.poll(() => stageNumber(page, "data-hero-x")).toBeLessThan(startX);

    // Sin levantarlo, se desliza a la mitad derecha: ahora camina a la derecha.
    // La dirección sale de dónde está el dedo respecto al centro de la zona.
    await fingers.move(0, await pointIn(moveZoneOf(page), 0.8));
    await expect.poll(() => stageNumber(page, "data-hero-x")).toBeGreaterThan(startX);

    await fingers.up(0);
    await expect(stage).toHaveAttribute("data-hero-state", "idle");
  });

  test("si se levanta el dedo que manda, el otro dedo de la zona toma el mando", async ({
    page,
  }) => {
    await openCartridge(page);
    const stage = stageOf(page);
    const fingers = await createFingers(page);
    const heroX = () => stageNumber(page, "data-hero-x");

    // Dedo 0 en la mitad derecha: manda él y el héroe camina a la derecha.
    await fingers.down(0, await pointIn(moveZoneOf(page), 0.8));
    const start = await heroX();
    await expect.poll(heroX).toBeGreaterThan(start);

    // Dedo 1 se apoya en la mitad izquierda. Mientras el 0 siga en la zona,
    // sigue mandando el 0: el héroe continúa hacia la derecha.
    await fingers.down(1, await pointIn(moveZoneOf(page), 0.2));
    const withBoth = await heroX();
    await expect.poll(heroX).toBeGreaterThan(withBoth);

    // Se levanta el 0. El dedo 1 no se ha movido, pero ahora manda él: el
    // héroe da la vuelta. (Antes hacía falta levantarlo y volver a tocar.)
    await fingers.up(0);
    const atHandover = await heroX();
    await expect.poll(heroX).toBeLessThan(atHandover);

    await fingers.up(1);
    await expect(stage).toHaveAttribute("data-hero-state", "idle");
  });

  test("si el sistema cancela el toque, la dirección se suelta", async ({
    page,
  }) => {
    await openCartridge(page);
    const stage = stageOf(page);
    const fingers = await createFingers(page);
    const rightHalf = await pointIn(moveZoneOf(page), 0.8);

    await fingers.down(0, rightHalf);
    await expect(stage).toHaveAttribute("data-hero-state", "run");

    // No hay pointerup: el sistema se queda con el toque (pointercancel). Si
    // la página solo escuchara "levantar el dedo", el héroe seguiría corriendo.
    await fingers.cancel();
    await expect(stage).toHaveAttribute("data-hero-state", "idle");

    // Y la zona queda lista para el siguiente toque.
    await fingers.down(0, rightHalf);
    await expect(stage).toHaveAttribute("data-hero-state", "run");
    await fingers.up(0);
    await expect(stage).toHaveAttribute("data-hero-state", "idle");
  });

  // Al pausarse, el juego suelta todas las acciones. El pad recuerda por su
  // cuenta qué dedos tiene encima, así que tiene que olvidarlos también: queda
  // igual que el teclado tras una pausa. Lo que seguía mantenido no se reanuda
  // solo; hay que levantar el dedo y volver a tocar.
  const loseFocus = (page: Page) =>
    page.evaluate(() => window.dispatchEvent(new Event("blur")));
  const regainFocus = (page: Page) =>
    page.evaluate(() => window.dispatchEvent(new Event("focus")));

  test("tras una pausa, la zona de dirección se apaga y no reanuda sola", async ({
    page,
  }) => {
    await openCartridge(page);
    const stage = stageOf(page);
    const zone = moveZoneOf(page);
    const fingers = await createFingers(page);
    const rightHalf = await pointIn(zone, 0.8);

    await fingers.down(0, rightHalf);
    await expect(stage).toHaveAttribute("data-hero-state", "run");
    await expect(zone).toHaveAttribute("data-direction", "right");

    // La ventana pierde el foco con el dedo todavía apoyado.
    await loseFocus(page);
    await expect(stage).toHaveAttribute("data-game", "paused");
    // El resaltado no puede seguir diciendo "derecha": esa acción ya se soltó.
    await expect(zone).toHaveAttribute("data-direction", "");

    await regainFocus(page);
    await expect(stage).toHaveAttribute("data-game", "running");
    await expect(stage).toHaveAttribute("data-hero-state", "idle");

    // El dedo sigue apoyado y se desliza a la otra mitad: no cuenta. Para
    // probar que NO pasa nada tiene que correr el reloj del juego: otro dedo
    // salta en el sitio, y al aterrizar el héroe sigue en la misma X.
    const samples = await recordHero(page);
    await fingers.move(0, await pointIn(zone, 0.2));
    await fingers.tap(1, await pointIn(jumpButtonOf(page)));
    await expect.poll(async () => statesOf(await samples())).toEqual(FULL_JUMP);
    const positions = new Set((await samples()).map((sample) => sample.x));
    expect(positions.size, "el héroe no debe moverse en horizontal").toBe(1);
    await expect(zone).toHaveAttribute("data-direction", "");

    // Levantar el dedo y volver a tocar: la zona manda otra vez.
    await fingers.up(0);
    await fingers.down(0, rightHalf);
    await expect(stage).toHaveAttribute("data-hero-state", "run");
    await expect(zone).toHaveAttribute("data-direction", "right");
    await fingers.up(0);
    await expect(stage).toHaveAttribute("data-hero-state", "idle");
  });

  test("tras una pausa, un botón que seguía pulsado se apaga y vuelve a servir", async ({
    page,
  }) => {
    await openCartridge(page);
    const stage = stageOf(page);
    const jump = jumpButtonOf(page);
    const jumpPoint = await pointIn(jump);
    const fingers = await createFingers(page);
    const samples = await recordHero(page);

    // El dedo se queda en el botón: un salto completo (uno por pulsación).
    await fingers.down(0, jumpPoint);
    await expect(jump).toHaveAttribute("data-pressed", "true");
    await expect.poll(async () => statesOf(await samples())).toEqual(FULL_JUMP);

    await loseFocus(page);
    await expect(stage).toHaveAttribute("data-game", "paused");
    // El botón no puede seguir dibujado como pulsado: su acción ya se soltó.
    await expect(jump).not.toHaveAttribute("data-pressed");

    await regainFocus(page);
    await expect(stage).toHaveAttribute("data-game", "running");

    // Levantar el dedo y volver a tocar: salta otra vez.
    await fingers.up(0);
    await fingers.tap(0, jumpPoint);
    await expect
      .poll(async () => statesOf(await samples()))
      .toEqual([...FULL_JUMP, "jump", "fall", "idle"]);
  });

  test("moverse y saltar a la vez, con dos dedos", async ({ page }) => {
    await openCartridge(page);
    const fingers = await createFingers(page);
    const samples = await recordHero(page);

    // Dedo 0: mantiene la derecha.
    await fingers.down(0, await pointIn(moveZoneOf(page), 0.8));
    await expect(stageOf(page)).toHaveAttribute("data-hero-state", "run");
    // Dedo 1: toca saltar y se levanta enseguida. El dedo 0 no se ha movido.
    await fingers.tap(1, await pointIn(jumpButtonOf(page)));
    // Cada dedo es independiente: levantar el del salto no suelta la dirección.
    // Por eso, al caer, el héroe sigue en "run" y no en "idle".
    await expect
      .poll(async () => statesOf(await samples()))
      .toEqual(["idle", "run", "jump", "fall", "run"]);
    await fingers.up(0);
    await expect(stageOf(page)).toHaveAttribute("data-hero-state", "idle");

    // Las dos cosas a la vez: mientras estuvo en el aire, siguió avanzando.
    const airborne = (await samples()).filter((sample) =>
      ["jump", "fall"].includes(sample.state),
    );
    expect(airborne.at(-1)!.x).toBeGreaterThan(airborne[0].x);
  });

  // El enfriamiento ya se prueba con el teclado ("movimiento con teclado") y,
  // milisegundo a milisegundo, en tests/unit/koatl/heroTiming.spec.ts. Del pad
  // solo falta ver que el botón llega hasta el juego: un toque, un ataque.
  test("tocar el botón de atacar lanza un ataque", async ({ page }) => {
    await openCartridge(page);
    const fingers = await createFingers(page);
    const samples = await recordHero(page);

    await fingers.tap(0, await pointIn(attackButtonOf(page)));

    await expect
      .poll(async () => statesOf(await samples()))
      .toEqual(["idle", "attack", "idle"]);
  });

  test("controles de 48 px o más, sin selección, menú ni gestos del navegador", async ({
    page,
  }) => {
    const MIN_TOUCH_TARGET = 48; // px
    await openCartridge(page);

    // La zona de dirección son dos mitades: cada una debe ser un blanco cómodo.
    const zone = await moveZoneOf(page).boundingBox();
    expect(zone!.width / 2).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
    expect(zone!.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);

    for (const button of [jumpButtonOf(page), attackButtonOf(page)]) {
      const box = await button.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
      expect(box!.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
    }

    for (const control of [
      moveZoneOf(page),
      jumpButtonOf(page),
      attackButtonOf(page),
    ]) {
      // touch-action: none → el navegador no convierte el toque en scroll ni zoom.
      // user-select: none → mantener el dedo no selecciona texto.
      const style = await control.evaluate((element) => {
        const computed = getComputedStyle(element);
        return {
          touchAction: computed.touchAction,
          userSelect: computed.userSelect,
        };
      });
      expect(style).toEqual({ touchAction: "none", userSelect: "none" });

      // En Android, mantener el dedo abre un menú contextual: la página lo
      // cancela. dispatchEvent devuelve false cuando alguien llamó preventDefault.
      const menuCancelled = await control.evaluate(
        (element) =>
          !element.dispatchEvent(
            new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
          ),
      );
      expect(menuCancelled).toBe(true);
    }

    // Tocar un botón del pad no le da el foco: se queda en el escenario.
    // Importa en un dispositivo con pantalla táctil Y teclado: con el foco en
    // un botón, las teclas serían del botón y dejarían de mover al héroe.
    const fingers = await createFingers(page);
    await fingers.tap(0, await pointIn(jumpButtonOf(page)));
    await expect(jumpButtonOf(page)).not.toBeFocused();
    await expect(stageOf(page)).toBeFocused();
  });
});

test.describe("Koatl — bugs con afirmación", () => {
  // Con teclado, y en un solo proyecto: las reglas del juego son las mismas en
  // cualquier pantalla. El pad táctil tiene su propio caso más abajo.
  test.skip(({ isMobile }) => isMobile, "Con teclado basta un proyecto");
  // Aquí se espera tiempo de juego de verdad (la pausa de lectura dura entre 3
  // y 6 s por bug, según lo larga que sea su afirmación): test.slow() triplica
  // el plazo de cada test.
  test.slow();

  const TRUE_CLAIM = claimOf(TRUE_BUG);
  const MYTH_CLAIM = claimOf(MYTH_BUG);
  const TRUE_LABEL = t("play.verdict.true");
  const MYTH_LABEL = t("play.verdict.myth");

  test("al entrar, la zona de texto dice cómo iluminar un bug y muestra el marcador", async ({
    page,
  }) => {
    await openRoom(page);
    const zone = textZoneOf(page);

    // Con teclado, la pista nombra la tecla; la del pad existe pero no se ve.
    // Cuál se pinta lo decide una media query de CSS, no JavaScript.
    await expect(
      zone.getByText(tParams("play.hint.keyboard", { key: keyCapFor("attack") })),
    ).toBeVisible();
    await expect(
      zone.getByText(tParams("play.hint.touch", { button: t("pad.attack") })),
    ).toBeHidden();

    await expect(scoreboardOf(page)).toHaveText(
      scoreboardText(HERO_TUNING.maxHp, 0),
    );
    // Lo que se revele se anunciará sin quitarle el foco al juego: es una
    // región viva "educada" (espera a que el lector de pantalla termine).
    await expect(
      page.getByRole("region", { name: t("play.textZone.label") }),
    ).toBeVisible();
    await expect(zone.locator("[aria-live]")).toHaveAttribute(
      "aria-live",
      "polite",
    );
  });

  test("iluminar un bug verdadero enseña su afirmación y después «Verdad»: el bug se disuelve y deja una escama", async ({
    page,
  }) => {
    await openRoom(page);
    const stage = stageOf(page);
    const zone = textZoneOf(page);
    const zoneTexts = await recordZone(page);
    const play = await recordPlay(page);

    await walkRightTo(page, TRUE_BUG.patrol.from);
    await lightUp(page, TRUE_BUG);

    // Primero la afirmación; pasada la pausa de lectura, el veredicto. La
    // etiqueta lo dice con una palabra: no depende solo del color.
    await expect(zone.locator("[aria-live]")).toContainText(
      t(TRUE_CLAIM.textKey),
    );
    // Mientras dura la pausa, una línea dice cómo adelantar el veredicto. Con
    // teclado nombra la tecla; la del pad existe pero no se ve.
    await expect(zone.getByText(PAUSE_HINT.keyboard)).toBeVisible();
    await expect(zone.getByText(PAUSE_HINT.touch)).toBeHidden();
    await expect(stage).toHaveAttribute(
      "data-bug-state",
      "dissolved",
      AFTER_READING,
    );
    await expect(zone.getByText(TRUE_LABEL, { exact: true })).toBeVisible();
    await expect(zone).toContainText(t(TRUE_CLAIM.explanationKey));
    // Con el veredicto a la vista, esa línea ya no tiene sentido: desaparece.
    await expect(zone.getByText(PAUSE_HINT.keyboard)).toHaveCount(0);
    await expect(stage).toHaveAttribute(
      "data-bugs-remaining",
      String(TOTAL_BUGS - 1),
    );

    // El orden, visto desde dentro de la página: la primera vez que la zona
    // mostró la afirmación, todavía no había veredicto ni explicación.
    const withClaim = (await zoneTexts()).filter((text) =>
      text.includes(t(TRUE_CLAIM.textKey)),
    );
    expect(withClaim[0]).not.toContain(TRUE_LABEL);
    expect(withClaim[0]).not.toContain(t(TRUE_CLAIM.explanationKey));

    // Y la pausa de lectura dura lo que le toca a esta afirmación por su
    // número de palabras, en tiempo de juego. Nadie atacó mientras tanto: se
    // esperó la pausa entera.
    const [, revealed, dissolved] = bugChanges(await play());
    expect([revealed.bugState, dissolved.bugState]).toEqual([
      "reveal",
      "dissolved",
    ]);
    const read = dissolved.bugSince - revealed.bugSince;
    expect(read).toBeGreaterThanOrEqual(readingPauseOf(TRUE_CLAIM));
    // Ni menos ni más: el veredicto llega en el primer cuadro en que la pausa
    // se cumple. Si tardase lo que una palabra más, la cuenta sería otra.
    expect(read).toBeLessThan(
      readingPauseOf(TRUE_CLAIM) + BUG_TUNING.revealMsPerWord,
    );

    // La escama queda donde estaba el bug: se recoge al pasar por encima.
    await page.keyboard.down("ArrowRight");
    await expect(stage).toHaveAttribute("data-scales", "1");
    await page.keyboard.up("ArrowRight");
    await expect(scoreboardOf(page)).toHaveText(
      scoreboardText(HERO_TUNING.maxHp, 1),
    );
  });

  test("iluminar un mito enseña «Mito» y el bug se vuelve hostil: anuncia su ataque y persigue", async ({
    page,
  }) => {
    await openRoom(page);
    const stage = stageOf(page);
    const zone = textZoneOf(page);
    const play = await recordPlay(page);

    // Se pasa de largo junto al primer bug: sin atacar, no se entera.
    await walkRightTo(page, MYTH_BUG.patrol.from);
    await lightUp(page, MYTH_BUG);
    await expect(zone).toContainText(t(MYTH_CLAIM.textKey));

    // Pasada la pausa de lectura: veredicto, y el bug anuncia su ataque.
    await expect(stage).toHaveAttribute("data-bug-state", "windup", AFTER_READING);
    await expect(zone.getByText(MYTH_LABEL, { exact: true })).toBeVisible();
    await expect(zone).toContainText(t(MYTH_CLAIM.explanationKey));
    // Después del anuncio, persigue.
    await expect(stage).toHaveAttribute("data-bug-state", "chase");

    // Los dos plazos, en tiempo de juego y contra los datos de ajuste. La
    // pausa de lectura es la de esta afirmación, que tiene menos palabras que
    // la del primer bug y por eso dura menos.
    const [, revealed, windup, chase] = bugChanges(await play());
    expect([revealed.bugState, windup.bugState, chase.bugState]).toEqual([
      "reveal",
      "windup",
      "chase",
    ]);
    const read = windup.bugSince - revealed.bugSince;
    expect(read).toBeGreaterThanOrEqual(readingPauseOf(MYTH_CLAIM));
    // Y no más: cada bug espera lo de SU afirmación, no lo de la más larga.
    expect(read).toBeLessThan(
      readingPauseOf(MYTH_CLAIM) + BUG_TUNING.revealMsPerWord,
    );
    expect(chase.bugSince - windup.bugSince).toBeGreaterThanOrEqual(
      BUG_TUNING.windupMs,
    );
    // Mientras anunciaba no hizo daño: al empezar a perseguir, la vida estaba entera.
    expect(chase.hp).toBe(HERO_TUNING.maxHp);
    // Nadie se ha resuelto todavía: un mito hostil sigue contando. Se mira en
    // la muestra del cuadro en que empezó a perseguir, y no con un expect que
    // reintenta: ese acabaría pasando igual cuando el mito deje al héroe sin
    // vida y la sala, al reiniciarse, vuelva a tener todos sus bugs.
    expect(chase.bugsRemaining).toBe(TOTAL_BUGS);
  });

  test("iluminar otra vez a un bug en pausa adelanta su veredicto; un mito anuncia su ataque igual, y ahí el haz no lo derrota", async ({
    page,
  }) => {
    await openRoom(page);
    const stage = stageOf(page);
    const zone = textZoneOf(page);
    const play = await recordPlay(page);

    await walkRightTo(page, MYTH_BUG.patrol.from);
    await lightUp(page, MYTH_BUG);

    // Quien ya leyó la afirmación no tiene por qué esperar: el héroe sigue
    // atacando, sin parar, hasta derrotar al mito. Por el camino pasa todo lo
    // que interesa: los primeros golpes no cuentan, uno adelanta el veredicto,
    // el mito anuncia su ataque (y ahí los golpes tampoco cuentan), persigue y
    // cae.
    await expect
      .poll(
        async () => {
          await page.keyboard.press("KeyJ");
          return stage.getAttribute("data-bug-state");
        },
        { intervals: [100], timeout: 20_000 },
      )
      .toBe("defeated");
    await expect(zone.getByText(MYTH_LABEL, { exact: true })).toBeVisible();
    await expect(zone).toContainText(t(MYTH_CLAIM.explanationKey));

    // Lo que le pasó al bug, sin contar la muestra inicial (ninguno iluminado).
    const changes = bugChanges(await play()).slice(1);
    expect(changes.map((sample) => sample.bugState)).toEqual([
      "reveal",
      "windup",
      "chase",
      "defeated",
    ]);
    const [revealed, windup, chase] = changes;

    const read = windup.bugSince - revealed.bugSince;
    // Los golpes del primer tramo de la pausa se ignoran: nadie se salta la
    // lectura sin querer por seguir pulsando la tecla con la que iluminó.
    expect(read).toBeGreaterThanOrEqual(BUG_TUNING.revealLockMs);
    // Pasado ese tramo, un golpe enseña el veredicto en el acto: llegó antes
    // de lo que dura la pausa de lectura más corta que puede tener un bug.
    expect(read).toBeLessThan(BUG_TUNING.revealMinMs);
    // Adelantar el veredicto no acorta el anuncio del ataque: duró entero, y
    // con el héroe atacando todo el rato. Si el haz pudiera derrotarlo ahí, el
    // mito habría caído sin llegar a perseguir.
    expect(chase.bugSince - windup.bugSince).toBeGreaterThanOrEqual(
      BUG_TUNING.windupMs,
    );
  });

  test("un segundo golpe de haz derrota al mito, que deja su escama", async ({
    page,
  }) => {
    await openRoom(page);
    const stage = stageOf(page);

    await walkRightTo(page, MYTH_BUG.patrol.from);
    await lightUp(page, MYTH_BUG);
    await expect(stage).toHaveAttribute("data-bug-state", "chase", AFTER_READING);

    // Como al iluminarlo: se ataca hasta acertar. El mito viene hacia el héroe,
    // así que entra solo en el haz.
    await expect
      .poll(
        async () => {
          await page.keyboard.press("KeyJ");
          return stage.getAttribute("data-bug-state");
        },
        { intervals: [100], timeout: 20_000 },
      )
      .toBe("defeated");
    await expect(stage).toHaveAttribute(
      "data-bugs-remaining",
      String(TOTAL_BUGS - 1),
    );

    // Un mito derrotado también es una afirmación resuelta: suelta su escama.
    await page.keyboard.down("ArrowRight");
    await expect(stage).toHaveAttribute("data-scales", "1");
    await page.keyboard.up("ArrowRight");
  });

  test("tocar a un bug hostil quita una vida, empuja al héroe y lo deja invulnerable un momento", async ({
    page,
  }) => {
    await openRoom(page);
    const stage = stageOf(page);
    const play = await recordPlay(page);

    await walkRightTo(page, MYTH_BUG.patrol.from);
    await lightUp(page, MYTH_BUG);
    // El héroe se queda quieto. El mito llega hasta él y lo golpea dos veces.
    await expect(stage).toHaveAttribute(
      "data-hero-hp",
      String(HERO_TUNING.maxHp - 2),
      AFTER_READING,
    );
    await expect(scoreboardOf(page)).toHaveText(
      scoreboardText(HERO_TUNING.maxHp - 2, 0),
    );

    const samples = await play();
    // En el mismo cuadro del primer golpe: una vida menos, retrocediendo y ya
    // invulnerable.
    const firstHit = samples.find((sample) => sample.hp < HERO_TUNING.maxHp);
    expect(firstHit).toMatchObject({
      hp: HERO_TUNING.maxHp - 1,
      heroState: "hurt",
      invulnerable: "true",
    });

    // Sin tocar ninguna tecla, el héroe se movió: el golpe lo empujó.
    const hurts = heroChanges(samples).filter(
      (sample) => sample.heroState === "hurt",
    );
    const afterFirstHurt = samples.filter(
      (sample) => sample.heroSince > hurts[0].heroSince,
    );
    expect(afterFirstHurt[0].heroX).not.toBe(hurts[0].heroX);

    // El bug siguió encima todo el rato, pero el segundo golpe no llegó hasta
    // que pasó la invulnerabilidad. En tiempo de juego, contra el dato.
    expect(hurts).toHaveLength(2);
    expect(hurts[1].heroSince - hurts[0].heroSince).toBeGreaterThan(
      HERO_TUNING.invulnerableMs,
    );
  });

  test("sin vida, el héroe reaparece al inicio y la sala vuelve a empezar", async ({
    page,
  }) => {
    await openRoom(page);
    const stage = stageOf(page);
    const zone = textZoneOf(page);

    // Antes de caer, se resuelve el primer bug y se recoge su escama: así se
    // ve que el reinicio deshace las dos cosas.
    await walkRightTo(page, TRUE_BUG.patrol.from);
    await lightUp(page, TRUE_BUG);
    await expect(stage).toHaveAttribute(
      "data-bug-state",
      "dissolved",
      AFTER_READING,
    );
    await walkRightTo(page, MYTH_BUG.patrol.from);
    await expect(stage).toHaveAttribute("data-scales", "1");
    await expect(stage).toHaveAttribute(
      "data-bugs-remaining",
      String(TOTAL_BUGS - 1),
    );

    // Se ilumina el mito y el héroe se queda quieto hasta quedarse sin vida.
    const play = await recordPlay(page);
    await lightUp(page, MYTH_BUG);
    await expect(stage).toHaveAttribute("data-room-resets", "1", {
      timeout: 40_000,
    });

    // Reaparece donde empezó, con la vida llena…
    await expect(stage).toHaveAttribute("data-hero-state", "idle");
    await expect(stage).toHaveAttribute(
      "data-hero-hp",
      String(HERO_TUNING.maxHp),
    );
    expect(await stageNumber(page, "data-hero-x")).toBe(TEST_ROOM.spawn.x);
    // …y la sala está como al entrar: todos los bugs, ninguna escama.
    await expect(stage).toHaveAttribute(
      "data-bugs-remaining",
      String(TOTAL_BUGS),
    );
    await expect(stage).toHaveAttribute("data-scales", "0");
    await expect(stage).toHaveAttribute("data-bug-active", "none");
    await expect(scoreboardOf(page)).toHaveText(
      scoreboardText(HERO_TUNING.maxHp, 0),
    );

    // La vida bajó de una en una hasta el reinicio.
    const lives = (await play())
      .map((sample) => sample.hp)
      .filter((hp, index, all) => hp !== all[index - 1]);
    expect(lives).toEqual([
      HERO_TUNING.maxHp,
      HERO_TUNING.maxHp - 1,
      HERO_TUNING.maxHp - 2,
      HERO_TUNING.maxHp,
    ]);

    // Lo último que se reveló sigue en la zona de texto: se puede leer con
    // calma por qué era un mito. Solo lo sustituye la siguiente revelación.
    await expect(zone).toContainText(t(MYTH_CLAIM.textKey));
    await expect(zone).toContainText(t(MYTH_CLAIM.explanationKey));
  });

  test("«Profundizar» abre la lección en otra pestaña y la partida sigue donde estaba", async ({
    page,
  }) => {
    await openRoom(page);
    const stage = stageOf(page);

    await walkRightTo(page, TRUE_BUG.patrol.from);
    await lightUp(page, TRUE_BUG);
    await expect(stage).toHaveAttribute(
      "data-bug-state",
      "dissolved",
      AFTER_READING,
    );

    const link = textZoneOf(page).getByRole("link", {
      name: new RegExp(t("play.deepen")),
    });
    await expect(link).toHaveAttribute("href", TRUE_CLAIM.lessonPath);
    // Pestaña nueva, y sin darle a esa pestaña una referencia a esta.
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener");

    const [lesson] = await Promise.all([
      page.context().waitForEvent("page"),
      link.click(),
    ]);
    await expect(lesson).toHaveURL(new RegExp(`${TRUE_CLAIM.lessonPath}$`));

    // La partida no se fue a ninguna parte: misma página, un solo canvas…
    await expect(page).toHaveURL(/\/koatl\/fundamentos$/);
    await expect(page.locator("canvas")).toHaveCount(1);
    // …y el foco volvió al escenario. Si se quedara en el enlace, al volver a
    // esta pestaña Espacio abriría la lección otra vez en lugar de saltar.
    await expect(
      page.getByRole("application", { name: t("cartridge.stage") }),
    ).toBeFocused();
    const samples = await recordHero(page);
    await page.keyboard.press("Space");
    await expect.poll(async () => statesOf(await samples())).toEqual(FULL_JUMP);
  });
});

test.describe("Koatl — bugs con afirmación, con el pad táctil", () => {
  test.skip(({ isMobile }) => !isMobile, "El pad solo existe con puntero grueso");
  test.slow();

  test("al entrar, la pista nombra el botón del pad y no la tecla", async ({
    page,
  }) => {
    await openRoom(page);
    const zone = textZoneOf(page);

    await expect(
      zone.getByText(tParams("play.hint.touch", { button: t("pad.attack") })),
    ).toBeVisible();
    await expect(
      zone.getByText(tParams("play.hint.keyboard", { key: keyCapFor("attack") })),
    ).toBeHidden();
  });

  test("con el pad: iluminar un bug verdadero enseña «Verdad» y deja su escama", async ({
    page,
  }) => {
    await openRoom(page);
    const stage = stageOf(page);
    const zone = textZoneOf(page);
    const claim = claimOf(TRUE_BUG);
    const fingers = await createFingers(page);
    const rightHalf = await pointIn(moveZoneOf(page), 0.8);
    const attack = await pointIn(attackButtonOf(page));

    // Un dedo mantiene la derecha hasta llegar al bug.
    await fingers.down(0, rightHalf);
    await expect
      .poll(() => stageNumber(page, "data-hero-x"), { intervals: [20] })
      .toBeGreaterThanOrEqual(TRUE_BUG.patrol.from);
    await fingers.up(0);

    // Toques en el botón de atacar hasta acertar.
    await lightUp(page, TRUE_BUG, () => fingers.tap(1, attack));
    await expect(zone).toContainText(t(claim.textKey));
    // Durante la pausa de lectura, la línea que dice cómo adelantar el
    // veredicto nombra el botón del pad, no la tecla.
    await expect(zone.getByText(PAUSE_HINT.touch)).toBeVisible();
    await expect(zone.getByText(PAUSE_HINT.keyboard)).toBeHidden();
    await expect(stage).toHaveAttribute(
      "data-bug-state",
      "dissolved",
      AFTER_READING,
    );
    await expect(zone.getByText(t("play.verdict.true"), { exact: true })).toBeVisible();
    await expect(zone).toContainText(t(claim.explanationKey));

    await fingers.down(0, rightHalf);
    await expect(stage).toHaveAttribute("data-scales", "1");
    await fingers.up(0);
    await expect(scoreboardOf(page)).toHaveText(
      scoreboardText(HERO_TUNING.maxHp, 1),
    );
  });
});

test.describe("Koatl — zona de texto en cada disposición", () => {
  // La zona de texto tiene un alto FIJO en cada disposición: si creciera con
  // el texto, el canvas cambiaría de tamaño cada vez que se revela algo. Así
  // que ese alto tiene que alcanzar para el peor texto posible, y eso es lo
  // que se mide aquí, en las tres disposiciones:
  //
  //   móvil vertical     entre el canvas y el pad;
  //   escritorio         bajo el canvas;
  //   móvil horizontal   en la franja de arriba, junto al enlace de volver.
  //
  // Cada caso es una ventana distinta: tamaño, densidad y si es táctil. Se
  // juega con el teclado en las tres: la disposición no cambia las reglas.
  type ZoneCase = {
    title: string;
    /** Nombre de las capturas que el test deja en el informe. */
    capture: string;
    viewport: { width: number; height: number };
    pixelRatio: number;
    touch: boolean;
    /** La línea que debe verse durante la pausa de lectura en ese dispositivo. */
    pauseHint: string;
  };
  const ZONE_CASES: ZoneCase[] = [
    { title: "móvil vertical 393×851", capture: "393x851", viewport: { width: 393, height: 851 }, pixelRatio: 2.75, touch: true, pauseHint: PAUSE_HINT.touch },
    { title: "escritorio 1440×900", capture: "1440x900", viewport: { width: 1440, height: 900 }, pixelRatio: 1, touch: false, pauseHint: PAUSE_HINT.keyboard },
    { title: "móvil horizontal 851×393", capture: "851x393", viewport: { width: 851, height: 393 }, pixelRatio: 2.75, touch: true, pauseHint: PAUSE_HINT.touch },
  ];

  for (const zoneCase of ZONE_CASES) {
    test(`la zona de texto se lee entera en ${zoneCase.title}, también con los textos más largos posibles`, async ({
      browser,
      baseURL,
      isMobile,
    }, testInfo) => {
      test.skip(isMobile, "Cada caso abre su propia ventana: basta un proyecto");
      test.slow();
      const context = await browser.newContext({
        baseURL,
        viewport: zoneCase.viewport,
        deviceScaleFactor: zoneCase.pixelRatio,
        hasTouch: zoneCase.touch,
        isMobile: zoneCase.touch,
      });
      const page = await context.newPage();
      await openRoom(page);
      const stage = stageOf(page);
      const zone = textZoneOf(page);
      const capture = async (name: string) =>
        testInfo.attach(`zona-${name}-${zoneCase.capture}`, {
          body: await page.screenshot(),
          contentType: "image/png",
        });

      /**
       * Hace una medida con los textos de la zona alargados al peor caso (los
       * límites más un 30 %) y los deja como estaban, para seguir jugando con
       * los de verdad.
       */
      const withWorstCaseTexts = async <Result>(
        measure: () => Promise<Result>,
      ): Promise<Result> => {
        await stretchZoneToWorstCase(page);
        const result = await measure();
        await restoreZoneTexts(page);
        return result;
      };

      await capture("pista");
      expect(await zoneProblems(page), "con la pista inicial").toEqual([]);
      expect(
        await withWorstCaseTexts(() => zoneProblems(page)),
        "con la pista inicial más larga",
      ).toEqual([]);

      // --- Una verdad. Primero, su pausa de lectura: la afirmación a la vista
      // y, debajo, la línea que dice cómo adelantar el veredicto.
      await walkRightTo(page, TRUE_BUG.patrol.from);
      await lightUp(page, TRUE_BUG);
      await expect(zone.getByText(zoneCase.pauseHint)).toBeVisible();
      // La pausa dura unos segundos de juego. Para medirla y capturarla sin
      // prisa, se detiene el juego: su reloj se para y la pausa con él.
      await freezeGame(page);
      await capture("pausa");
      expect(await zoneProblems(page), "en la pausa de lectura").toEqual([]);
      expect(
        await withWorstCaseTexts(async () => {
          await capture("pausa-peor-caso");
          return zoneProblems(page);
        }),
        "en la pausa de lectura, con los textos más largos",
      ).toEqual([]);
      await unfreezeGame(page);

      // --- Pasada la pausa, la verdad con su veredicto.
      await expect(stage).toHaveAttribute(
        "data-bug-state",
        "dissolved",
        AFTER_READING,
      );
      await expect(
        zone.getByText(t("play.verdict.true"), { exact: true }),
      ).toBeVisible();
      await capture("verdad");
      expect(await zoneProblems(page), "con una verdad").toEqual([]);

      // --- Un mito, con su veredicto.
      await walkRightTo(page, MYTH_BUG.patrol.from);
      await lightUp(page, MYTH_BUG);
      await expect(stage).toHaveAttribute(
        "data-bug-state",
        "windup",
        AFTER_READING,
      );
      await expect(
        zone.getByText(t("play.verdict.myth"), { exact: true }),
      ).toBeVisible();
      await capture("mito");
      expect(await zoneProblems(page), "con un mito").toEqual([]);

      // --- El peor caso: los textos en su límite de longitud, más un 30 %.
      await stretchZoneToWorstCase(page);
      await capture("peor-caso");
      expect(await zoneProblems(page), "con los textos más largos").toEqual([]);

      await context.close();
    });
  }
});
