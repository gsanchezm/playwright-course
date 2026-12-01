import { test, expect } from "@playwright/test";
import {
  interpolate,
  t,
  tCount,
  tParams,
  type MessageParams,
} from "@/koatl/i18n";
import es from "@/koatl/i18n/es.json" with { type: "json" };

// Textos de Koatl (i18n/index.ts). interpolate y tCount son funciones puras:
// reciben una plantilla o una cantidad y devuelven el texto.
//
// Los casos de tCount no copian frases de es.json: comparan contra la plantilla
// real. Así el test comprueba QUÉ forma se elige (singular o plural), y cambiar
// una redacción no lo rompe.

test.describe("i18n — huecos de una plantilla", () => {
  type InterpolateCase = {
    readonly title: string;
    readonly template: string;
    readonly params: MessageParams;
    readonly expected: string;
  };

  const CASES: readonly InterpolateCase[] = [
    { title: "sin huecos, el texto sale igual", template: "Estante", params: {}, expected: "Estante" },
    { title: "un hueco se sustituye por su valor", template: "Hola, {name}", params: { name: "Ada" }, expected: "Hola, Ada" },
    { title: "un número se escribe como texto", template: "Nivel {level} de {max}", params: { level: 1, max: 5 }, expected: "Nivel 1 de 5" },
    // El cero es un valor, no "falta el valor".
    { title: "el cero también se escribe", template: "{count} completados", params: { count: 0 }, expected: "0 completados" },
    { title: "el mismo hueco dos veces se rellena las dos", template: "{n} de {n}", params: { n: 2 }, expected: "2 de 2" },
    { title: "un hueco sin valor se deja tal cual", template: "Hola, {name}", params: {}, expected: "Hola, {name}" },
    { title: "un valor que nadie pide se ignora", template: "Estante", params: { count: 3 }, expected: "Estante" },
    { title: "unas llaves vacías no son un hueco", template: "Objeto {}", params: { count: 3 }, expected: "Objeto {}" },
    // Todo objeto hereda propiedades como toString: no son valores que alguien
    // haya pasado, así que el hueco se queda sin rellenar.
    { title: "un hueco con nombre de propiedad heredada no se rellena solo", template: "Valor: {toString}", params: {}, expected: "Valor: {toString}" },
  ];

  for (const testCase of CASES) {
    test(testCase.title, () => {
      expect(interpolate(testCase.template, testCase.params)).toBe(
        testCase.expected,
      );
    });
  }
});

test.describe("i18n — singular y plural", () => {
  // En español solo el 1 es singular: el 0 y todo lo demás van en plural.
  const CASES = [
    { title: "0 → plural", count: 0, form: "other" },
    { title: "1 → singular", count: 1, form: "one" },
    { title: "2 → plural", count: 2, form: "other" },
    { title: "21 → plural", count: 21, form: "other" },
  ] as const;

  for (const testCase of CASES) {
    test(testCase.title, () => {
      const template = es[`hub.shelf.count.cartridges.${testCase.form}`];

      expect(tCount("hub.shelf.count.cartridges", testCase.count)).toBe(
        interpolate(template, { count: testCase.count }),
      );
    });
  }

  test("el singular y el plural de un mismo mensaje son textos distintos", () => {
    // Si esto fallara, los casos de arriba pasarían eligiendo siempre la misma forma.
    expect(es["hub.shelf.count.cartridges.one"]).not.toBe(
      es["hub.shelf.count.cartridges.other"],
    );
  });
});

test.describe("i18n — búsqueda de un mensaje", () => {
  test("t() devuelve el texto de es.json", () => {
    expect(t("hub.intro.title")).toBe(es["hub.intro.title"]);
  });

  // en.json y pt-BR.json llegan en la fase de i18n: hasta entonces, español.
  for (const lang of ["en", "pt-BR"] as const) {
    test(`un idioma sin textos todavía (${lang}) cae a español`, () => {
      expect(t("hub.intro.title", lang)).toBe(es["hub.intro.title"]);
    });
  }

  test("tParams busca el mensaje y rellena sus huecos", () => {
    expect(tParams("hub.level", { level: 2, max: 5 })).toBe(
      interpolate(es["hub.level"], { level: 2, max: 5 }),
    );
  });
});
