// Humo del juego en modo desarrollo (`pnpm dev`, con React StrictMode).
//
// Uso, desde qa-automation-academy-web/:
//   node scripts/koatl-dev-smoke.mjs
//
// Por qué existe: la suite e2e corre contra el build de producción, y ahí
// StrictMode no hace nada. En desarrollo, React monta cada componente, lo
// desmonta y lo vuelve a montar (y ejecuta dos veces cada efecto) para destapar
// limpiezas incompletas. En esta página, una limpieza incompleta sería un
// segundo juego vivo, un listener de teclado duplicado o un canvas huérfano.
//
// Qué comprueba:
//   1. /koatl/fundamentos abre con un solo canvas y el héroe en reposo;
//   2. hay un solo juego vivo (uno solo pide cuadros al navegador);
//   3. el héroe responde al teclado y se detiene al soltar;
//   4. al volver al estante no queda nada pegado: ni canvas, ni cuadros
//      pedidos al navegador, ni teclas canceladas;
//   5. al entrar otra vez hay un solo juego, nuevo, que responde;
//   6. en todo el recorrido no hubo errores de JavaScript ni de consola.
//
// No agrega dependencias: usa el Chromium de @playwright/test.
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Un puerto propio, distinto del de `pnpm dev` (5173) y del de la suite (4173).
const PORT = 5174;
const BASE_URL = `http://localhost:${PORT}`;
const SERVER_TIMEOUT_MS = 60_000;
const STAGE = '[data-testid="koatl-stage"]';
const HERO_READY = `${STAGE}[data-hero-state="idle"]`;
// Cuadros que se dejan pasar para dar por quieto algo que debería estarlo.
const QUIET_FRAMES = 30;
const QUIET_WINDOW_MS = 500;

const results = [];
function check(title, passed, detail = "") {
  results.push({ title, passed, detail });
  const mark = passed ? "ok  " : "FAIL";
  console.log(`${mark} ${title}${detail ? ` (${detail})` : ""}`);
}

/** Arranca Vite en modo desarrollo y espera a que responda. */
async function startDevServer() {
  const server = spawn(
    process.execPath,
    [resolve(ROOT, "node_modules/vite/bin/vite.js"), "--port", String(PORT), "--strictPort"],
    { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] },
  );
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const up = await fetch(BASE_URL).then((response) => response.ok, () => false);
    if (up) return server;
    await new Promise((done) => setTimeout(done, 250));
  }
  server.kill();
  throw new Error(`El servidor de desarrollo no respondió en ${BASE_URL}`);
}

const heroX = (page) =>
  page.locator(STAGE).evaluate((stage) => Number(stage.dataset.heroX));

/** Mantiene → hasta que el héroe avanza y comprueba que se detiene al soltar. */
async function heroResponds(page) {
  const start = await heroX(page);
  await page.keyboard.down("ArrowRight");
  const moved = await page
    .waitForFunction(
      ({ selector, from }) => Number(document.querySelector(selector).dataset.heroX) > from,
      { selector: STAGE, from: start },
    )
    .then(() => true, () => false);
  await page.keyboard.up("ArrowRight");
  const stopped = await page.waitForSelector(HERO_READY).then(() => true, () => false);
  return moved && stopped;
}

/**
 * Cuántos juegos están pidiendo cuadros al navegador. Un juego vivo pide
 * exactamente uno por cuadro; dos juegos (uno, huérfano de un montaje doble)
 * pedirían dos. Se cuentan las peticiones durante unos cuadros y se descuentan
 * las de esta propia medición, que también usa requestAnimationFrame.
 */
function gamesRequestingFrames(page) {
  return page.evaluate(
    (frames) =>
      new Promise((done) => {
        const before = window.koatlFrames;
        const wait = (left) => {
          if (left > 0) return requestAnimationFrame(() => wait(left - 1));
          done(Math.round((window.koatlFrames - before - frames) / frames));
        };
        wait(frames);
      }),
    QUIET_FRAMES,
  );
}

const canvasCount = (page) => page.locator("canvas").count();

const server = await startDevServer();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  // Cuenta los cuadros que se piden al navegador y anota si alguien cancela
  // la acción por defecto de una tecla. Se instala antes que la aplicación.
  await page.addInitScript(() => {
    const requestFrame = window.requestAnimationFrame.bind(window);
    window.koatlFrames = 0;
    window.requestAnimationFrame = (callback) => {
      window.koatlFrames += 1;
      return requestFrame(callback);
    };
    window.koatlPrevented = [];
    window.addEventListener("keydown", (event) => {
      setTimeout(() => window.koatlPrevented.push(event.defaultPrevented));
    });
  });

  // Calentamiento. La primera vez que Vite sirve la página en frío prepara las
  // dependencias (Phaser entre ellas) y puede recargarla sola a medio camino.
  // Esa visita no se evalúa: se espera a que termine y se empieza de cero.
  await page.goto(`${BASE_URL}/koatl/fundamentos`);
  await page.waitForSelector(HERO_READY, { timeout: SERVER_TIMEOUT_MS });
  errors.length = 0;

  // 1. Primera entrada.
  await page.goto(`${BASE_URL}/koatl/fundamentos`);
  await page.waitForSelector(HERO_READY);
  // Vite solo inyecta su cliente (/@vite/client) cuando sirve en desarrollo; y
  // en desarrollo React usa su build de desarrollo, donde StrictMode monta doble.
  const devMode = (await page.locator('script[src*="@vite/client"]').count()) > 0;
  check("la página viene del servidor de desarrollo de Vite", devMode);
  check("primera entrada: un solo canvas", (await canvasCount(page)) === 1, `${await canvasCount(page)} canvas`);

  // 2. Un solo juego vivo, aunque StrictMode haya montado la página dos veces.
  const games = await gamesRequestingFrames(page);
  check("primera entrada: un solo juego pide cuadros", games === 1, `${games} juegos`);

  // 3. El héroe responde.
  check("el héroe responde al teclado y se detiene al soltar", await heroResponds(page));

  // 4. Ida al estante: no queda nada pegado.
  await page.getByRole("link", { name: "Volver al estante" }).click();
  await page.waitForURL(/\/koatl$/);
  await page.getByRole("list", { name: "Estante" }).waitFor();
  check("en el estante no queda ningún canvas", (await canvasCount(page)) === 0, `${await canvasCount(page)} canvas`);
  const framesBefore = await page.evaluate(() => window.koatlFrames);
  await page.waitForTimeout(QUIET_WINDOW_MS);
  const leakedFrames = (await page.evaluate(() => window.koatlFrames)) - framesBefore;
  check("en el estante nadie pide cuadros (no hay juego huérfano)", leakedFrames === 0, `${leakedFrames} cuadros en ${QUIET_WINDOW_MS} ms`);
  await page.evaluate(() => (window.koatlPrevented = []));
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.koatlPrevented.length > 0);
  const stillPrevented = await page.evaluate(() => window.koatlPrevented.some(Boolean));
  check("en el estante el teclado vuelve a ser de la página", !stillPrevented);

  // 5. Vuelta al cartucho: un juego nuevo, y solo uno.
  await page.getByRole("list", { name: "Estante" }).getByRole("link", { name: /Fundamentos/ }).click();
  await page.waitForSelector(HERO_READY);
  check("segunda entrada: un solo canvas", (await canvasCount(page)) === 1, `${await canvasCount(page)} canvas`);
  const gamesAgain = await gamesRequestingFrames(page);
  check("segunda entrada: un solo juego pide cuadros", gamesAgain === 1, `${gamesAgain} juegos`);
  check("segunda entrada: el héroe responde", await heroResponds(page));

  // 6. Sin errores en todo el recorrido.
  check("sin errores de JavaScript ni de consola", errors.length === 0, errors.join(" | "));
} finally {
  await browser.close();
  server.kill();
}

const failed = results.filter((result) => !result.passed);
console.log(`\nHumo en dev: ${results.length - failed.length} de ${results.length} comprobaciones en verde.`);
process.exitCode = failed.length === 0 ? 0 : 1;
