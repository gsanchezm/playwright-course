// Genera las imágenes del hub de Koatl (WebP, 1x y 2x) al tamaño real de uso.
//
// Uso, desde qa-automation-academy-web/:
//   node scripts/koatl-hub-images.mjs <carpeta de assets del handoff>
//   node scripts/koatl-hub-images.mjs ../design_handoff_koatl_hub/assets
//
// La carpeta de origen llega por argumento porque el handoff de diseño no está
// versionado; los WebP que salen de aquí sí se commitean.
//
// No agrega dependencias al proyecto: llama a sharp-cli, fijado por versión,
// a través de `pnpm dlx`.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SHARP_CLI = "sharp-cli@6.1.0";
const WEBP_QUALITY = 82;
const OUTPUT_DIR = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../src/koatl/hub/assets",
);

// Anchos en píxeles CSS a los que se pinta cada imagen (ver hub.css):
// la tarjeta mide 432 px, su ventana de etiqueta el 52.9 % (228 px) y el hueco
// del isotipo el 10.5 % (45 px). Cada imagen sale a ese ancho (1x) y al doble
// (2x). 864 px es el tope útil: el render de origen más estrecho mide 870 px.
const CARD_WIDTH = 432;
const LABEL_WIDTH = 232;
const ISOTYPE_SIZE = 48;
const LOGO_WIDTH = 104;

const withRetina = (width) => [width, width * 2];

// Operaciones de sharp-cli por tipo de imagen. Los comandos se encadenan con "--".
const resizeToWidth = (width) => ["resize", String(width)];
const resizeToSquare = (size) => ["resize", String(size), String(size), "--fit", "cover"];
// Recorta el margen negro del logotipo (sin redibujarlo) antes de redimensionar.
const trimThenResize = (width) => ["trim", "10", "--", ...resizeToWidth(width)];

const JOBS = [
  { source: "cart-available.png", name: "cart-available", widths: withRetina(CARD_WIDTH), operations: resizeToWidth },
  { source: "cart-complete.png", name: "cart-complete", widths: withRetina(CARD_WIDTH), operations: resizeToWidth },
  { source: "cart-locked.png", name: "cart-locked", widths: withRetina(CARD_WIDTH), operations: resizeToWidth },
  { source: "label-fundamentos.jpeg", name: "label-fundamentos", widths: withRetina(LABEL_WIDTH), operations: resizeToWidth },
  { source: "label-fortaleza.jpeg", name: "label-fortaleza", widths: withRetina(LABEL_WIDTH), operations: resizeToWidth },
  { source: "koatl-isotipo.jpeg", name: "koatl-isotipo", widths: withRetina(ISOTYPE_SIZE), operations: resizeToSquare },
  { source: "koatl-logo.png", name: "koatl-logo", widths: withRetina(LOGO_WIDTH), operations: trimThenResize },
];

const quote = (value) => `"${value}"`;

/** Una conversión = una llamada a sharp-cli. Devuelve la ruta del archivo escrito. */
function convert(sourceDir, job, width) {
  const input = join(sourceDir, job.source);
  const output = join(OUTPUT_DIR, `${job.name}-${width}.webp`);
  const command = [
    "pnpm", "dlx", SHARP_CLI,
    "-i", quote(input),
    "-o", quote(output),
    "-f", "webp",
    "-q", String(WEBP_QUALITY),
    ...job.operations(width),
  ].join(" ");

  // shell: true porque en Windows pnpm es un .cmd; por eso las rutas van entre comillas.
  const result = spawnSync(command, { shell: true, stdio: ["ignore", "ignore", "inherit"] });
  if (result.status !== 0) throw new Error(`sharp-cli falló con ${job.source} a ${width} px`);
  return output;
}

function main(argv) {
  const [sourceArg] = argv;
  if (!sourceArg) {
    console.error("Uso: node scripts/koatl-hub-images.mjs <carpeta de assets del handoff>");
    return 1;
  }
  const sourceDir = resolve(sourceArg);
  const missing = JOBS.map((job) => job.source).filter((file) => !existsSync(join(sourceDir, file)));
  if (missing.length > 0) {
    console.error(`Faltan imágenes de origen en ${sourceDir}: ${missing.join(", ")}`);
    return 1;
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  const written = JOBS.flatMap((job) => job.widths.map((width) => convert(sourceDir, job, width)));

  const sizes = written.map((file) => ({ file, bytes: statSync(file).size }));
  const sourceBytes = JOBS.reduce((sum, job) => sum + statSync(join(sourceDir, job.source)).size, 0);
  const outputBytes = sizes.reduce((sum, entry) => sum + entry.bytes, 0);
  const kb = (bytes) => `${(bytes / 1024).toFixed(1)} kB`;

  sizes.forEach(({ file, bytes }) => console.log(`${kb(bytes).padStart(9)}  ${file.slice(OUTPUT_DIR.length + 1)}`));
  console.log(`\nOrigen: ${kb(sourceBytes)} en ${JOBS.length} archivos`);
  console.log(`Salida: ${kb(outputBytes)} en ${sizes.length} archivos (WebP, calidad ${WEBP_QUALITY})`);
  return 0;
}

process.exitCode = main(process.argv.slice(2));
