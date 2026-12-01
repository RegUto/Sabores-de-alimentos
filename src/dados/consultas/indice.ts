/**
 * Monta a lista de nomes usada pela busca: cada ingrediente com seus sinônimos.
 */
import { asc } from "drizzle-orm";
import type { EntradaDoIndice } from "@/dominio/busca";
import type { Banco } from "../conexao";
import { ingredientes, sinonimos } from "../schema";

export async function carregarIndice(banco: Banco): Promise<EntradaDoIndice[]> {
  const [listaIngredientes, listaSinonimos] = await Promise.all([
    banco
      .select({
        id: ingredientes.id,
        slug: ingredientes.slug,
        nome: ingredientes.nome,
        categoria: ingredientes.categoria,
        exemplo: ingredientes.exemplo,
      })
      .from(ingredientes)
      .orderBy(asc(ingredientes.nome)),
    banco.select({ ingredienteId: sinonimos.ingredienteId, nome: sinonimos.nome }).from(sinonimos),
  ]);

  const porIngrediente = new Map<number, string[]>();
  for (const s of listaSinonimos) {
    const lista = porIngrediente.get(s.ingredienteId) ?? [];
    lista.push(s.nome);
    porIngrediente.set(s.ingredienteId, lista);
  }

  return listaIngredientes.map(({ id, ...resto }) => ({
    ...resto,
    sinonimos: porIngrediente.get(id) ?? [],
  }));
}
