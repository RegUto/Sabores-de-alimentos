/**
 * A área admin fica fechada para quem não entrou, e abre com o login certo.
 */
import { expect, test } from "@playwright/test";
import { ADMIN_DE_TESTE } from "./admin-de-teste";

test("sem login, toda página do admin leva para a tela de entrar", async ({ page }) => {
  for (const endereco of ["/admin", "/admin/combinacoes", "/admin/importar", "/admin/fontes/1"]) {
    await page.goto(endereco);
    await expect(page).toHaveURL(/\/admin\/entrar$/);
  }
});

test("recusa senha errada e entra com a certa", async ({ page }) => {
  await page.goto("/admin/entrar");
  await page.getByLabel("E-mail").fill(ADMIN_DE_TESTE.email);
  await page.getByLabel("Senha").fill("senha-errada");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toHaveText(
    "E-mail ou senha incorretos.",
  );

  await page.getByLabel("E-mail").fill(ADMIN_DE_TESTE.email);
  await page.getByLabel("Senha").fill(ADMIN_DE_TESTE.senha);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { level: 1, name: "Painel" })).toBeVisible();

  // Sair encerra o acesso.
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/:3100\/$/); // "Sair" leva para a página inicial
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/entrar$/);
});
