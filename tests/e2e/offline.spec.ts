/**
 * PWA: dá para instalar, e uma página já visitada abre sem internet.
 */
import { expect, test } from "@playwright/test";

test("tem manifesto e ícones para instalar no celular", async ({ page, request }) => {
  await page.goto("/");
  const manifesto = await (await request.get("/manifest.webmanifest")).json();
  expect(manifesto.display).toBe("standalone");
  for (const icone of manifesto.icons) {
    const resposta = await request.get(icone.src);
    expect(resposta.headers()["content-type"]).toBe("image/png");
  }
});

test("página já visitada abre sem internet", async ({ page, context }) => {
  await page.goto("/");
  // Espera o ajudante offline (service worker) ficar pronto.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.goto("/ingrediente/coco-exemplo");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Coco (exemplo)");

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Coco (exemplo)");
  await expect(page.getByRole("heading", { level: 2, name: /Tradição/ })).toBeVisible();
  await context.setOffline(false);
});
