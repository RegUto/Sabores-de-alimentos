import { describe, expect, it } from "vitest";
import { preencher, t } from "@/i18n";

describe("textos da interface", () => {
  it("devolve o texto da chave", () => {
    expect(t("app.nome")).toBe("Sabores");
  });

  it("preenche os espaços entre chaves", () => {
    expect(preencher("Combina com {nome}", { nome: "maracujá" })).toBe("Combina com maracujá");
  });

  it("mantém o espaço quando falta o valor", () => {
    expect(preencher("{a} e {b}", { a: 1 })).toBe("1 e {b}");
  });
});
