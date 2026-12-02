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
  cartridges.ts     # registro de cartuchos (id, claves i18n, estado) y contrato, SIN Phaser
  CartridgePage.tsx # página React que monta/desmonta un cartucho; cartridge.css es su disposición
  hub/              # página React del estante (ruta /koatl), SIN Phaser: componentes, hub.css,
                    # shelf.ts (derivaciones puras), shelfVariants.tsx (estados como datos), assets/ (WebP)
  ui/               # piezas compartidas por las páginas de Koatl, SIN Phaser: KoatlFonts y koatl-fonts.css (fuentes de
                    # respaldo), TouchPad.tsx (pad táctil en DOM), stateAttributes.ts (puente de estado a data-*),
                    # TextZone.tsx (zona de texto pedagógico en DOM) y scoreboard.ts (marcador provisional, puro)
  engine/           # defineCartridge.ts (ciclo de vida del juego), createGame.ts, integerScale.ts, focusPause.ts, arcade.ts
                    # y, SIN Phaser: config.ts, input.ts (acciones), events.ts (bus), gameClock.ts (reloj del juego),
                    # scaleChoice.ts (regla de escala, función pura), boxes.ts (cajas: quién toca a quién, función pura)
  cartridges/
    fundamentos/    # index.ts (solo declara escenas), config.ts (datos de ajuste), rooms/ (salas como datos, y
                    # createRoomPlay.ts: lo que se juega en una sala), hero/ (heroStates.ts, heroTiming.ts y
                    # heroHealth.ts: máquina de estados, ventanas de tiempo y vida, puras y SIN Phaser;
                    # createHero.ts: la fábrica), bugs/ (bugStates.ts, bugTiming.ts y bugMotion.ts: puras y SIN
                    # Phaser; createBug.ts: la fábrica), scales/ (escamas) y las escenas
  content/          # contenido pedagógico como datos, SIN Phaser: claims.ts (tipo de una afirmación y sus límites
                    # de longitud), <cartucho>/ (las afirmaciones de cada cartucho), index.ts (findClaim) y
                    # words.ts (contar las palabras de un texto: de ahí sale la pausa de lectura)
  i18n/             # es.json, en.json, pt-BR.json (solo del módulo Koatl) + t()
  save/             # progreso en localStorage (hoy solo lectura: progress.ts); el bus de eventos vive en engine/events.ts
```

Reglas duras:

- **Phaser nunca entra al bundle inicial.** Las rutas `/koatl` y `/koatl/:cartridgeId` se agregan en `App.tsx` con `lazy()` (mismo patrón que `DocsPage`). Phaser se carga con `import()` dinámico solo desde la página del juego. `engine/` y `cartridges/*/` son los únicos lugares que importan `phaser` como valor; el hub, el registro, `ui/` y `CartridgePage` solo pueden usar `import type`. Dentro de `engine/`, los archivos que usa la página (`config.ts`, `input.ts`, `events.ts`, `gameClock.ts`) no importan Phaser, y tampoco `content/` ni los archivos de datos y de lógica pura del cartucho (`config.ts`, `rooms/testRoom.ts`, `rooms/types.ts`, `hero/heroStates.ts`, `hero/heroTiming.ts`, `hero/heroHealth.ts`, `bugs/bugStates.ts`, `bugs/bugTiming.ts`, `bugs/bugMotion.ts`), que además cargan los tests: un módulo que los tests unitarios importan tiene que poder cargarse en Node, sin navegador. Verificar con `pnpm build` que `phaser` queda en su propio chunk y que `dist/index.html` no lo precarga.
- **Montaje/desmontaje limpio:** `CartridgePage` monta el cartucho en un `useEffect` con bandera `cancelled` (si se desmonta a media descarga no debe quedar un juego huérfano) y en el cleanup llama `unmount()`, que termina en `game.destroy(true)`. Canvas lógico 320×180, `pixelArt: true`, `roundPixels: true`, `Scale.FIT`. Nunca más de un `<canvas>` vivo.
- **Escala:** sobre `Scale.FIT`, `engine/integerScale.ts` pone un tope al tamaño en pantalla para que cada píxel lógico mida un número entero de píxeles **físicos**: el factor CSS multiplicado por `devicePixelRatio` debe ser entero, y se elige el mayor que quepa. Si ese factor queda por debajo del 85 % de lo que daría FIT (`INTEGER_SCALE_MIN_SHARE_OF_FIT`), se usa FIT. En una pantalla densa (`devicePixelRatio` de 2 o más: `FIT_FROM_PIXEL_RATIO`) no se busca el entero y se usa siempre FIT: ahí un píxel físico no se distingue a simple vista, y la pantalla que el entero deja sin usar sí. La elección es la función pura `chooseScale` (`engine/scaleChoice.ts`), con sus excepciones en una tabla (`FIT_CASES`). Se calcula sobre la caja que deja la disposición de la página y se recalcula en cada `RESIZE` (redimensionar, girar, zoom del navegador). El contenedor que mide Phaser no lleva relleno ni borde.
- **Contrato de cartucho:** cada juego exporta por default `defineCartridge({ id, scenes })` (`engine/defineCartridge.ts`), que devuelve `{ id, mount(container, ctx), unmount() }` con `ctx = { lang, progress, actions, events }`. Es la única forma de declarar un cartucho: `cartridges/<id>/index.ts` solo declara sus escenas (`scenes` es una función de `ctx`) y el ciclo de vida del juego (crear, destruir, idempotencia) vive en la fábrica, en un closure. El engine no conoce cartuchos concretos.
- **Progreso desacoplado:** el juego emite eventos por el bus de `engine/events.ts` y quien quiera hacer algo con ellos se suscribe. Hoy: `state` (puente de estado), `revelation` (la afirmación de un bug y, después, su veredicto), `heroHealth`, `scalesEarned` y `roomReset`; `roomCompleted` y `cartridgeCompleted` llegan con la fase de progreso, y entonces `save/` se suscribirá para persistir en `localStorage` (hoy nada se guarda). El bus se crea por montaje en `CartridgePage` y llega al juego en `ctx.events`. Nada de lógica de desbloqueo dentro de las escenas.
- **El contenido pedagógico es dato, no código:** afirmaciones, preguntas, pistas y líneas del guía viven en `content/` e `i18n/`, nunca hardcodeadas en escenas. Una afirmación (`content/claims.ts`) tiene id, clave i18n del texto, veredicto (`true` o `myth`), clave i18n de la explicación y la ruta de su lección en `/docs`; sus textos van en `i18n/es.json`. Los límites de longitud son un dato (`CLAIM_LIMITS`: 90 caracteres la afirmación y 120 la explicación), pensados para que una traducción un 30 % más larga siga cabiendo. **No se agrega ni se cambia contenido pedagógico sin la aprobación del instructor:** primero se propone la lista, después se implementa. El juego no nombra al organismo certificador ni usa su logo; el canvas no pinta textos: de una afirmación solo conoce el veredicto y cuántas palabras tiene su texto (`ClaimFacts`; el cartucho las cuenta con `content/words.ts`), porque de ahí sale lo que dura su pausa de lectura.
- **Entrada por acciones** (`engine/input.ts`): las entidades leen acciones (`left`, `right`, `jump`, `attack`), nunca teclas ni toques. Hay un estado de acciones por montaje (`createActionState()`, lo crea `CartridgePage` y llega en `ctx.actions`); las fuentes (teclado, pad táctil) lo escriben y el juego saca una foto por cuadro (`sample()`), con `isDown` y `justPressed` (un toque que empieza y acaba entre dos cuadros no se pierde). El mapa tecla → acción es `KEY_BINDINGS` (por `event.code`): ← → y A D para moverse, Espacio (alias ↑ y W) para saltar, J (alias X) para atacar. Phaser no escucha teclado, ratón ni toques (`input` desactivado en `createGame`).
  - Las teclas mapeadas llevan `preventDefault` mientras el juego está montado (también en la autorrepetición). Se ignoran, sin cancelarlas, con Ctrl/Alt/Meta y cuando el foco está en un campo editable o en un control interactivo: la lista es el dato `KEYBOARD_PASSTHROUGH_SELECTORS`. Soltar una tecla nunca se filtra.
  - Al perder el foco o dejar de verse la pestaña (`engine/focusPause.ts`) se sueltan todas las acciones y el juego se pausa; al volver, reanuda. Lo que seguía mantenido no se reanuda solo: hay que soltar y volver a pulsar, en teclado y en pad. Una fuente que recuerda por su cuenta qué tiene pulsado (el pad recuerda sus dedos) se suscribe a `onReleaseAll` del estado de acciones y lo olvida también.
- **Foco:** el escenario (el contenedor del canvas) es enfocable: `tabIndex`, `role="application"` y nombre por `t()`. Recibe el foco cuando el juego queda listo (`preventScroll`) y lo recupera con un clic o un toque en el canvas. El foco se dibuja como una línea fina sobre el canvas y solo con `:focus-visible`. Los controles del pad no toman el foco (cancelan el `pointerdown` y están fuera del orden de tabulación).
- **Tiempo de juego:** lo que dura "unos milisegundos" (haz, enfriamiento, coyote time, buffer de salto) se mide con `engine/gameClock.ts`, que avanza con el delta de cada cuadro y se detiene en pausa. Nunca con `Date.now()` ni con `scene.time.now`. Qué se deduce de esos instantes lo decide una función pura, `timedSignals` (`hero/heroTiming.ts`): entran el instante actual, los instantes que el héroe recuerda y los datos de ajuste; salen las señales. Cada ventana incluye su borde. Con la misma forma, `healthSignals` (`hero/heroHealth.ts`) deduce el retroceso y la invulnerabilidad tras un golpe, y `bugTimedSignals` (`bugs/bugTiming.ts`), la pausa de lectura de un bug, el primer tramo de esa pausa (en el que los golpes se ignoran) y el anuncio de su ataque. Los plazos son de cada bug (`bugTimeWindows`): la pausa de lectura no es fija, la calcula `revealPauseMs` con las palabras de su afirmación. El parpadeo y el desvanecimiento también se calculan con el reloj del juego, sin tweens: en pausa se quedan como están.
- **Puente de estado:** Playwright no ve dentro del canvas. El cartucho emite `state` (un registro plano) y `CartridgePage` lo refleja en atributos `data-*` del contenedor del canvas con `ui/stateAttributes.ts`: por ref directo al DOM, solo cuando cambia el valor, sin `setState` por cuadro. Hoy: `data-game` (`running`/`paused`), `data-hero-state`, `data-hero-state-since` (instante del reloj del juego en que entró al estado; solo cambia con el estado), `data-hero-x`, `data-hero-y`, `data-hero-hp`, `data-hero-invulnerable`, `data-camera-x`, `data-scales`, `data-bugs-remaining`, `data-bug-active` (id del último bug iluminado, o `none`), `data-bug-state`, `data-bug-state-since` y `data-room-resets`. El engine no escribe estado en el DOM (del DOM solo gestiona su propio `<canvas>`) y la página no sabe qué es un héroe.
- **Disposición de la página del juego** (`cartridge.css`, sin JavaScript): rejilla a ventana completa con barra, escenario, zona de texto y pad. El pad táctil es DOM (`ui/TouchPad.tsx`), visible solo con `(pointer: coarse)`: en vertical va abajo y en horizontal a los lados del canvas. No se fuerza ninguna orientación.
- **Zona de texto pedagógico** (`ui/TextZone.tsx`): es DOM y se ve en todas las disposiciones, nunca encima del canvas. Escucha el bus y muestra el marcador provisional, la afirmación del último bug iluminado y, pasada la pausa de lectura, su veredicto ("Verdad" o "Mito", con palabra y no solo con color), la explicación y el enlace "Profundizar"; se queda así hasta la siguiente revelación. La afirmación vive en una región `aria-live="polite"`. Hay dos pistas, y las dos nombran el control de atacar: la tecla (sale de `KEY_BINDINGS`) o el botón del pad, elegidos por la misma media query que pinta el pad. Antes de la primera revelación, cómo se ilumina un bug; durante la pausa de lectura, bajo la afirmación, que iluminarlo otra vez adelanta el veredicto. Esta segunda ocupa el sitio que después ocupa el veredicto.
  - **Alto fijo por disposición**, medido para el peor texto (los límites de `CLAIM_LIMITS` más un 30 %): si creciera con el texto, el canvas cambiaría de tamaño en cada revelación. Apilada bajo el canvas mide 132 px, o 96 px con ratón y 1200 px o más de ancho (así se conservan 4× a 1440×900 y 3× a 1366×768); en táctil vertical se queda con todo el alto que sobra entre el canvas y el pad.
  - **En ventanas bajas** (menos de 504 px de alto: un móvil en horizontal) no cabe otra fila bajo el canvas: la zona sube a una franja de 96 px que comparte con el enlace de volver. En táctil horizontal esa franja se queda además con el alto que el canvas no puede usar (lo limita el ancho que dejan las columnas del pad).
  - "Profundizar" abre la lección en otra pestaña (`target="_blank"`, `rel="noopener"`) y la página devuelve el foco al escenario en ese mismo clic: al volver, las teclas son del juego.
- **Bugs con afirmación** (`bugs/`): cada bug patrulla un tramo con una afirmación oculta. Su ciclo es una tabla (`bugStates.ts`), igual que la del héroe: `patrol` → `reveal` (iluminado: congelado, afirmación a la vista) → `dissolved` si era verdad, o `windup` (anuncia su ataque, parpadeando) → `chase` (persigue; tocarlo quita vida) → `defeated` con un golpe de haz mientras persigue. De `reveal` se sale cuando acaba la pausa de lectura, o antes si se ilumina al bug otra vez: los golpes del primer tramo de la pausa (`revealLockMs`) se ignoran y, pasado ese tramo, uno adelanta el veredicto. La pausa de lectura es proporcional al texto: tantos ms por palabra (`revealMsPerWord`), entre un mínimo y un máximo (`revealMinMs`, `revealMaxMs`). Los plazos son datos (`BUG_TUNING`) y los deduce una función pura (`bugTiming.ts`). Qué bug lleva qué afirmación está en los datos de la sala (`rooms/*.ts`: posición, tramo de patrulla e id de la afirmación), sin azar.
- **Quién toca a quién** lo decide `createRoomPlay` con cajas (`engine/boxes.ts`, función pura), no con los callbacks de colisión de Phaser: la caja del haz se calcula con los mismos números con los que se coloca, porque Phaser no mueve un cuerpo hasta el siguiente paso de física. `createRoomPlay` es el único sitio que conoce al héroe, a los bugs y a las escamas; cada pieza es una fábrica que no sabe de las demás ni del bus de eventos.
- **Datos, no código:** las salas (`rooms/*.ts`), los valores de ajuste (`HERO_TUNING`, `BUG_TUNING` y `SCALE_TUNING` en el `config.ts` del cartucho) y las máquinas de estados (`hero/heroStates.ts` y `bugs/bugStates.ts`, transiciones en una tabla) son datos. Las escenas extienden `Phaser.Scene` porque el framework lo exige, pero se dejan delgadas: delegan en fábricas.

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
- **Los colores de las escenas no son tokens de Tailwind.** La ambientación de cada juego vive en constantes de `engine/config.ts` o del cartucho (p. ej. fondo azul-gris de Fundamentos `0x3d4a5c`). Jade/oro se reserva para hub y HUD. Los colores de veredicto de un bug (`bugTrue`, `bugMyth`) son constantes del cartucho con los mismos valores que los semánticos `koatl-pass` y `koatl-fail`; un test unitario comprueba que coinciden.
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
- **Función pura → test unitario; flujo visible → e2e.** Lo que es pura lógica (entran datos, salen datos) se prueba en `tests/unit/`, con sus casos en tabla, todas sus combinaciones y sus bordes exactos. Los e2e se quedan con lo que ve el usuario: flujos, DOM, red, foco y táctil. De una lógica ya cubierta en unitario, en e2e queda un caso representativo, no la tabla entera.
- Cada feature termina con `pnpm build` sin errores, y con `pnpm test:unit` y `pnpm test:e2e` en verde (correr desde `qa-automation-academy-web/`).
- Los tests unitarios usan el mismo runner que los e2e, sin navegador: `playwright.unit.config.ts` (sin `webServer`, un solo proceso, carpeta de salida propia `test-results-unit/` y solo el reporter de lista, para no pisar `test-results/` ni `playwright-report/` de los e2e). `pnpm test:unit` comprueba antes los tipos de `tests/unit/` (su `tsconfig.json`, estricto). Las reglas de código valen también en los tests: casos como datos y sin lógica condicional dentro de un test.
- Las suites corren también en GitHub Actions (`.github/workflows/e2e.yml`): en cada PR que toque `qa-automation-academy-web/**` y en cada push a `main` con ese mismo filtro (así `main` queda verificado tras cada merge y sus cachés sirven a los PR siguientes). Primero los unitarios, antes de bajar Chromium; después la suite e2e, que deja el informe HTML como artefacto, y el humo en modo desarrollo (`scripts/koatl-dev-smoke.mjs`): la suite prueba el build de producción, donde React StrictMode no monta dos veces.
- Los tests Playwright de `/koatl` se escriben con intención didáctica: servirán como material del cartucho Gradius.
- `tests/e2e/koatl.spec.ts` incluye un guardián de bundle (ni Phaser ni las fuentes de Koatl se piden en `/` ni en `/docs`; Phaser sí en `/koatl/:id` y las fuentes sí en `/koatl`) y un ida y vuelta hub ↔ cartucho que comprueba un solo canvas y cero `pageerror`. No deben depender del hash del chunk.
- La suite corre siempre contra un build recién hecho: el `webServer` de Playwright ejecuta `pnpm build && pnpm preview` y no reutiliza un servidor ya abierto (el puerto 4173 debe estar libre).
- Los tests del juego leen el puente de estado (`data-*`), nunca píxeles, y comparan en tiempo de juego (`data-hero-state-since`) contra los datos de ajuste que importan de `src/`. Los estados que duran poco se graban con un `MutationObserver` dentro de la página. Sin `waitForTimeout`: para probar que algo NO pasa se usa un salto en el sitio como reloj del juego.
- Los flujos con bugs van a buscar un bug concreto: la asignación de afirmaciones es fija y los tests importan los datos de la sala. Como el bug patrulla, el test ataca hasta acertar (`expect.poll` con el ataque dentro) en vez de calcular el cuadro. Los plazos (pausa de lectura, anuncio, invulnerabilidad) se comparan con `data-bug-state-since` y `data-hero-state-since` contra los datos de ajuste, y los textos esperados salen de `content/` y de `t()`, no de frases copiadas en el test. La pausa de lectura esperada se calcula en el test con la misma función y los mismos datos que el juego (`revealPauseMs` sobre las palabras del texto).
- La zona de texto se prueba en tres ventanas (393×851, 1440×900 y 851×393) y en cada momento (pista inicial, pausa de lectura, verdad y mito), con su peor caso: los textos alargados hasta sus límites más un 30 %, y después restaurados para seguir jugando. El test comprueba que nada se recorta, que la zona no tapa el canvas y que los textos no se enciman, y deja capturas en el informe. Para medir algo que dura unos segundos de juego (la pausa de lectura) se detiene el juego con el evento `blur`: su reloj se para y la pausa con él.
- Los datos también se prueban en unitario: cada afirmación tiene sus dos textos dentro de los límites y una lección que existe en la navegación de docs; cada bug de la sala camina sobre un sólido, lleva una afirmación que existe y está en un sólido al que el héroe llega saltando desde donde aparece (una cadena de alturas, con lo que el motor sube de verdad: 41 px con el ajuste de hoy, no los 43.6 de la fórmula v²/2g); y ningún par de bugs cabe en un mismo haz.
- El pad se prueba en el proyecto `mobile-chrome` con dedos por CDP (`Input.dispatchTouchEvent`): en `touchStart`/`touchMove` la lista son todos los dedos en pantalla; en `touchEnd`, solo los que se levantan. El foco se simula con `window.dispatchEvent(new Event("blur"))`.
- Los estados del estante se prueban sembrando `localStorage` con `addInitScript`; las cadenas largas, alargando los textos un 30 % en el DOM (pseudo-localización) a 393 y 1440 px.
- Saltos de layout: un test retiene las imágenes con `page.route` y comprueba que las tarjetas miden lo mismo antes y después de que lleguen.

## Comandos (desde qa-automation-academy-web/)

- `pnpm dev` — servidor Vite en :5173
- `pnpm build` — `tsc -b && vite build`
- `pnpm test:unit` — tests unitarios (Playwright sin navegador; unos segundos)
- `pnpm test:e2e` — Playwright, contra un build recién hecho
- `node scripts/koatl-dev-smoke.mjs` — humo del juego con `vite dev` (StrictMode): un solo canvas, un solo juego vivo, nada pegado al salir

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
- 2026-11-30 — El mínimo de 11 px vale para todo el texto del hub, no solo la tarjeta: etiquetas, nombres de logro y número del anillo. Si no cabe, crece el elemento. Lo vigila un test que recorre los nodos de texto visibles.
- 2026-12-01 — El anillo del hub muestra el número y, en una segunda línea, el signo "%"; mide 56 px para que quepan "100" y "%" a 11 px (sustituye a los 52 px de la fase 2, que solo alojaban el número).
- 2026-11-30 — Estante en móvil: pila vertical, una tarjeta por fila a ancho completo. Sin carrusel: todos los cartuchos se alcanzan con el scroll de la página.
- 2026-11-30 — Los estilos del hub van en `src/koatl/hub/hub.css` (clases `k-*` con tokens vía `theme()`), no en utilidades de Tailwind.
- 2026-11-30 — La franja de texto de la etiqueta tiene tope del 50 % de la ventana: siempre se ve al menos la mitad del arte.
- 2026-11-30 — Los juegos comerciales que sirven de referencia de género no se nombran en la interfaz, en ids ni en rutas.
- 2026-11-30 — Fuentes de Koatl por `<link>` a Google Fonts desde `KoatlFonts`, sin dependencias y con `display=swap`.
- 2026-11-30 — Progreso: un solo tipo (`CartridgeProgress`), clave `koatl:progress:v1`, forma `{ cartridges: { [id]: { completedRooms, scales, completed } } }`. Estado del estante: bloqueado → completado → en progreso → disponible.
- 2026-11-30 — El anillo del hub mide cartuchos completados sobre el total.
- 2026-12-01 — `defineCartridge({ id, scenes })` es la única forma de declarar un cartucho; no hay juego guardado en variables de módulo.
- 2026-12-01 — Contrato de entrada por acciones: las entidades leen `left`, `right`, `jump` y `attack` de una foto por cuadro; teclas con alias (flechas y WASD, Espacio/↑/W, J/X).
- 2026-12-01 — Con el foco en un campo editable o en un control interactivo (`button`, `a`, `select`, `summary`), las teclas mapeadas son del control: Espacio y Enter siguen activando botones y enlaces.
- 2026-12-01 — Puente de estado por `data-*`, escrito por ref y solo cuando cambia el valor. Incluye el instante de juego en que se entró al estado (`data-hero-state-since`) para que los tests comparen en tiempo de juego, no real.
- 2026-12-01 — El bus de eventos vive en `engine/events.ts`, no en `save/`; `save/` será un suscriptor más.
- 2026-12-01 — Orientación libre con disposición por orientación; no se fuerza ni se bloquea ninguna.
- 2026-12-01 — La zona de texto pedagógico va también en escritorio, bajo el canvas. La escala entera se calcula sobre lo que queda: 4× a 1440×900 y 3× a 1366×768 de ventana. (La parte "donde quepa, con 96 px de alto mínimo" quedó sustituida ese mismo día: ver "se ve en todas las disposiciones", más abajo.)
- 2026-12-01 — Pad táctil: la dirección es una sola zona (la acción sale de la posición del dedo respecto al centro, así que deslizar cambia de sentido); saltar y atacar son botones independientes. Con más de un dedo en la zona manda el que llegó primero; al levantarlo, toma el mando el siguiente.
- 2026-12-01 — La escala entera se mide en píxeles físicos: el factor CSS por `devicePixelRatio` debe ser entero y se elige el mayor que quepa; si queda por debajo del 85 % de lo que daría FIT, se usa FIT. Sustituye a la regla anterior de "2× o más". (Desde ese mismo día solo vale para pantallas de densidad menor que 2: ver "pantallas densas", más abajo.)
- 2026-12-01 — El escenario es enfocable y tiene el foco mientras se juega: lo recibe al quedar listo y lo recupera al pulsar el canvas. La regla de teclas no cambia: con el foco en un control interactivo, las teclas son del control.
- 2026-12-01 — La verificación e2e vive en GitHub Actions, no en la máquina de quien abre el PR. Coyote time y buffer de salto se probarán en una capa de tests unitarios aparte, no en e2e.
- 2026-12-01 — Las escenas extienden `Phaser.Scene` (lo exige el framework) y se dejan delgadas; todo lo demás va por composición.
- 2026-12-01 — Sensación del héroe: control en el aire, salto más corto al soltar pronto, coyote time y buffer de salto (90 ms cada uno), un salto y un ataque por pulsación; el ataque en el suelo planta al héroe y en el aire conserva el impulso. Todos los valores son datos (`HERO_TUNING`).
- 2026-12-01 — Capa de tests unitarios con el runner de Playwright sin navegador (`pnpm test:unit`), sin dependencias nuevas. Para que `i18n/index.ts` cargue en Node, importa `es.json` con el atributo estándar `with { type: "json" }`. Vitest quedó descartado: sus versiones 4 y 5 piden Vite 6 o superior y el sitio usa Vite 5.
- 2026-12-01 — Reparto de tests: función pura → test unitario; flujo visible → e2e. Cada feature termina con `pnpm test:unit` y `pnpm test:e2e` en verde.
- 2026-12-01 — "Ataque gana a salto en el mismo cuadro" se queda: si se piden los dos a la vez, el héroe ataca y ese salto no sale.
- 2026-12-01 — La regla de escala no se toca hasta la fase de arte. (El instructor la reabrió a propósito ese mismo día para una sola excepción, la de las pantallas densas; lo demás sigue cerrado hasta la fase de arte.)
- 2026-12-01 — La línea de foco del escenario se queda como está: fina, sobre el canvas, con `:focus-visible` (también se ve en la carga inicial).
- 2026-12-01 — Tras una pausa, una entrada que sigue mantenida no se reanuda sola: hay que soltar y volver a pulsar, en teclado y en pad.
- 2026-12-01 — `main` se verifica en Actions después de cada merge (disparador `push`, mismo filtro de rutas que los PR).
- 2026-12-01 — El contenido pedagógico lo aprueba el instructor antes de implementarse: primero la lista (texto, veredicto, explicación y lección), después el código. La sala de Fundamentos lleva las ocho afirmaciones aprobadas ese día, con asignación fija a sus bugs y en el orden aprobado.
- 2026-12-01 — Pausa de lectura al revelar: el bug iluminado se congela con su afirmación a la vista, y solo después aparece el veredicto. Se congela solo ese bug; el héroe y los demás siguen. Una revelación a la vez: mientras un bug está en su pausa, el haz no revela a otro. (Cuánto dura la pausa y qué pasa con los golpes al bug en pausa cambió ese mismo día: ver "proporcional al texto" y "se puede adelantar", más abajo.)
- 2026-12-01 — Un mito es invulnerable mientras anuncia su ataque y vulnerable mientras persigue. Es un dato (`vulnerableDuringWindup`) para poder invertirlo después de jugarlo.
- 2026-12-01 — Toda afirmación resuelta suelta una escama, sea verdad (se disuelve) o mito (derrotado): el máximo de la sala es una por afirmación.
- 2026-12-01 — Vida mínima, sin HUD: puntos de vida como dato; tocar a un bug hostil quita uno, empuja al héroe y lo deja invulnerable un momento. A cero, el héroe reaparece al inicio, los bugs vuelven y las escamas de la sala se ponen a cero (si no, se acumularían muriendo a propósito). El marcador es una línea provisional en la zona de texto, hasta la fase de HUD. Nada se guarda todavía.
- 2026-12-01 — La zona de texto se ve en todas las disposiciones y tiene alto fijo en cada una. En ventanas bajas sube a una franja arriba, junto al enlace de volver, en vez de ocultarse. Nunca es una capa sobre el canvas.
- 2026-12-01 — "Profundizar" abre la lección en otra pestaña con `rel="noopener"` y devuelve el foco al escenario.
- 2026-12-01 — La pista inicial nombra el control según el dispositivo (la tecla de atacar o el botón del pad), elegido por media query en CSS y no por JavaScript.
- 2026-12-01 — Pantallas densas: con `devicePixelRatio` de 2 o más, el canvas se ajusta siempre a su caja, sin buscar la escala entera. El umbral es un dato (`FIT_FROM_PIXEL_RATIO`). El instructor reabrió a propósito la regla de escala para esto: en un móvil, la escala entera dejaba sin usar hasta una quinta parte del ancho por una diferencia que a esa densidad no se ve. Alcanza también a los portátiles de alta densidad y a un zoom del navegador del 200 % o más (el zoom multiplica `devicePixelRatio`).
- 2026-12-01 — La pausa de lectura es proporcional al texto: 350 ms por cada palabra de la afirmación, con un mínimo de 3000 ms y un máximo de 6000. Los tres valores son datos (`BUG_TUNING`) y la cuenta, una función pura (`revealPauseMs`). Sustituye a la pausa fija de 3000 ms.
- 2026-12-01 — La pausa de lectura se puede adelantar: durante su primer segundo (`revealLockMs`) los golpes al bug en pausa se siguen ignorando; después, un golpe de haz muestra el veredicto en el acto. Para un mito, eso lo lleva al anuncio de su ataque, donde sigue siendo invulnerable. Sustituye a "los golpes al que está en pausa se ignoran".
- 2026-12-01 — Durante la pausa de lectura, la zona de texto dice que iluminar al bug otra vez muestra el veredicto, nombrando el control según el dispositivo, igual que la pista inicial.
- 2026-12-01 — Una sala se comprueba como dato, sin jugarla: cada bug tiene que estar en un sólido al que el héroe llegue saltando, con la altura de salto que sale de `HERO_TUNING`.

## Límites conocidos

- El pad táctil solo se ha probado en Chromium con emulación táctil (dedos por CDP). En Safari de iPhone quedan por probar a mano: `-webkit-touch-callout`, la lupa y la selección al mantener el dedo, el gesto de retroceso desde el borde izquierdo (la zona de dirección vive ahí), la captura del puntero al salirse del control, las zonas seguras y `100dvh` con la barra del navegador.
- Con el juego en pausa por pérdida de foco, Phaser no vuelve a medir su contenedor por su cuenta; sí lo hace al redimensionar la ventana o girar el dispositivo.
- Por debajo de densidad 2 sigue mandando la escala entera en píxeles físicos, y con una densidad fraccionaria el canvas puede no llegar de borde a borde: en un móvil de 412 px de ancho y densidad 1.75, en vertical, ocuparía 366 px. A los móviles de densidad 2 o más ya no les pasa (a 393×851 con densidad 2.75 el canvas ocupa los 393 px de ancho; con la escala entera ocupaba 349).
- En una pantalla densa los píxeles lógicos no miden todos lo mismo: a 851×393 con densidad 2.75 tocan a 4.54 píxeles físicos, así que unos miden 4 y otros 5. Es el precio aceptado de ajustar siempre a la caja; con placeholders de rectángulos no se nota. Se vuelve a mirar en la fase de arte, con pixel-art de verdad en pantalla.
- Con una acción ya sostenida, una segunda tecla alias de esa misma acción no cuenta como pulsación nueva: con Espacio mantenido, pulsar ↑ no pide otro salto. Arreglarlo cambia la semántica de la entrada (cada tecla nueva contaría como pulsación) y eso es una decisión de gameplay. El comportamiento actual lo fija un caso de `tests/unit/koatl/actionState.spec.ts`.
- El juego nace siempre como "con foco y visible", sin consultar el estado real del documento. Hoy no tiene efecto visible: en una pestaña oculta el navegador no entrega cuadros, y sin foco no llegan teclas que puedan quedarse pegadas. Corregirlo haría que el juego pudiera nacer en pausa sin ningún indicador en pantalla, así que se revisa con la fase de HUD.
- En un móvil en horizontal el canvas es más pequeño que antes de existir la franja de texto. Medido a 851×393 con densidad 2.75: la franja deja una caja de 579×297 y el canvas, ajustado a ella, mide 528×297 px (antes de la franja, 579×326).
- La comprobación de alcance de una sala (`roomData.spec`) solo mira alturas: desde el sólido donde aparece el héroe, cada sólido queda como mucho un salto por encima de otro ya alcanzado. No comprueba que las plataformas estén lo bastante cerca en horizontal ni que no haya un techo que estorbe el salto. Da por hecho el paso fijo de 60 por segundo de Arcade Physics.
- Invertir `vulnerableDuringWindup` tiene hoy una consecuencia más: el haz que adelanta el veredicto de un mito sigue encendido un momento, así que lo derrotaría nada más empezar el anuncio. Adelantar y derrotar serían un solo golpe.
- La zona de texto del juego está medida, con su peor texto, en tres ventanas: 393×851, 1440×900 y 851×393. Fuera de ellas no hay medida: en una ventana de escritorio de menos de unos 530 px de ancho, o en un móvil de menos de 360 px, el peor texto (límites más un 30 %) puede no caber en su alto fijo y quedaría recortado. Los textos reales en español son más cortos que ese peor caso. Se vuelve a medir con los textos reales de `en` y `pt-BR` en la fase de i18n.
- Una escama queda donde pisaba el bug que la suelta, sin física. Si un mito cae derrotado mientras baja de una plataforma, su escama queda en el aire a esa altura: se alcanza saltando.
- Abrir "Profundizar" con el botón central o con Ctrl+clic no pasa por `click`: la lección se abre igual, pero el foco se queda en el enlace hasta que se pulse el canvas.
- Los textos nuevos de `es.json` (zona de texto y afirmaciones) no se pintan con Michroma ni Inter, así que `scripts/koatl-font-fallbacks.mjs` no se volvió a correr con ellos. Ese script lee todo `es.json`: la próxima vez que se corra, sus medidas pueden moverse un poco.
- Por debajo de 393 px de ancho, las cadenas un 30 % más largas no caben en la franja de texto de la tarjeta (pasa del tope del 50 %). Los textos reales en español sí caben hasta 320 px. Se vuelve a medir con los textos reales de `en` y `pt-BR` en la fase de i18n.
