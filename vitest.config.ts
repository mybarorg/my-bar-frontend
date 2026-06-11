import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import path from "path"

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    css: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html", "lcov"],
      exclude: [
        "node_modules/",
        "src/test/",
        "src/api/**", // client API généré (openapi-typescript-codegen)
        "**/*.test.{ts,tsx}",
        "**/__tests__/**",
      ],
      // Seuils-cliquet : posés sous la couverture actuelle pour bloquer les
      // régressions sans casser la CI. À remonter au fil de l'ajout de tests.
      thresholds: {
        statements: 45,
        branches: 33,
        functions: 40,
        lines: 48,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
