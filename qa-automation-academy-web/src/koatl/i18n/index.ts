import es from "./es.json";

/** Idiomas del módulo Koatl. El resto del sitio sigue solo en español. */
export type Lang = "es" | "en" | "pt-BR";

export const DEFAULT_LANG: Lang = "es";

/** Las claves válidas salen de es.json: una clave inexistente no compila. */
export type MessageKey = keyof typeof es;

type Messages = Readonly<Record<MessageKey, string>>;

// Por ahora solo existe es.json; en y pt-BR se agregan en la fase de i18n.
const messages: ReadonlyMap<Lang, Messages> = new Map<Lang, Messages>([
  [DEFAULT_LANG, es],
]);

/** t() mínimo: busca la clave en el idioma pedido y cae a español si falta. */
export function t(key: MessageKey, lang: Lang = DEFAULT_LANG): string {
  return messages.get(lang)?.[key] ?? es[key];
}
