/**
 * Leituras usadas só pela área admin.
 */
import { asc, count, desc, eq, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { escreverSinonimos } from "@/dominio/validacao";
import type { Banco } from "../conexao";
import { combinacoes, fontes, ingredientes, sinonimos } from "../schema";

export async function contagens(banco: Banco) {
  const [[i], [c], [f]] = await Promise.all([
    banco.select({ n: count() }).from(ingredientes),
    banco.select({ n: count() }).from(combinacoes),
    banco.select({ n: count() }).from(fontes),
  ]);
  return { ingredientes: i?.n ?? 0, combinacoes: c?.n ?? 0, fontes: f?.n ?? 0 };
}

export async function listarFontesAdmin(banco: Banco) {
  return banco
    .select({
      id: fontes.id,
      nome: fontes.nome,
      tipo: fontes.tipo,
      licenca: fontes.licenca,
      usoComercial: fontes.usoComercial,
      exemplo: fontes.exemplo,
      usos: count(combinacoes.id),
    })
    .from(fontes)
    .leftJoin(combinacoes, eq(combinacoes.fonteId, fontes.id))
    .groupBy(fontes.id)
    .orderBy(asc(fontes.nome));
}

export async function obterFonte(banco: Banco, id: number) {
  const [f] = await banco.select().from(fontes).where(eq(fontes.id, id)).limit(1);
  return f ?? null;
}

export async function listarIngredientesAdmin(banco: Banco) {
  return banco
    .select({
      id: ingredientes.id,
      slug: ingredientes.slug,
      nome: ingredientes.nome,
      categoria: ingredientes.categoria,
      exemplo: ingredientes.exemplo,
      combinacoes: count(combinacoes.id),
    })
    .from(ingredientes)
    .leftJoin(
      combinacoes,
      or(
        eq(combinacoes.ingredienteAId, ingredientes.id),
        eq(combinacoes.ingredienteBId, ingredientes.id),
      ),
    )
    .groupBy(ingredientes.id)
    .orderBy(asc(ingredientes.nome));
}

export async function obterIngredienteAdmin(banco: Banco, id: number) {
  const [i] = await banco.select().from(ingredientes).where(eq(ingredientes.id, id)).limit(1);
  if (!i) return null;
  const lista = await banco
    .select({ nome: sinonimos.nome, regiao: sinonimos.regiao })
    .from(sinonimos)
    .where(eq(sinonimos.ingredienteId, id))
    .orderBy(asc(sinonimos.nome));
  return { ...i, sinonimosTexto: escreverSinonimos(lista) };
}

export async function listarCombinacoesAdmin(banco: Banco) {
  const a = alias(ingredientes, "a");
  const b = alias(ingredientes, "b");
  return banco
    .select({
      id: combinacoes.id,
      nomeA: a.nome,
      nomeB: b.nome,
      tipo: combinacoes.tipo,
      intensidade: combinacoes.intensidade,
      status: combinacoes.status,
      fonte: fontes.nome,
      exemplo: combinacoes.exemplo,
    })
    .from(combinacoes)
    .innerJoin(a, eq(a.id, combinacoes.ingredienteAId))
    .innerJoin(b, eq(b.id, combinacoes.ingredienteBId))
    .innerJoin(fontes, eq(fontes.id, combinacoes.fonteId))
    .orderBy(desc(combinacoes.atualizadoEm));
}

export async function obterCombinacao(banco: Banco, id: number) {
  const [c] = await banco.select().from(combinacoes).where(eq(combinacoes.id, id)).limit(1);
  return c ?? null;
}

/** Listas para as caixas de escolha do formulário de combinação. */
export async function opcoesDeCombinacao(banco: Banco) {
  const [listaIngredientes, listaFontes] = await Promise.all([
    banco
      .select({ id: ingredientes.id, nome: ingredientes.nome })
      .from(ingredientes)
      .orderBy(asc(ingredientes.nome)),
    banco
      .select({ id: fontes.id, nome: fontes.nome, licenca: fontes.licenca })
      .from(fontes)
      .orderBy(asc(fontes.nome)),
  ]);
  return { ingredientes: listaIngredientes, fontes: listaFontes };
}
