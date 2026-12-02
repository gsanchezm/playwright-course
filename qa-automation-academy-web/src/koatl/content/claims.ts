// Afirmaciones: el contenido pedagógico que llevan los bugs. Solo tipos y
// datos: este archivo no importa Phaser ni React, así que lo cargan por igual
// la página, el juego y los tests.
//
// Una afirmación no guarda sus textos, guarda las CLAVES de i18n: los textos
// viven en i18n/es.json (y, cuando llegue la fase de idiomas, en en.json y
// pt-BR.json), y la afirmación es la misma en los tres.
// Ruta relativa y no "@/…": este archivo lo cargan también los tests e2e, que
// no conocen ese alias.
import type { MessageKey } from "../i18n";

/** Lo que resulta ser una afirmación al iluminarla: cierta o un mito. */
export type Verdict = "true" | "myth";

export type Claim = {
  readonly id: string;
  /** Lo que dice el bug. */
  readonly textKey: MessageKey;
  readonly verdict: Verdict;
  /** Por qué es verdad o mito, en una línea. */
  readonly explanationKey: MessageKey;
  /** Ruta de la lección de /docs donde se profundiza. */
  readonly lessonPath: string;
};

/**
 * Lo que el juego sabe de una afirmación. Los textos no entran al canvas (los
 * pinta la página, en la zona de texto): del contenido, el juego solo conoce
 * esto.
 */
export type ClaimFacts = {
  readonly verdict: Verdict;
  /** Cuántas palabras tiene el texto que se lee: de ahí sale su pausa de lectura. */
  readonly wordCount: number;
};

/**
 * Longitud máxima de los textos, en caracteres. Una traducción puede salir
 * hasta un 30 % más larga que el español: la zona de texto de la página está
 * medida para estos límites más ese 30 %. tests/unit/koatl/claims.spec.ts
 * comprueba que ningún texto se pasa.
 */
export const CLAIM_LIMITS = {
  textMaxLength: 90,
  explanationMaxLength: 120,
} as const;
