import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    target: "es2022",
    // Las imágenes de Koatl salen siempre como archivos, nunca incrustadas en
    // base64: llevan variantes 1x y 2x, e incrustadas el JS cargaría las dos.
    // Para el resto del sitio se mantiene el límite por defecto de Vite.
    assetsInlineLimit: (filePath) =>
      /[\\/]src[\\/]koatl[\\/]/.test(filePath) ? false : undefined,
    rollupOptions: {
      output: {
        // Nombre estable para el chunk del motor de Koatl: assets/phaser-<hash>.js.
        // Sin esto Rollup lo llama index-<hash>.js (por cartridges/*/index.ts) y
        // el guardián de bundle de tests/e2e/koatl.spec.ts no podría reconocerlo.
        // Solo se alcanza por import() dinámico: no debe aparecer en index.html.
        manualChunks(id) {
          return /[\\/]node_modules[\\/]phaser[\\/]/.test(id) ? "phaser" : undefined;
        },
      },
    },
  },
  preview: {
    port: 4173,
  },
});
