// El atributo `with { type: "json" }` es la forma estándar de importar JSON en
// un módulo ES. Vite no lo necesita, pero Node sí: sin él, los tests unitarios
// (que cargan este archivo directamente en Node) no podrían leer los textos.
import es from "./es.json" with { type: "json" };

/** Idiomas del módulo Koatl. El resto del sitio sigue solo en español. */
export type Lang = "es" | "en" | "pt-BR";

export const DEFAULT_LANG: Lang = "es";

/** Las claves válidas salen de es.json: una clave inexistente no compila. */
export type MessageKey = keyof typeof es;

// El condicional solo se reparte sobre la unión si pasa por un parámetro genérico.
type PluralBase<Key> = Key extends `${infer Base}.one` ? Base : never;

/** Raíz de un mensaje con plural: existe `<raíz>.one` y `<raíz>.other`. */
export type PluralKey = PluralBase<MessageKey>;

export type MessageParams = Readonly<Record<string, string | number>>;

type Messages = Readonly<Record<MessageKey, string>>;

// Por ahora solo existe es.json; en y pt-BR se agregan en la fase de i18n.
const messages: ReadonlyMap<Lang, Messages> = new Map<Lang, Messages>([
  [DEFAULT_LANG, es],
]);

/** t() mínimo: busca la clave en el idioma pedido y cae a español si falta. */
export function t(key: MessageKey, lang: Lang = DEFAULT_LANG): string {
  return messages.get(lang)?.[key] ?? es[key];
}

/** Sustituye los `{nombre}` de la plantilla; un hueco sin valor se deja tal cual. */
export function interpolate(template: string, params: MessageParams): string {
  // hasOwn y no `in`: `in` también ve lo heredado (toString, constructor…), que
  // nadie pasó como valor.
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : placeholder,
  );
}

/** Como t(), con huecos: `tParams("hub.level", { level: 1, max: 5 })`. */
export function tParams(
  key: MessageKey,
  params: MessageParams,
  lang: Lang = DEFAULT_LANG,
): string {
  return interpolate(t(key, lang), params);
}

type PluralForm = "one" | "other";

// es, en y pt-BR solo distinguen "uno" del resto; lo demás cae a "other".
const PLURAL_FORMS: ReadonlyMap<Intl.LDMLPluralRule, PluralForm> = new Map<
  Intl.LDMLPluralRule,
  PluralForm
>([["one", "one"]]);

/** Elige singular o plural según `count` y rellena el hueco `{count}`. */
export function tCount(
  key: PluralKey,
  count: number,
  lang: Lang = DEFAULT_LANG,
): string {
  const rule = new Intl.PluralRules(lang).select(count);
  const form = PLURAL_FORMS.get(rule) ?? "other";
  return tParams(`${key}.${form}`, { count }, lang);
}
