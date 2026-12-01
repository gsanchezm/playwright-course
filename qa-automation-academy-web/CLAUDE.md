# Koatl — en qa-automation-academy-web

Este repo es un monorepo de cursos de QA. La app web vive en `qa-automation-academy-web/` (React 18 + Vite 5 + TypeScript estricto + Tailwind 3 + react-router 7), desplegada en Render como sitio estático (`render.yaml`, rootDir `qa-automation-academy-web`, PR previews activos). **Todo el trabajo de Koatl ocurre dentro de `qa-automation-academy-web/src/koatl/`; no tocar las carpetas de cursos del monorepo ni el contenido existente de `/docs` salvo que se pida.**

Motor de juego: **Phaser 4** (4.2.x). No usar ejemplos ni APIs de Phaser 3 sin verificarlos contra los tipos instalados.

## Qué es Koatl

Capa gamificada de la academia: cada tema es un "cartucho" de videojuego retro (Fundamentos/Castlevania, Fortaleza/Git, Contra/TypeScript, Gradius/Playwright…). Se accede desde la ruta `/koatl` (hub con estante de cartuchos) y cada juego corre en `/koatl/:cartridgeId`.

**Koatl es solo marca y logo.** Nada de mitología ni referencias aztecas/náhuatl en juegos, textos o arte. Los enemigos son "bugs": criaturas inventadas. La paleta jade/oro viene del logo, no de referencia cultural.

## Objetivo actual (POC)

Vertical slice del cartucho **Fundamentos** (plataformero estilo Castlevania, ambientación castillo gótico): una sala jugable con héroe, enemigos, puerta con puzzle, y después el jefe. Gameplay primero, arte después (placeholders de rectángulos hasta la fase de arte).

Loop de una sala:
1. El héroe (explorador con linterna) camina, salta y ataca con un haz de luz corto.
2. Los bugs patrullan con una afirmación oculta sobre el tema de la sala. Al iluminarlos se revela: si es verdadera se disuelven y sueltan escamas; si es un mito, atacan y hay que esquivar y golpear.
3. El guía (bibliotecario fantasma) dice una sola línea al entrar. Sin cuadros de lección largos.
4. La puerta de salida se abre con el mini-editor "completa el hueco": caso de prueba con dos huecos y tres opciones; acierto abre, error da pista.
5. Jefe "El Requisito Ambiguo": tres fases (caso feliz, borde, negativo) con patrones de ataque distintos; exponer el punto débil muestra un hueco a completar que quita un tercio de la barra.

## Arquitectura del módulo Koatl

```
src/koatl/
  cartridges.ts     # registro de cartuchos (id, claves i18n, estado), SIN Phaser
  CartridgePage.tsx # página React que monta/desmonta un cartucho
  hub/              # página React del estante (ruta /koatl), SIN Phaser: componentes, hub.css,
                    # shelf.ts (derivaciones puras), shelfVariants.tsx (estados como datos), assets/ (WebP)
  ui/               # piezas compartidas por las páginas de Koatl (KoatlFonts y koatl-fonts.css, sus fuentes de respaldo)
  engine/           # bootstrap de Phaser (createGame.ts), config.ts, escena base, input, HUD
  cartridges/
    fundamentos/    # escenas y entidades del plataformero + index.ts con el contrato
  content/          # afirmaciones, puzzles, textos del guía — datos TS/JSON
  i18n/             # es.json, en.json, pt-BR.json (solo del módulo Koatl) + t()
  save/             # progreso en localStorage (hoy solo lectura: progress.ts) + bus de eventos
```

Reglas duras:

- **Phaser nunca entra al bundle inicial.** Las rutas `/koatl` y `/koatl/:cartridgeId` se agregan en `App.tsx` con `lazy()` (mismo patrón que `DocsPage`). Phaser se carga con `import()` dinámico solo desde la página del juego. `engine/` y `cartridges/*/` son los únicos lugares que importan `phaser` como valor; el hub, el registro y `CartridgePage` solo pueden usar `import type`. Verificar con `pnpm build` que `phaser` queda en su propio chunk y que `dist/index.html` no lo precarga.
- **Montaje/desmontaje limpio:** `CartridgePage` monta el cartucho en un `useEffect` con bandera `cancelled` (si se desmonta a media descarga no debe quedar un juego huérfano) y en el cleanup llama `unmount()`, que termina en `game.destroy(true)`. Canvas lógico 320×180, `pixelArt: true`, `roundPixels: true`, `Scale.FIT`. Nunca más de un `<canvas>` vivo.
- **Contrato de cartucho:** cada juego exporta `{ id, mount(container, ctx), unmount() }` con `ctx = { lang, progress }`. El engine no conoce cartuchos concretos: `createGame` recibe las escenas como parámetro.
- **Progreso desacoplado:** el juego emite eventos (`roomCompleted`, `scalesEarned`, `cartridgeCompleted`); `save/` persiste en `localStorage`. Nada de lógica de desbloqueo dentro de las escenas.
- **El contenido pedagógico es dato, no código:** afirmaciones, preguntas, pistas y líneas del guía viven en `content/` e `i18n/`, nunca hardcodeadas en escenas.
- Input abstraído en `engine/input.ts`: las entidades leen acciones (`left`, `right`, `jump`, `attack`), no teclas. Teclado en escritorio, pad táctil en pantallas táctiles.

## Convivencia con la academia

- El sitio usa tokens `qa-*` (ver `src/styles/design-system.md`); **no modificarlos**. Koatl agrega sus propios tokens con prefijo `koatl-` en `tailwind.config.ts` y los usa solo bajo `/koatl`.
- Koatl no se enlaza desde Header ni Home hasta que se decida publicarlo.

Tokens `koatl-*` (marca, aprobados):

| Token               | Valor   | Uso                          |
|---------------------|---------|------------------------------|
| `koatl-black`       | #000000 | fondo base                   |
| `koatl-jade-dark`   | #106060 | jade oscuro                  |
| `koatl-jade`        | #207070 | jade medio                   |
| `koatl-turquoise`   | #3FA9A0 | acento / cartucho disponible |
| `koatl-gold-shadow` | #B08050 | oro sombra                   |
| `koatl-gold`        | #D0B070 | oro base / completado        |
| `koatl-gold-light`  | #F0D090 | oro luz                      |
| `koatl-pass`        | #3DDC84 | semántico: pass              |
| `koatl-fail`        | #E5484D | semántico: fail              |
| `koatl-flaky`       | #F5A623 | semántico: flaky             |

Neutros (del handoff de diseño del hub, `tokens/colors.css`): `koatl-panel` #0A2424, `koatl-inset` #061818, `koatl-line` turquesa al 22 %, `koatl-text` #E9F2EF, `koatl-muted` #9CC0BA, `koatl-dim` #5E8A84, `koatl-on-gold` #140E04.

- Los estilos del hub viven en `src/koatl/hub/hub.css` (clases `k-*` portadas del handoff, con los tokens vía `theme()`). Vite la publica como CSS aparte que solo baja con `/koatl`: el CSS global del sitio no crece. Sin `color-mix`: los alfas van sobre el token.

- Estados de cartucho: son **cuatro**, no tres: bloqueado, disponible, en progreso y completado. El render del cartucho los distingue (shell gris = bloqueado, shell jade = disponible y en progreso, shell oro = completado) junto con el chip de estado.
- **Los colores de las escenas no son tokens de Tailwind.** La ambientación de cada juego vive en constantes de `engine/config.ts` o del cartucho (p. ej. fondo azul-gris de Fundamentos `0x3d4a5c`). Jade/oro se reserva para hub y HUD.
- Tipografías: Michroma (display) e Inter (interfaz) en el hub; Press Start 2P / Silkscreen solo para HUD y escenas; el resto del sitio no cambia. Se piden con el `<link>` de `src/koatl/ui/KoatlFonts.tsx`, que solo se renderiza en páginas de Koatl y solo lista las familias que alguna de ellas pinta.
- Fuentes de respaldo: mientras bajan Michroma e Inter se pinta una fuente del sistema (Roboto o Arial) con las métricas de la real, para que el swap no mueva nada (CLS). Son los `@font-face` con `local()`, `size-adjust` y `ascent/descent-override` de `src/koatl/ui/koatl-fonts.css`, un archivo generado: `node scripts/koatl-font-fallbacks.mjs` mide en Chromium los textos de `i18n/*.json`. Volver a correrlo si cambian las fuentes o los textos, o al agregar un idioma. Las pilas `koatl-display` y `koatl-ui` de `tailwind.config.ts` las nombran.
- Imágenes del hub: WebP 1x y 2x al tamaño real de uso, generados con `node scripts/koatl-hub-images.mjs <carpeta de assets del handoff>` (sharp-cli fijado por versión vía `pnpm dlx`, sin dependencias en el proyecto). Los WebP se commitean; el handoff no.
- Cada sala puede enlazar a la lección `.md` existente en `/docs` como "profundizar". Para Fundamentos la fuente es "Preparación CTFL v4" (guía de estudio no oficial: no usar logo ISTQB ni presentarla como curso oficial); para Fortaleza, el curso git-github ya publicado.
- Pixel-art limpio: píxeles grandes, colores planos, contornos nítidos, **sin dithering**.

## Idiomas

- El módulo Koatl nace trilingüe: `es` (default), `en`, `pt-BR`. Toda cadena visible del hub y los juegos pasa por `t('clave')`, también en placeholders. Mientras no llegue la fase de i18n basta con `es.json` y un `t()` mínimo; el registro de cartuchos guarda claves, no textos.
- El resto del sitio sigue en español y no se migra ahora.
- El código de los ejercicios (casos de prueba, snippets) siempre en inglés, en los tres idiomas.
- Diseñar cajas con 20–30 % de margen de expansión; nunca partir palabras con guion.

## Convenciones

- Código, identificadores, commits y nombres de archivo en inglés; comentarios en español (convención del repo).
- TypeScript estricto, sin `any`. pnpm (no npm).
- Sin números mágicos en escenas; constantes en `engine/config.ts`.
- Conventional Commits (`feat:`, `fix:`, `chore:`, `content:`).
- No instalar dependencias sin justificarlo primero. La única prevista ahora: `phaser`.

## Buenas prácticas de código

Aplican a todo el código de Koatl:

- **Guard clauses / early return**; nada de `if` anidados.
- **Despacho con `ReadonlyMap` o `Record`** en vez de `switch` o cadenas de `if`.
- **Una responsabilidad por módulo y por función**; las derivaciones son funciones puras.
- **Composición sobre herencia**; las dependencias llegan por parámetro (`ctx`), no como globales.
- **Sin estado mutable a nivel de módulo**: fábricas y closures.
- **Inmutabilidad por defecto** (`readonly`, `as const`).
- **Abierto/cerrado**: agregar un cartucho o un estado es agregar un dato, no editar condicionales.
- Si se rompe una regla, se justifica en un comentario y en el reporte de la fase.

## Flujo de trabajo

- **Una rama por fase** (`feat/koatl-<fase>`, creada desde `main`) **y un PR por fase**. Los PR previews de Render sirven para revisar en vivo.
- Antes de implementar una feature, proponer un plan corto y esperar aprobación.
- Una feature por sesión. Orden: rutas + shell → hub → loop de movimiento → bugs con afirmación → puerta con mini-editor → HUD → jefe → i18n/progreso → tests → arte.
- Cada feature termina con `pnpm build` sin errores y `pnpm test:e2e` en verde (correr desde `qa-automation-academy-web/`).
- Los tests Playwright de `/koatl` se escriben con intención didáctica: servirán como material del cartucho Gradius.
- `tests/e2e/koatl.spec.ts` incluye un guardián de bundle (ni Phaser ni las fuentes de Koatl se piden en `/` ni en `/docs`; Phaser sí en `/koatl/:id` y las fuentes sí en `/koatl`) y un ida y vuelta hub ↔ cartucho que comprueba un solo canvas y cero `pageerror`. No deben depender del hash del chunk.
- La suite corre siempre contra un build recién hecho: el `webServer` de Playwright ejecuta `pnpm build && pnpm preview` y no reutiliza un servidor ya abierto (el puerto 4173 debe estar libre).
- Los estados del estante se prueban sembrando `localStorage` con `addInitScript`; las cadenas largas, alargando los textos un 30 % en el DOM (pseudo-localización) a 393 y 1440 px.
- Saltos de layout: un test retiene las imágenes con `page.route` y comprueba que las tarjetas miden lo mismo antes y después de que lleguen.

## Comandos (desde qa-automation-academy-web/)

- `pnpm dev` — servidor Vite en :5173
- `pnpm build` — `tsc -b && vite build`
- `pnpm test:e2e` — Playwright

## Decisiones cerradas

(Agregar aquí cada decisión aprobada para no reabrirla en sesiones futuras.)

- 2026-11-30 — Phaser 4.2.x en lugar de 3.x: proyecto nuevo, sin código v3 que migrar.
- 2026-11-30 — El chequeo de red del chunk de Phaser queda como spec versionado.
- 2026-11-30 — Colores de escena en constantes del engine/cartucho, no en Tailwind.
- 2026-11-30 — El chunk del motor lleva nombre estable (`assets/phaser-<hash>.js`) vía `manualChunks` en `vite.config.ts`; el guardián de bundle lo reconoce por ese nombre, no por el hash.
- 2026-11-30 — `destroyGame()` quita el canvas del DOM en el acto y luego llama `game.destroy(true)` (en Phaser 4 el destroy corre en el siguiente frame).
- 2026-11-30 — Alias a `phaser.esm.min.js` para reducir el chunk del motor: pospuesto a la fase de optimización.
- 2026-11-30 — El texto pedagógico y la UI (afirmaciones, guía, HUD, mini-editor) son DOM sobre el canvas; el canvas solo dibuja el mundo del juego.
- 2026-11-30 — Ningún texto de la tarjeta de cartucho baja de 11 px. Si un texto no cabe, crece la tarjeta; no se encoge el texto. Quedó en 432 px de ancho con base 16.25 px (en móvil ocupa todo el ancho de la pantalla).
- 2026-11-30 — El mínimo de 11 px vale para todo el texto del hub, no solo la tarjeta: etiquetas, nombres de logro y número del anillo. Si no cabe, crece el elemento (el anillo mide 52 px para que quepa "100"). Lo vigila un test que recorre los nodos de texto visibles.
- 2026-11-30 — Estante en móvil: pila vertical, una tarjeta por fila a ancho completo. Sin carrusel: todos los cartuchos se alcanzan con el scroll de la página.
- 2026-11-30 — Los estilos del hub van en `src/koatl/hub/hub.css` (clases `k-*` con tokens vía `theme()`), no en utilidades de Tailwind.
- 2026-11-30 — La franja de texto de la etiqueta tiene tope del 50 % de la ventana: siempre se ve al menos la mitad del arte.
- 2026-11-30 — Los juegos comerciales que sirven de referencia de género no se nombran en la interfaz, en ids ni en rutas.
- 2026-11-30 — Fuentes de Koatl por `<link>` a Google Fonts desde `KoatlFonts`, sin dependencias y con `display=swap`.
- 2026-11-30 — Progreso: un solo tipo (`CartridgeProgress`), clave `koatl:progress:v1`, forma `{ cartridges: { [id]: { completedRooms, scales, completed } } }`. Estado del estante: bloqueado → completado → en progreso → disponible.
- 2026-11-30 — El anillo del hub mide cartuchos completados sobre el total.

## Límites conocidos

- Por debajo de 393 px de ancho, las cadenas un 30 % más largas no caben en la franja de texto de la tarjeta (pasa del tope del 50 %). Los textos reales en español sí caben hasta 320 px. Se vuelve a medir con los textos reales de `en` y `pt-BR` en la fase de i18n.
