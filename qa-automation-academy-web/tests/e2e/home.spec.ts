import { test, expect, type ConsoleMessage } from "@playwright/test";

test.describe("Home — smoke", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("hero: headline, CTAs y ventana de código visibles", async ({ page }) => {
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeVisible();
    await expect(h1).toContainText("Aprende QA escribiendo");
    await expect(h1).toContainText("código de verdad");

    const exploreCta = page.getByRole("link", { name: "Explorar cursos" });
    await expect(exploreCta).toBeVisible();
    await expect(exploreCta).toHaveAttribute("href", "/cursos");

    const lessonCta = page.getByRole("link", { name: "Ver una lección" });
    await expect(lessonCta).toBeVisible();
    await expect(lessonCta).toHaveAttribute("href", "/leccion");

    await expect(
      page.getByRole("img", {
        name: "Ejemplo de un test de Playwright que pasa",
      })
    ).toBeVisible();
  });

  test("header: la navegación lleva a Cursos", async ({ page, isMobile }) => {
    // En desktop la navegación está a la vista; en móvil vive tras el botón de menú.
    let nav = page.getByRole("navigation", { name: "Navegación principal" });
    if (isMobile) {
      await page.getByRole("button", { name: "Abrir menú" }).click();
      nav = page.getByRole("navigation", { name: "Navegación móvil" });
    }

    await expect(nav.getByRole("link", { name: "Inicio" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Lección demo" })).toBeVisible();

    await nav.getByRole("link", { name: "Cursos", exact: true }).click();
    await expect(page).toHaveURL(/\/cursos$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Explora los cursos" })
    ).toBeVisible();
  });

  test("tecnologías: cuatro tarjetas que enlazan a su curso", async ({
    page,
  }) => {
    const strip = page.getByRole("region", { name: "Tecnologías" });
    await expect(strip).toBeVisible();

    for (const name of ["Regex", "TypeScript", "Git & GitHub", "Playwright"]) {
      await expect(
        strip.getByRole("heading", { level: 3, name, exact: true })
      ).toBeVisible();
    }

    const links = strip.getByRole("link");
    await expect(links).toHaveCount(4);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("href", /^\/docs\//);
    }
  });

  test("cómo funciona: heading y tres pasos", async ({ page }) => {
    const section = page.locator("#como-funciona");
    await expect(
      section.getByRole("heading", {
        level: 2,
        name: "Aprender haciendo, en tres pasos.",
      })
    ).toBeVisible();

    await expect(section.getByRole("heading", { level: 3 })).toHaveText([
      "Elige una ruta",
      "Resuelve ejercicios reales",
      "Domina con práctica",
    ]);
  });

  test("empieza por aquí: tres cursos destacados y enlace al catálogo", async ({
    page,
  }) => {
    const section = page.locator("#empieza");
    await expect(
      section.getByRole("heading", {
        level: 2,
        name: "Cursos para dar tu primer paso.",
      })
    ).toBeVisible();

    // Cada tarjeta de curso es un enlace a su primera lección.
    const cards = section.locator('a[href^="/docs/"]');
    await expect(cards).toHaveCount(3);
    await expect(
      cards.first().getByRole("heading", { level: 3 })
    ).toHaveText("Setup del entorno");

    await expect(
      section.getByRole("link", { name: "Ver todos los cursos" })
    ).toHaveAttribute("href", "/cursos");
  });

  test("cta final: heading y enlace al Setup", async ({ page }) => {
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: "¿List@ para escribir tu primer test?",
      })
    ).toBeVisible();

    await expect(
      page.getByRole("link", { name: "Empezar gratis" })
    ).toHaveAttribute("href", "/docs/setup");
  });

  test("consola limpia: sin pageerror ni console.error críticos", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg: ConsoleMessage) => {
      if (msg.type() === "error") {
        const text = msg.text();
        // Ignora errores de recursos opcionales (favicon, etc)
        if (/favicon|Failed to load resource/i.test(text)) return;
        errors.push(`console.error: ${text}`);
      }
    });

    await page.goto("/", { waitUntil: "networkidle" });
    // Recorre la página para forzar el render de todas las secciones.
    await page.locator("#empieza").scrollIntoViewIfNeeded();

    expect(errors).toEqual([]);
  });
});
