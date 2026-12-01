/**
 * Testes no navegador (Playwright). Rode com: npm run test:e2e
 *
 * Os testes sobem uma cópia de produção do app na porta 3100, com:
 *   - um banco descartável em dados-locais/e2e (apagado e recriado a cada rodada,
 *     já com os dados de exemplo);
 *   - um admin de teste (tests/e2e/admin-de-teste.ts).
 * Seus dados e seu login de verdade não são tocados.
 */
import { randomBytes, scryptSync } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";
import { ADMIN_DE_TESTE } from "./tests/e2e/admin-de-teste";

const PORTA = 3100;

// Resumo da senha de teste, no mesmo formato de src/auth/senha.ts.
const sal = randomBytes(16);
const resumo = scryptSync(ADMIN_DE_TESTE.senha, sal, 64, { N: 16384, r: 8, p: 1 });
const hashDeTeste = [
  "scrypt",
  16384,
  8,
  1,
  sal.toString("base64url"),
  resumo.toString("base64url"),
].join(":");

export default defineConfig({
  testDir: "tests/e2e",
  // Um teste por vez: todos usam o mesmo banco de teste.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORTA}`,
    trace: "retain-on-failure",
  },
  // O chef consulta no celular: os testes simulam um.
  projects: [{ name: "celular", use: { ...devices["Pixel 7"] } }],
  webServer: {
    command: "npm run e2e:servidor",
    url: `http://localhost:${PORTA}`,
    timeout: 300_000,
    reuseExistingServer: false,
    stdout: "ignore",
    stderr: "pipe",
    env: {
      PORTA_E2E: String(PORTA),
      PASTA_BANCO_LOCAL: "./dados-locais/e2e",
      DATABASE_URL: "",
      ADMIN_EMAIL: ADMIN_DE_TESTE.email,
      ADMIN_PASSWORD_HASH: hashDeTeste,
      SESSION_SECRET: randomBytes(48).toString("base64url"),
    },
  },
});
