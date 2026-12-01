// Puente de estado: refleja lo que publica el juego en atributos data-* de un
// elemento. No importa Phaser ni React.
//
// Sirve a las pruebas (Playwright no ve dentro del canvas) y deja el estado al
// alcance de la accesibilidad. Escribe directo en el DOM, sin pasar por el
// estado de React: el juego publica en cada cuadro y un setState por cuadro
// volvería a renderizar la página 60 veces por segundo.
import type { StatePatch, StateValue } from "@/koatl/engine/events";

export type StateAttributes = {
  /** Escribe solo los atributos cuyo valor cambió desde la última vez. */
  write(patch: StatePatch): void;
  /** Quita todo lo que escribió. */
  clear(): void;
};

const attributeFor = (key: string) => `data-${key}`;

export function createStateAttributes(element: Element): StateAttributes {
  const written = new Map<string, StateValue>();

  return {
    write(patch) {
      Object.entries(patch)
        .filter(([key, value]) => written.get(key) !== value)
        .forEach(([key, value]) => {
          written.set(key, value);
          element.setAttribute(attributeFor(key), String(value));
        });
    },
    clear() {
      written.forEach((_value, key) => element.removeAttribute(attributeFor(key)));
      written.clear();
    },
  };
}
