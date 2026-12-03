import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    // Cada teste de banco cria um banco PostgreSQL inteiro na memória (uns 100 MB).
    // Um arquivo de teste por vez: em computador com pouca memória livre, vários bancos
    // ao mesmo tempo deixam tudo lento a ponto de estourar o tempo.
    fileParallelism: false,
    testTimeout: 60000,
    hookTimeout: 60000,
  },
});
