import { defineConfig } from "@playwright/test";

// Tests unitarios: el mismo runner y el mismo `expect` que los e2e, pero sin
// navegador y sin servidor. Un test que no pide `page` no abre nada: solo carga
// módulos en Node y llama funciones. Por eso corren en un par de segundos.
//
// Regla del proyecto: una función pura se prueba aquí; lo que ve el usuario
// (flujos, DOM, red, foco, táctil) se prueba en tests/e2e, con playwright.config.ts.
export default defineConfig({
  testDir: "./tests/unit",
  // Carpeta de salida propia. La de los e2e (test-results/) y su informe HTML
  // (playwright-report/) no se tocan: correr unos tests no borra los resultados
  // de los otros.
  outputDir: "./test-results-unit",
  // Un solo proceso. Una función pura tarda microsegundos; lo que cuesta es
  // arrancar cada proceso, y repartir los tests no compensa: toda la suite corre
  // en unos 2 s así. Con poca memoria libre, además, ocho procesos a la vez no
  // caben (medido: mueren por falta de memoria antes de ejecutar nada).
  workers: 1,
  forbidOnly: !!process.env.CI,
  // Sin reintentos: una función pura da siempre lo mismo. Si falla, falla.
  retries: 0,
  // Solo la lista en la terminal; sin informe HTML que pise el de los e2e.
  reporter: [["list"]],
});
