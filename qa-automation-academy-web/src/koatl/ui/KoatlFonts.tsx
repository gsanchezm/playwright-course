// Tipografías de Koatl. Se piden SOLO desde las páginas de Koatl: este <link>
// vive en su árbol de React, no en index.html, así que el Home y la
// documentación nunca las descargan. Los preconnect a Google Fonts ya están en
// index.html porque el sitio usa el mismo proveedor.
//
// Solo se listan las familias que alguna página de Koatl pinta de verdad:
// Michroma (display) e Inter (interfaz). Press Start 2P se agrega cuando llegue
// el HUD; JetBrains Mono ya la carga el sitio.
//
// display=swap pinta el texto de inmediato con una fuente del sistema y la
// cambia cuando llega la real. Para que ese cambio no mueva nada, la hoja de
// abajo define fuentes de respaldo con las métricas de Michroma e Inter. Viaja
// en el CSS de la página que renderiza este componente, nunca en el global.
import "./koatl-fonts.css";

export const KOATL_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Michroma&family=Inter&display=swap";

/**
 * Componente único y compartido: cada página de Koatl lo renderiza una vez.
 * Al navegar, React desmonta el de la página que sale y monta el de la que
 * entra en el mismo commit, así que nunca hay dos <link> a la vez.
 */
export function KoatlFonts() {
  return <link rel="stylesheet" href={KOATL_FONTS_HREF} data-koatl-fonts="" />;
}
