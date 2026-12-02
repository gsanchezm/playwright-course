import { test, expect } from "@playwright/test";
import { findClaim } from "@/koatl/content";
import { CLAIM_LIMITS, type Verdict } from "@/koatl/content/claims";
import { PRINCIPLE_CLAIMS } from "@/koatl/content/fundamentos/principles";
import { t } from "@/koatl/i18n";
import { docsNav } from "@/data/docsNav";

// Contenido pedagógico de la sala de Fundamentos (content/): las afirmaciones
// que llevan los bugs. Son datos, y los datos también se prueban: un texto que
// no cabe en su caja o un enlace a una lección que no existe no los detecta el
// compilador, pero sí estas filas.
//
// Los límites de longitud (CLAIM_LIMITS) existen por la traducción: una frase
// en inglés o portugués puede salir hasta un 30 % más larga, y la zona de texto
// está medida para eso. Se cuentan caracteres, no bytes: [...texto].length.

/** Todas las rutas que la barra lateral de /docs sabe abrir. */
const LESSON_PATHS = docsNav.flatMap((section) =>
  section.items.map((item) => `/docs/${section.id}/${item.slug}`),
);

// El juego no nombra a ningún organismo certificador: la fuente es una guía de
// estudio no oficial.
const FORBIDDEN_NAMES = /istqb|ctfl/i;

const lengthOf = (text: string) => [...text].length;

test.describe("Afirmaciones — cada una está completa", () => {
  for (const claim of PRINCIPLE_CLAIMS) {
    test(`${claim.id}: tiene texto y cabe en ${CLAIM_LIMITS.textMaxLength} caracteres`, () => {
      const length = lengthOf(t(claim.textKey));

      expect(length).toBeGreaterThan(0);
      expect(length).toBeLessThanOrEqual(CLAIM_LIMITS.textMaxLength);
    });

    test(`${claim.id}: tiene explicación y cabe en ${CLAIM_LIMITS.explanationMaxLength} caracteres`, () => {
      const length = lengthOf(t(claim.explanationKey));

      expect(length).toBeGreaterThan(0);
      expect(length).toBeLessThanOrEqual(CLAIM_LIMITS.explanationMaxLength);
    });

    test(`${claim.id}: su lección existe en la navegación de docs`, () => {
      expect(LESSON_PATHS).toContain(claim.lessonPath);
    });

    test(`${claim.id}: ni el texto ni la explicación nombran a un organismo certificador`, () => {
      expect(t(claim.textKey)).not.toMatch(FORBIDDEN_NAMES);
      expect(t(claim.explanationKey)).not.toMatch(FORBIDDEN_NAMES);
    });

    test(`${claim.id}: se encuentra por su id`, () => {
      expect(findClaim(claim.id)).toBe(claim);
    });
  }
});

test.describe("Afirmaciones — el conjunto de la sala", () => {
  const verdictsOf = (verdict: Verdict) =>
    PRINCIPLE_CLAIMS.filter((claim) => claim.verdict === verdict);

  test("son entre 6 y 8", () => {
    expect(PRINCIPLE_CLAIMS.length).toBeGreaterThanOrEqual(6);
    expect(PRINCIPLE_CLAIMS.length).toBeLessThanOrEqual(8);
  });

  test("ningún id se repite", () => {
    const ids = PRINCIPLE_CLAIMS.map((claim) => claim.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  test("ningún texto se repite", () => {
    const texts = PRINCIPLE_CLAIMS.map((claim) => t(claim.textKey));

    expect(new Set(texts).size).toBe(texts.length);
  });

  // Si todas fueran verdad (o todas mito), iluminar un bug no enseñaría nada:
  // bastaría con aprenderse una sola respuesta.
  test("mezcla verdades y mitos", () => {
    expect(verdictsOf("true").length).toBeGreaterThan(0);
    expect(verdictsOf("myth").length).toBeGreaterThan(0);
  });

  test("un id que no existe no devuelve ninguna afirmación", () => {
    expect(findClaim("no-such-claim")).toBeUndefined();
  });
});

test.describe("Afirmaciones — los límites son datos", () => {
  // Los límites que pidió el instructor. Si alguien los sube para que quepa un
  // texto más largo, este test lo hace visible: la zona de texto de la página
  // está medida para estos números más un 30 %.
  test("90 caracteres para la afirmación y 120 para la explicación", () => {
    expect(CLAIM_LIMITS).toEqual({
      textMaxLength: 90,
      explanationMaxLength: 120,
    });
  });
});
