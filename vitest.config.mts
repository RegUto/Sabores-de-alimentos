import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    // Cada teste de banco cria um banco na memória; dá tempo para isso.
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
