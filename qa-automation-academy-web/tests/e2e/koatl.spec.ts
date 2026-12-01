import { test, expect, type Locator, type Page } from "@playwright/test";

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

  test("un cartucho bloqueado sigue bloqueado aunque tenga progreso", async ({
    page,
  }) => {
    await seedProgress(page, { cartridges: { fortaleza: COMPLETED } });
    await page.goto("/koatl");

    const fortaleza = cardOf(page, "Fortaleza");
    await expect(fortaleza).toContainText("Bloqueado");
    await expect(fortaleza.getByRole("link")).toHaveCount(0);
  });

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
  const BROKEN_VALUES = [
    { title: "no es JSON", raw: "{esto no es json" },
    { title: "JSON con otra forma", raw: JSON.stringify({ cartridges: 7 }) },
    {
      title: "campos de tipo incorrecto",
      raw: JSON.stringify({
        cartridges: { fundamentos: { ...COMPLETED, completed: "sí" } },
      }),
    },
  ];

  for (const broken of BROKEN_VALUES) {
    test(`progreso inválido (${broken.title}) se ignora`, async ({ page }) => {
      const errors = trackPageErrors(page);
      await seedStorage(page, broken.raw);
      await page.goto("/koatl");

      await expect(
        shelfOf(page).getByRole("link", { name: /Fundamentos/ }),
      ).toHaveAttribute("data-state", "available");
      expect(errors).toEqual([]);
    });
  }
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
    await fundamentos.click();
    await expect(page).toHaveURL(/\/koatl\/fundamentos$/);
    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveCount(1);
    // Resolución lógica del juego: 320×180 (Scale.FIT lo escala por CSS).
    await expect(canvas).toHaveAttribute("width", "320");
    await expect(canvas).toHaveAttribute("height", "180");

    // Vuelta: al salir, el juego se destruye y su canvas desaparece.
    await page.goBack();
    await expect(page).toHaveURL(/\/koatl$/);
    await expect(canvas).toHaveCount(0);

    // Segunda ida: se monta un juego nuevo, no se acumula con el anterior.
    await fundamentos.click();
    await expect(page).toHaveURL(/\/koatl\/fundamentos$/);
    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveCount(1);

    expect(errors).toEqual([]);
  });
});
