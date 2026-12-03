/**
 * As planilhas geradas pelo script do Wikidata (dados-fontes/saida) precisam entrar
 * inteiras pelo importador, sem nenhuma linha com erro. Se ainda não foram geradas, pula.
 */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buscarIngrediente } from "@/dados/consultas/ingrediente";
import { aplicarImportacao, planejarImportacao } from "@/dados/importacao";
import { decodificar } from "@/dominio/csv";
import { bancoDeTeste } from "../ajuda/banco-de-teste";

const PASTA = "dados-fontes/saida";
const existem =
  existsSync(`${PASTA}/fontes.csv`) && existsSync(`${PASTA}/ingredientes-wikidata.csv`);
const ler = (f: string) => decodificar(new Uint8Array(readFileSync(`${PASTA}/${f}`)));

describe.skipIf(!existem)("planilhas geradas do Wikidata", () => {
  it("entram inteiras pelo importador, com fonte e referência", async () => {
    const { banco, fechar } = await bancoDeTeste();
    try {
      expect(await aplicarImportacao(banco, "fontes", ler("fontes.csv"))).toMatchObject({
        gravadas: 1,
        falhas: [],
      });

      const texto = ler("ingredientes-wikidata.csv");
      const previa = await planejarImportacao(banco, "ingredientes", texto);
      const comErro = previa.linhas.filter((l) => l.acao === "erro");
      expect(comErro.map((l) => `${l.numero} ${l.descricao}: ${l.erros.join("; ")}`)).toEqual([]);

      const r = await aplicarImportacao(banco, "ingredientes", texto);
      expect(r.falhas).toEqual([]);
      expect(r.gravadas).toBe(previa.novos);

      const tangerina = await buscarIngrediente(banco, "tangerina");
      expect(tangerina?.fonte?.nome).toBe("Wikidata");
      expect(tangerina?.referencia).toMatch(/^https:\/\/www\.wikidata\.org\/wiki\/Q\d+$/);
    } finally {
      await fechar();
    }
  });
});
