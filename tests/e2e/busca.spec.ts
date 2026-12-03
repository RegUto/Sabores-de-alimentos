/**
 * Fluxo principal: o chef busca um ingrediente e vê as combinações.
 */
import { expect, test } from "@playwright/test";

test("acha pelo sinônimo regional e abre a página do ingrediente", async ({ page }) => {
  await page.goto("/");
  const campo = page.getByRole("combobox", { name: "Ingrediente" });
  await campo.fill("macaxeira");

  const sugestao = page.getByRole("option", { name: /Mandioca \(exemplo\)/ });
  await expect(sugestao).toBeVisible();
  await expect(sugestao).toContainText("também chamado de macaxeira");

  await campo.press("Enter");
  await expect(page).toHaveURL(/\/ingrediente\/mandioca-exemplo$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Mandioca (exemplo)");
  await expect(page).toHaveTitle(/Mandioca \(exemplo\)/);
  await expect(page.getByRole("heading", { level: 2, name: /Tradição/ })).toBeVisible();
});

test("tolera erro de digitação e funciona só com o teclado", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Ingrediente" }).focus();
  await page.keyboard.type("maracuija");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/ingrediente\/maracuja-exemplo$/);
});

test("mostra explicação, selo de status e fonte, agrupados e ordenados", async ({ page }) => {
  await page.goto("/ingrediente/maracuja-exemplo");
  const grupos = page.getByRole("heading", { level: 2 });
  await expect(grupos).toHaveText([/Química/, /Contraste/, /Tradição/]);

  const contraste = page.getByRole("region", { name: /Contraste/ });
  // Mais intensas primeiro (Boa antes de Sutil); empate em ordem alfabética.
  await expect(contraste.getByRole("heading", { level: 3 })).toHaveText([
    /Cacau/,
    /Pimenta-de-cheiro/,
    /Queijo minas/,
  ]);
  await expect(contraste.getByText("Não verificado").first()).toBeVisible();
  await expect(contraste.getByText(/Fonte: seed de teste/).first()).toBeVisible();
});

test("filtra por categoria e por tipo", async ({ page }) => {
  await page.goto("/ingrediente/maracuja-exemplo");
  await page.getByLabel("Categoria do ingrediente").selectOption("fruta");
  await page.getByRole("button", { name: "Aplicar filtros" }).click();
  await expect(page).toHaveURL(/categoria=fruta/);
  await expect(page.getByRole("heading", { level: 3 })).toHaveText([/Coco/]);

  await page.getByRole("link", { name: "Limpar filtros" }).click();
  // Depois de limpar, as caixas voltam para "Todas"/"Todos".
  await expect(page.getByLabel("Categoria do ingrediente")).toHaveValue("");
  await page.getByLabel("Tipo de combinação").selectOption("QUIMICA");
  await page.getByRole("button", { name: "Aplicar filtros" }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([/Química/]);

  await page.getByLabel("Só validados em cozinha").check();
  await page.getByRole("button", { name: "Aplicar filtros" }).click();
  await expect(page.getByText("Nenhuma combinação com esses filtros.")).toBeVisible();
});

test("mapa: tocar num ingrediente mostra o porquê dele, e o teclado também funciona", async ({
  page,
}) => {
  await page.goto("/ingrediente/maracuja-exemplo");
  const mapa = page.getByRole("region", { name: /Mapa de combinações/ });
  await expect(mapa.getByRole("button")).toHaveCount(5);

  await mapa.getByRole("button", { name: /^Cacau/ }).click();
  await expect(mapa.getByRole("button", { name: /^Cacau/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(mapa.getByRole("listitem").filter({ hasText: "Cacau (exemplo)" })).toBeVisible();

  await mapa.getByRole("button", { name: /^Coco/ }).focus();
  await page.keyboard.press("Enter");
  await expect(mapa.getByRole("listitem").filter({ hasText: "Coco (exemplo)" })).toBeVisible();
});
