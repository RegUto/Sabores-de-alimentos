import { describe, expect, it } from "vitest";
import {
  conferirColunas,
  converterCombinacao,
  converterFonte,
  converterIngrediente,
  decodificar,
  lerCsv,
  paraData,
} from "@/dominio/csv";

describe("leitura do CSV", () => {
  it("entende ponto e vírgula e cabeçalho com acento e maiúscula", () => {
    const r = lerCsv(
      "Nome;Tipo;Licença;Uso comercial\nMinha cozinha;Prática própria;Própria;sim\n",
    );
    expect(r.colunas).toEqual(["nome", "tipo", "licenca", "uso_comercial"]);
    expect(r.linhas).toEqual([
      {
        numero: 2,
        campos: {
          nome: "Minha cozinha",
          tipo: "Prática própria",
          licenca: "Própria",
          uso_comercial: "sim",
        },
      },
    ]);
  });

  it("entende vírgula, aspas e linhas em branco", () => {
    const r = lerCsv('nome,categoria\n"Pimenta, dedo-de-moça",especiaria\n\n');
    expect(r.linhas[0]?.campos.nome).toBe("Pimenta, dedo-de-moça");
    expect(r.linhas).toHaveLength(1);
  });

  it("lê arquivo salvo na codificação antiga do Windows", () => {
    const bytes = new Uint8Array([0x6d, 0x61, 0x72, 0x61, 0x63, 0x75, 0x6a, 0xe1]); // "maracujá" em windows-1252
    expect(decodificar(bytes)).toBe("maracujá");
  });

  it("avisa quais colunas obrigatórias faltam", () => {
    expect(conferirColunas("fontes", ["nome", "tipo"])).toMatch(/licenca/);
    expect(conferirColunas("fontes", ["nome", "tipo", "licenca"])).toBeNull();
  });
});

describe("conversão dos valores", () => {
  it("aceita nomes amigáveis no lugar dos códigos", () => {
    const f = converterFonte({
      nome: "X",
      tipo: "Prática própria",
      licenca: "CC BY",
      uso_comercial: "Não",
    });
    expect(f.tipo).toBe("PRATICA_PROPRIA");
    expect(f.usoComercial).toBe("NAO");

    const c = converterCombinacao({ tipo: "química", status: "Validado em cozinha" });
    expect(c.tipo).toBe("QUIMICA");
    expect(c.status).toBe("VALIDADO_EM_COZINHA");

    expect(converterIngrediente({ categoria: "Raiz e tubérculo" }).categoria).toBe("raiz");
  });

  it("status vazio vira 'não verificado' e uso comercial vazio vira 'incerto'", () => {
    expect(converterCombinacao({}).status).toBe("NAO_VERIFICADO");
    expect(converterFonte({}).usoComercial).toBe("INCERTO");
  });

  it("separa sinônimos por vírgula ou ponto e vírgula", () => {
    expect(converterIngrediente({ sinonimos: "aipim | Sul; macaxeira" }).sinonimos).toBe(
      "aipim | Sul\n macaxeira",
    );
    expect(converterIngrediente({ sinonimos: "aipim, macaxeira" }).sinonimos).toBe(
      "aipim\n macaxeira",
    );
  });

  it("converte data brasileira", () => {
    expect(paraData("1/12/2026")).toBe("2026-12-01");
    expect(paraData("2026-12-01")).toBe("2026-12-01");
  });
});
