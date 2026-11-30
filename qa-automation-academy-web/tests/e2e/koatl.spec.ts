import { test, expect, type Page } from "@playwright/test";

// Koatl es la capa gamificada de la academia. Su motor (Phaser) pesa ~1.7 MB,
// así que vive en un chunk propio que solo debe bajar al abrir un cartucho.
//
// vite.config.ts le da nombre estable con manualChunks: assets/phaser-<hash>.js.
// El patrón ignora el hash a propósito, porque cambia en cada build.
const PHASER_CHUNK = /\/assets\/phaser-[\w-]+\.js$/;

/** Anota cada petición que la página haga al chunk de Phaser. */
function trackPhaserRequests(page: Page): string[] {
  const requested: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (PHASER_CHUNK.test(pathname)) requested.push(pathname);
  });
  return requested;
}

/** Anota las excepciones de JavaScript que nadie capturó en la página. */
function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test.describe("Koatl — hub", () => {
  test("muestra el título y una tarjeta por cartucho", async ({ page }) => {
    await page.goto("/koatl");

    await expect(
      page.getByRole("heading", { level: 1, name: "KOATL" })
    ).toBeVisible();

    const shelf = page.getByRole("list", { name: "Estante de cartuchos" });
    await expect(shelf.getByRole("listitem")).toHaveCount(2);

    // Cartucho disponible: es un enlace a su juego.
    const fundamentos = shelf.getByRole("link", { name: /Fundamentos/ });
    await expect(fundamentos).toHaveAttribute("href", "/koatl/fundamentos");
    await expect(fundamentos).toContainText(
      "Bases del testing · preparación CTFL v4"
    );

    // Cartucho bloqueado: se ve, pero no es un enlace.
    const fortaleza = shelf
      .getByRole("listitem")
      .filter({ hasText: "Fortaleza" });
    await expect(fortaleza).toContainText("Bloqueado");
    await expect(fortaleza.getByRole("link")).toHaveCount(0);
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

test.describe("Koatl — guardián de bundle", () => {
  test("Phaser no se descarga en Home, docs ni en el hub", async ({ page }) => {
    const requested = trackPhaserRequests(page);

    for (const path of ["/", "/docs/setup/overview", "/koatl"]) {
      // networkidle: espera a que terminen también los chunks lazy de la ruta.
      await page.goto(path, { waitUntil: "networkidle" });

      expect(requested, `Phaser se pidió en ${path}`).toEqual([]);
      // Tampoco debe quedar precargado con <link rel="modulepreload">.
      await expect(
        page.locator('link[rel="modulepreload"][href*="phaser"]'),
        `Phaser se precargó en ${path}`
      ).toHaveCount(0);
    }
  });

  // Control positivo. Sin él, el test anterior pasaría también con un patrón
  // mal escrito o contra `pnpm dev`, donde no existe assets/phaser-<hash>.js.
  // Por eso esta suite corre contra el build (`pnpm preview` sobre dist/).
  test("Phaser sí se descarga al abrir un cartucho", async ({ page }) => {
    const requested = trackPhaserRequests(page);

    await page.goto("/koatl/fundamentos");
    await expect(page.locator("canvas")).toBeVisible();

    expect(requested.length).toBeGreaterThan(0);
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
    const fundamentos = page.getByRole("link", { name: /Fundamentos/ });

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
