/**
 * Tudo o que GRAVA no banco: criar, editar e apagar fontes, ingredientes e combinações.
 *
 * Recebe dados já validados (src/dominio/validacao.ts). Quando o banco recusa algo
 * (nome repetido, fonte em uso...), devolve um ErroDeCadastro com mensagem em português.
 */
import { and, eq, inArray, ne, or } from "drizzle-orm";
import { ordenarPar } from "@/dominio/combinacoes";
import { gerarSlug, normalizar } from "@/dominio/texto";
import type { DadosCombinacao, DadosFonte, DadosIngrediente } from "@/dominio/validacao";
import type { Banco } from "./conexao";
import { combinacoes, fontes, ingredientes, sinonimos } from "./schema";

export class ErroDeCadastro extends Error {}

/** Código de erro do PostgreSQL (o Drizzle às vezes embrulha o erro original). */
function codigoDoErro(erro: unknown): string | undefined {
  const e = erro as { code?: string; cause?: { code?: string } };
  return e?.code ?? e?.cause?.code;
}

// ── Fontes ─────────────────────────────────────────────────────────────

export async function salvarFonte(banco: Banco, dados: DadosFonte, id?: number): Promise<number> {
  if (id) {
    const [linha] = await banco
      .update(fontes)
      .set(dados)
      .where(eq(fontes.id, id))
      .returning({ id: fontes.id });
    if (!linha) throw new ErroDeCadastro("Fonte não encontrada.");
    return linha.id;
  }
  const [linha] = await banco.insert(fontes).values(dados).returning({ id: fontes.id });
  return linha!.id;
}

export async function apagarFonte(banco: Banco, id: number): Promise<void> {
  const emUso = await banco
    .select({ id: combinacoes.id })
    .from(combinacoes)
    .where(eq(combinacoes.fonteId, id))
    .limit(1);
  if (emUso.length) {
    throw new ErroDeCadastro(
      "Esta fonte é usada por combinações e não pode ser apagada. Troque a fonte dessas combinações antes.",
    );
  }
  const usadaEmIngrediente = await banco
    .select({ id: ingredientes.id })
    .from(ingredientes)
    .where(eq(ingredientes.fonteId, id))
    .limit(1);
  if (usadaEmIngrediente.length) {
    throw new ErroDeCadastro(
      "Esta fonte é usada por ingredientes e não pode ser apagada. Troque a fonte desses ingredientes antes.",
    );
  }
  // O próprio banco também recusa apagar fonte em uso (regra "restrict"), por segurança.
  await banco.delete(fontes).where(eq(fontes.id, id));
}

// ── Ingredientes ───────────────────────────────────────────────────────

export async function salvarIngrediente(
  banco: Banco,
  dados: DadosIngrediente,
  id?: number,
): Promise<{ id: number; slug: string }> {
  const nomeNormalizado = normalizar(dados.nome);
  const slug = gerarSlug(dados.nome);
  const listaSinonimos = dados.sinonimos
    .map((s) => ({ ...s, nomeNormalizado: normalizar(s.nome) }))
    // Ignora sinônimo igual ao próprio nome ou repetido na lista.
    .filter(
      (s, i, todos) =>
        s.nomeNormalizado &&
        s.nomeNormalizado !== nomeNormalizado &&
        todos.findIndex((o) => o.nomeNormalizado === s.nomeNormalizado) === i,
    );

  return banco.transaction(async (tx) => {
    // 1. O nome não pode ser igual ao nome ou sinônimo de OUTRO ingrediente.
    const outro = id ? ne(ingredientes.id, id) : undefined;
    const [mesmoNome] = await tx
      .select({ nome: ingredientes.nome })
      .from(ingredientes)
      .where(and(eq(ingredientes.nomeNormalizado, nomeNormalizado), outro))
      .limit(1);
    if (mesmoNome) throw new ErroDeCadastro(`Já existe o ingrediente “${mesmoNome.nome}”.`);

    const nomesParaConferir = [nomeNormalizado, ...listaSinonimos.map((s) => s.nomeNormalizado)];
    const conflitoSinonimo = await tx
      .select({ sinonimo: sinonimos.nome, dono: ingredientes.nome })
      .from(sinonimos)
      .innerJoin(ingredientes, eq(ingredientes.id, sinonimos.ingredienteId))
      .where(
        and(
          inArray(sinonimos.nomeNormalizado, nomesParaConferir),
          id ? ne(sinonimos.ingredienteId, id) : undefined,
        ),
      )
      .limit(1);
    if (conflitoSinonimo[0]) {
      const c = conflitoSinonimo[0];
      throw new ErroDeCadastro(`“${c.sinonimo}” já é sinônimo de “${c.dono}”.`);
    }

    if (listaSinonimos.length) {
      const [sinonimoEhNome] = await tx
        .select({ nome: ingredientes.nome })
        .from(ingredientes)
        .where(
          and(
            inArray(
              ingredientes.nomeNormalizado,
              listaSinonimos.map((s) => s.nomeNormalizado),
            ),
            outro,
          ),
        )
        .limit(1);
      if (sinonimoEhNome) {
        throw new ErroDeCadastro(
          `“${sinonimoEhNome.nome}” já é um ingrediente; não pode ser sinônimo de outro.`,
        );
      }
    }

    // 2. Grava o ingrediente.
    const valores = {
      nome: dados.nome,
      nomeNormalizado,
      slug,
      nomeIngles: dados.nomeIngles,
      categoria: dados.categoria,
      descricao: dados.descricao,
      origem: dados.origem,
      fonteId: dados.fonteId,
      referencia: dados.referencia,
    };
    let ingredienteId: number;
    try {
      if (id) {
        const [linha] = await tx
          .update(ingredientes)
          .set(valores)
          .where(eq(ingredientes.id, id))
          .returning({ id: ingredientes.id });
        if (!linha) throw new ErroDeCadastro("Ingrediente não encontrado.");
        ingredienteId = linha.id;
      } else {
        const [linha] = await tx
          .insert(ingredientes)
          .values(valores)
          .returning({ id: ingredientes.id });
        ingredienteId = linha!.id;
      }
    } catch (erro) {
      if (codigoDoErro(erro) === "23505") {
        throw new ErroDeCadastro(`Já existe um ingrediente com o endereço “${slug}”.`);
      }
      throw erro;
    }

    // 3. Troca a lista de sinônimos pela nova.
    await tx.delete(sinonimos).where(eq(sinonimos.ingredienteId, ingredienteId));
    if (listaSinonimos.length) {
      await tx.insert(sinonimos).values(
        listaSinonimos.map((s) => ({
          ingredienteId,
          nome: s.nome,
          nomeNormalizado: s.nomeNormalizado,
          regiao: s.regiao,
        })),
      );
    }
    return { id: ingredienteId, slug };
  });
}

/** Apaga o ingrediente, seus sinônimos e TODAS as combinações dele. */
export async function apagarIngrediente(banco: Banco, id: number): Promise<void> {
  await banco.delete(ingredientes).where(eq(ingredientes.id, id));
}

// ── Combinações ────────────────────────────────────────────────────────

export async function salvarCombinacao(
  banco: Banco,
  dados: DadosCombinacao,
  id?: number,
): Promise<number> {
  const [a, b] = ordenarPar(dados.ingredienteAId, dados.ingredienteBId);
  const valores = {
    ingredienteAId: a,
    ingredienteBId: b,
    tipo: dados.tipo,
    intensidade: dados.intensidade,
    explicacao: dados.explicacao,
    status: dados.status,
    fonteId: dados.fonteId,
  };
  try {
    if (id) {
      const [linha] = await banco
        .update(combinacoes)
        .set(valores)
        .where(eq(combinacoes.id, id))
        .returning({ id: combinacoes.id });
      if (!linha) throw new ErroDeCadastro("Combinação não encontrada.");
      return linha.id;
    }
    const [linha] = await banco
      .insert(combinacoes)
      .values(valores)
      .returning({ id: combinacoes.id });
    return linha!.id;
  } catch (erro) {
    const codigo = codigoDoErro(erro);
    if (codigo === "23505") {
      throw new ErroDeCadastro(
        "Esta combinação (mesmo par e mesmo tipo) já existe. Edite a que já está cadastrada.",
      );
    }
    if (codigo === "23503") throw new ErroDeCadastro("Ingrediente ou fonte não encontrado.");
    throw erro;
  }
}

export async function apagarCombinacao(banco: Banco, id: number): Promise<void> {
  await banco.delete(combinacoes).where(eq(combinacoes.id, id));
}

/** Acha a combinação de um par (em qualquer ordem) e tipo, se existir. */
export async function acharCombinacao(
  banco: Banco,
  idA: number,
  idB: number,
  tipo: DadosCombinacao["tipo"],
): Promise<number | null> {
  const [linha] = await banco
    .select({ id: combinacoes.id })
    .from(combinacoes)
    .where(
      and(
        or(
          and(eq(combinacoes.ingredienteAId, idA), eq(combinacoes.ingredienteBId, idB)),
          and(eq(combinacoes.ingredienteAId, idB), eq(combinacoes.ingredienteBId, idA)),
        ),
        eq(combinacoes.tipo, tipo),
      ),
    )
    .limit(1);
  return linha?.id ?? null;
}
