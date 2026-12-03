/**
 * Lista das fontes para a página pública "Créditos e licenças":
 * cada fonte com sua licença e quantos ingredientes e combinações vieram dela.
 */
import { asc, count } from "drizzle-orm";
import type { Banco } from "../conexao";
import { combinacoes, fontes, ingredientes } from "../schema";

export async function listarCreditos(banco: Banco) {
  const [lista, porIngrediente, porCombinacao] = await Promise.all([
    banco
      .select({
        id: fontes.id,
        nome: fontes.nome,
        url: fontes.url,
        tipo: fontes.tipo,
        licenca: fontes.licenca,
        usoComercial: fontes.usoComercial,
        acessadoEm: fontes.acessadoEm,
        exemplo: fontes.exemplo,
      })
      .from(fontes)
      .orderBy(asc(fontes.nome)),
    banco
      .select({ fonteId: ingredientes.fonteId, n: count() })
      .from(ingredientes)
      .groupBy(ingredientes.fonteId),
    banco
      .select({ fonteId: combinacoes.fonteId, n: count() })
      .from(combinacoes)
      .groupBy(combinacoes.fonteId),
  ]);
  const mapa = (linhas: { fonteId: number | null; n: number }[]) =>
    new Map(linhas.map((l) => [l.fonteId, l.n]));
  const ing = mapa(porIngrediente);
  const comb = mapa(porCombinacao);

  return lista.map((f) => ({
    ...f,
    ingredientes: ing.get(f.id) ?? 0,
    combinacoes: comb.get(f.id) ?? 0,
  }));
}
