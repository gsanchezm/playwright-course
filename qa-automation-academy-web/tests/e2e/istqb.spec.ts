import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { docsNav } from "../../src/data/docsNav";

const SECTION = "istqb";
const COURSE_TITLE = "ISTQB Foundation Level v4";

const contentDir = fileURLToPath(
  new URL(`../../src/content/${SECTION}/`, import.meta.url)
);
const section = docsNav.find((s) => s.id === SECTION);
const slugs = section?.items.map((i) => i.slug) ?? [];
const files = readdirSync(contentDir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, ""));

test.describe("ISTQB — contenido", () => {
  test("cada lección registrada tiene su archivo, y cada archivo está registrado", () => {
    expect(section, "falta la sección istqb en docsNav").toBeDefined();
    expect(slugs.length).toBeGreaterThan(0);
    // Sin duplicados: un slug repetido deja una lección inalcanzable.
    expect(new Set(slugs).size).toBe(slugs.length);
    expect([...slugs].sort()).toEqual([...files].sort());
  });

  test("los enlaces internos apuntan a lecciones que existen", () => {
    const known = new Set(
      docsNav.flatMap((s) => s.items.map((i) => `/docs/${s.id}/${i.slug}`))
    );
    const broken: string[] = [];
    for (const file of files) {
      const md = readFileSync(`${contentDir}${file}.md`, "utf8");
      for (const match of md.matchAll(/\]\((\/docs\/[^)\s#]+)/g)) {
        if (!known.has(match[1])) broken.push(`${file}.md → ${match[1]}`);
      }
    }
    expect(broken).toEqual([]);
  });
});

test.describe("ISTQB — navegación", () => {
  test("todas las lecciones registradas renderizan su contenido", async ({
    page,
  }) => {
    test.slow();
    for (const slug of slugs) {
      await test.step(slug, async () => {
        await page.goto(`/docs/${SECTION}/${slug}`);
        await expect(
          page.locator("article").getByRole("heading", { level: 1 })
        ).toBeVisible();
        await expect(page.getByText("Contenido en desarrollo")).toHaveCount(0);
      });
    }
  });

  test("la raíz del curso redirige a la primera lección", async ({ page }) => {
    await page.goto(`/docs/${SECTION}`);
    await expect(page).toHaveURL(new RegExp(`/docs/${SECTION}/${slugs[0]}$`));
    await expect(
      page.locator("article").getByRole("heading", { level: 1 })
    ).toBeVisible();
  });

  test("Cursos: el filtro Certificación deja solo el curso de ISTQB", async ({
    page,
  }) => {
    await page.goto("/cursos");

    const card = page
      .getByRole("link")
      .filter({ has: page.getByRole("heading", { name: COURSE_TITLE }) });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute(
      "href",
      `/docs/${SECTION}/${slugs[0]}`
    );

    await page.getByRole("button", { name: "Certificación" }).click();
    await expect(card).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 3, name: "Regex para QA" })
    ).toHaveCount(0);
  });

  test("Home: el curso aparece entre los destacados", async ({ page }) => {
    await page.goto("/");
    await expect(
      page
        .locator("#empieza")
        .getByRole("heading", { level: 3, name: COURSE_TITLE })
    ).toBeVisible();
  });
});
