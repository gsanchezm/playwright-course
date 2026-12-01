// Afirmaciones de la sala de Fundamentos: los principios de la prueba.
//
// Contenido aprobado por el instructor (2026-12-01). No se agrega ni se cambia
// una afirmación sin esa aprobación: aquí solo se transcribe.
//
// La fuente es la lección 1.3 de la guía de estudio "Preparación CTFL v4"
// (src/content/istqb/), con redacción propia. Son ocho: una por principio y,
// para el quinto, también su matiz (repetir pruebas SÍ sirve en regresión).
// Cuatro son verdad y cuatro son mito. Qué bug lleva cada una, y en qué orden
// aparecen, lo dicen los datos de la sala (cartridges/fundamentos/rooms/).
import type { Claim } from "../claims";

/** Todas enlazan a la misma lección: la de los siete principios. */
const SEVEN_PRINCIPLES_LESSON = "/docs/istqb/m1-03-siete-principios";

export const PRINCIPLE_CLAIMS: readonly Claim[] = [
  // Principio 1: la prueba muestra que hay defectos, no que no los hay.
  {
    id: "all-green-no-defects",
    textKey: "claim.all-green-no-defects.text",
    verdict: "myth",
    explanationKey: "claim.all-green-no-defects.explanation",
    lessonPath: SEVEN_PRINCIPLES_LESSON,
  },
  // Principio 2: probarlo todo es imposible.
  {
    id: "test-every-combination",
    textKey: "claim.test-every-combination.text",
    verdict: "myth",
    explanationKey: "claim.test-every-combination.explanation",
    lessonPath: SEVEN_PRINCIPLES_LESSON,
  },
  // Principio 3: probar pronto ahorra tiempo y dinero.
  {
    id: "early-is-cheaper",
    textKey: "claim.early-is-cheaper.text",
    verdict: "true",
    explanationKey: "claim.early-is-cheaper.explanation",
    lessonPath: SEVEN_PRINCIPLES_LESSON,
  },
  // Principio 4: los defectos se agrupan.
  {
    id: "defects-cluster",
    textKey: "claim.defects-cluster.text",
    verdict: "true",
    explanationKey: "claim.defects-cluster.explanation",
    lessonPath: SEVEN_PRINCIPLES_LESSON,
  },
  // Principio 5: las pruebas se desgastan…
  {
    id: "tests-wear-out",
    textKey: "claim.tests-wear-out.text",
    verdict: "true",
    explanationKey: "claim.tests-wear-out.explanation",
    lessonPath: SEVEN_PRINCIPLES_LESSON,
  },
  // …y su matiz: repetirlas sí sirve para la regresión.
  {
    id: "rerun-is-waste",
    textKey: "claim.rerun-is-waste.text",
    verdict: "myth",
    explanationKey: "claim.rerun-is-waste.explanation",
    lessonPath: SEVEN_PRINCIPLES_LESSON,
  },
  // Principio 6: la prueba depende del contexto.
  {
    id: "one-approach-fits-all",
    textKey: "claim.one-approach-fits-all.text",
    verdict: "myth",
    explanationKey: "claim.one-approach-fits-all.explanation",
    lessonPath: SEVEN_PRINCIPLES_LESSON,
  },
  // Principio 7: la falacia de la ausencia de defectos.
  {
    id: "meets-requirements-still-fails",
    textKey: "claim.meets-requirements-still-fails.text",
    verdict: "true",
    explanationKey: "claim.meets-requirements-still-fails.explanation",
    lessonPath: SEVEN_PRINCIPLES_LESSON,
  },
];
