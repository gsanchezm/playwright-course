// Genera las fuentes de respaldo de Koatl: src/koatl/ui/koatl-fonts.css.
//
// Uso, desde qa-automation-academy-web/:
//   node scripts/koatl-font-fallbacks.mjs
//
// Por qué existe: Michroma e Inter llegan con display=swap. Mientras bajan, el
// texto se pinta con una fuente del sistema, mucho más estrecha que Michroma;
// al llegar la fuente real el texto ocupa más líneas y empuja todo lo de abajo
// (CLS). El remedio es un @font-face que apunta a la fuente del sistema con
// local() y la deforma para que ocupe lo mismo que la real:
//   size-adjust        iguala el ancho;
//   ascent-override,
//   descent-override,
//   line-gap-override  igualan la altura de línea y la posición de la base.
//
// Los números no se copian de ninguna tabla: se miden en Chromium con los
// textos reales del hub (src/koatl/i18n/*.json). Hay que volver a correrlo si
// cambian las fuentes, los textos o se agrega un idioma.
//
// No agrega dependencias: usa el Chromium de @playwright/test, que ya es
// devDependency por los tests e2e.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const I18N_DIR = join(ROOT, "src/koatl/i18n");
const OUTPUT = join(ROOT, "src/koatl/ui/koatl-fonts.css");

// Fuentes web y las claves de i18n que pinta cada una (ver hub.css). Michroma
// siempre va en mayúsculas (text-transform: uppercase), así que se mide así.
const WEB_FONTS = [
  {
    family: "Michroma",
    uppercase: true,
    keys: /^hub\.(intro\.(title|continue|start)|shelf\.|state\.|footer\.|ring\.unit$)|^cartridge\.[^.]+\.title$/,
  },
  {
    family: "Inter",
    uppercase: false,
    keys: /^hub\.intro\.body$|^cartridge\.[^.]+\.subtitle$/,
  },
];

// Fuentes del sistema que hacen de respaldo. Roboto es la de Android; Arial
// está en Windows, macOS e iOS. Liberation Sans y Arimo (Linux, ChromeOS) se
// diseñaron con las mismas métricas que Arial, así que comparten sus números.
const LOCAL_FONTS = [
  { family: "Roboto", sources: ["Roboto"] },
  { family: "Arial", sources: ["Arial", "Liberation Sans", "Arimo"] },
];

// Roboto se pide también como fuente web para poder medirla en una máquina que
// no la tenga instalada. Arial tiene que estar instalada (se comprueba abajo).
const MEASURE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Michroma&family=Inter&family=Roboto&display=block";

// Un parámetro como {count} se pinta como un número de una cifra.
const fillParams = (text) => text.replace(/\{\w+\}/g, "2");

/** Textos de todos los idiomas que una fuente pinta, tal como se ven en pantalla. */
function samplesFor(font, dictionaries) {
  const texts = dictionaries.flatMap((dictionary) =>
    Object.entries(dictionary)
      .filter(([key]) => font.keys.test(key))
      .map(([, text]) => fillParams(text)),
  );
  return texts.map((text) => (font.uppercase ? text.toUpperCase() : text));
}

/** Corre en el navegador: mide una fuente web contra una del sistema. */
function measurePair({ web, local, samples }) {
  const SIZE = 1000; // px: a este tamaño el redondeo de las métricas no pesa
  const context = document.createElement("canvas").getContext("2d");
  const widthOf = (family, text) => {
    context.font = `${SIZE}px "${family}"`;
    return context.measureText(text).width;
  };
  const totalWidth = (family) =>
    samples.reduce((sum, text) => sum + widthOf(family, text), 0);

  // Métricas verticales de la fuente web, en fracción del tamaño de letra.
  context.font = `${SIZE}px "${web}"`;
  const metrics = context.measureText("Hxgp");
  const ascent = metrics.fontBoundingBoxAscent / SIZE;
  const descent = metrics.fontBoundingBoxDescent / SIZE;
  // El interlineado propio de la fuente solo se ve con line-height: normal.
  const probe = document.createElement("span");
  probe.textContent = "Hxgp";
  probe.style.cssText = `display: inline-block; font: ${SIZE}px/normal "${web}"`;
  document.body.append(probe);
  const lineGap = Math.max(0, probe.getBoundingClientRect().height / SIZE - ascent - descent);
  probe.remove();

  const sizeAdjust = totalWidth(web) / totalWidth(local);
  const ratios = samples.map((text) => widthOf(web, text) / widthOf(local, text));
  // Los override son porcentajes del tamaño YA ajustado: por eso se dividen.
  return {
    sizeAdjust,
    ascentOverride: ascent / sizeAdjust,
    descentOverride: descent / sizeAdjust,
    lineGapOverride: lineGap / sizeAdjust,
    narrowest: Math.min(...ratios),
    widest: Math.max(...ratios),
  };
}

/** Corre en el navegador: ¿existe la fuente, o el navegador pinta otra en su lugar? */
function isInstalled(family) {
  const context = document.createElement("canvas").getContext("2d");
  const PROBE = "mmmmmmmmmmlli";
  return ["monospace", "serif"].some((generic) => {
    context.font = `100px ${generic}`;
    const genericWidth = context.measureText(PROBE).width;
    context.font = `100px "${family}", ${generic}`;
    return context.measureText(PROBE).width !== genericWidth;
  });
}

const percent = (fraction) => `${(fraction * 100).toFixed(2)}%`;
const fallbackName = (web, local) => `${web} Fallback ${local}`;

function fontFaceRule(web, local, measured) {
  return [
    "@font-face {",
    `  font-family: "${fallbackName(web.family, local.family)}";`,
    `  src: ${local.sources.map((name) => `local("${name}")`).join(", ")};`,
    `  size-adjust: ${percent(measured.sizeAdjust)};`,
    `  ascent-override: ${percent(measured.ascentOverride)};`,
    `  descent-override: ${percent(measured.descentOverride)};`,
    `  line-gap-override: ${percent(measured.lineGapOverride)};`,
    "}",
  ].join("\n");
}

const HEADER = `/*
 * Koatl · fuentes de respaldo con métricas ajustadas.
 *
 * GENERADO por scripts/koatl-font-fallbacks.mjs. No editar a mano: los números
 * se miden en Chromium con los textos reales del hub.
 *
 * Mientras Michroma e Inter bajan (display=swap), el texto se pinta con una
 * fuente del sistema deformada para ocupar lo mismo. Así, cuando llega la
 * fuente real, las líneas no cambian y nada salta (CLS).
 *
 * Cada familia apunta a UNA fuente del sistema con local(). Si esa fuente no
 * está instalada, la familia no existe y el navegador pasa a la siguiente de la
 * pila (tailwind.config.ts, fontFamily.koatl-*): Roboto, luego Arial, y si no
 * hay ninguna, sans-serif sin ajustar.
 */`;

const dictionaries = readdirSync(I18N_DIR)
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(readFileSync(join(I18N_DIR, file), "utf8")));

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(
    `<!doctype html><link rel="stylesheet" href="${MEASURE_FONTS_HREF}"><body></body>`,
    { waitUntil: "networkidle" },
  );
  const webFamilies = [...WEB_FONTS.map((font) => font.family), "Roboto"];
  await page.evaluate(
    (families) => Promise.all(families.map((family) => document.fonts.load(`16px "${family}"`))),
    webFamilies,
  );
  if (!(await page.evaluate(isInstalled, "Arial"))) {
    throw new Error("Arial no está instalada en esta máquina: no se puede medir contra ella.");
  }

  const rules = [];
  for (const web of WEB_FONTS) {
    const samples = samplesFor(web, dictionaries);
    for (const local of LOCAL_FONTS) {
      const measured = await page.evaluate(measurePair, {
        web: web.family,
        local: local.family,
        samples,
      });
      rules.push(fontFaceRule(web, local, measured));
      console.log(
        `${fallbackName(web.family, local.family)}: size-adjust ${percent(measured.sizeAdjust)}` +
          ` (por texto, de ${percent(measured.narrowest)} a ${percent(measured.widest)};` +
          ` ${samples.length} textos)`,
      );
    }
  }

  writeFileSync(OUTPUT, `${HEADER}\n\n${rules.join("\n\n")}\n`);
  console.log(`\nEscrito: ${OUTPUT}`);
} finally {
  await browser.close();
}
