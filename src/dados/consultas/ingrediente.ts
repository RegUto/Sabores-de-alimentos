/**
 * Leituras para a página de um ingrediente.
 */
import { asc, eq, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { CombinacaoVista } from "@/dominio/combinacoes";
import type { Banco } from "../conexao";
import { combinacoes, fontes, ingredientes, sinonimos } from "../schema";

export async function buscarIngrediente(banco: Banco, slug: string) {
  const [ingrediente] = await banco
    .select()
    .from(ingredientes)
    .where(eq(ingredientes.slug, slug))
    .limit(1);
  if (!ingrediente) return null;

  const listaSinonimos = await banco
    .select({ nome: sinonimos.nome, regiao: sinonimos.regiao })
    .from(sinonimos)
    .where(eq(sinonimos.ingredienteId, ingrediente.id))
    .orderBy(asc(sinonimos.nome));

  // De onde vieram os dados do cadastro (se informado).
  const [fonte] = ingrediente.fonteId
    ? await banco
        .select({ nome: fontes.nome, url: fontes.url, licenca: fontes.licenca })
        .from(fontes)
        .where(eq(fontes.id, ingrediente.fonteId))
        .limit(1)
    : [];

  return { ...ingrediente, sinonimos: listaSinonimos, fonte: fonte ?? null };
}

/** Todas as combinações do ingrediente, cada uma com o "outro" ingrediente do par. */
export async function listarCombinacoes(
  banco: Banco,
  ingredienteId: number,
): Promise<CombinacaoVista[]> {
  const parceiro = alias(ingredientes, "parceiro");
  // O ingrediente pode estar na posição A ou B do par; o parceiro é o outro lado.
  const idDoParceiro = sql`case when ${combinacoes.ingredienteAId} = ${ingredienteId}
    then ${combinacoes.ingredienteBId} else ${combinacoes.ingredienteAId} end`;

  const linhas = await banco
    .select({
      id: combinacoes.id,
      tipo: combinacoes.tipo,
      intensidade: combinacoes.intensidade,
      explicacao: combinacoes.explicacao,
      status: combinacoes.status,
      exemplo: combinacoes.exemplo,
      parceiro: {
        slug: parceiro.slug,
        nome: parceiro.nome,
        categoria: parceiro.categoria,
        exemplo: parceiro.exemplo,
      },
      fonte: { nome: fontes.nome, url: fontes.url, licenca: fontes.licenca },
    })
    .from(combinacoes)
    .innerJoin(parceiro, eq(parceiro.id, idDoParceiro))
    .innerJoin(fontes, eq(fontes.id, combinacoes.fonteId))
    .where(
      or(
        eq(combinacoes.ingredienteAId, ingredienteId),
        eq(combinacoes.ingredienteBId, ingredienteId),
      ),
    );

  return linhas;
}
