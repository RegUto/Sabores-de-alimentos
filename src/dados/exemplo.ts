/**
 * DADOS DE EXEMPLO — FICTÍCIOS, só para testar o app.
 *
 * Tudo o que é criado aqui:
 *   - fica marcado com exemplo = true no banco;
 *   - tem "(exemplo)" no nome do ingrediente;
 *   - usa a fonte "seed de teste" e o status NAO_VERIFICADO;
 *   - traz uma explicação que diz, com todas as letras, que é fictícia.
 *
 * As combinações abaixo NÃO são informação culinária real. Foram escolhidas só
 * para ter variedade de tipos e intensidades na tela. Apague com `npm run exemplo:apagar`.
 */
import { and, eq, inArray, or } from "drizzle-orm";
import type { Categoria } from "@/dominio/categorias";
import { ordenarPar, type Tipo } from "@/dominio/combinacoes";
import { gerarSlug, normalizar } from "@/dominio/texto";
import type { Banco } from "./conexao";
import { combinacoes, fontes, ingredientes, sinonimos } from "./schema";

const EXPLICACAO_FICTICIA = "EXEMPLO FICTÍCIO: texto de teste, não é informação real.";

const INGREDIENTES: { nome: string; categoria: Categoria; sinonimos?: string[] }[] = [
  { nome: "Maracujá", categoria: "fruta" },
  { nome: "Mandioca", categoria: "raiz", sinonimos: ["aipim", "macaxeira"] },
  { nome: "Coco", categoria: "fruta" },
  { nome: "Limão", categoria: "fruta" },
  { nome: "Manjericão", categoria: "erva" },
  { nome: "Queijo minas", categoria: "laticinio" },
  { nome: "Pimenta-de-cheiro", categoria: "especiaria" },
  { nome: "Cacau", categoria: "doce" },
  { nome: "Camarão", categoria: "proteina" },
];

/** [ingrediente, ingrediente, tipo, intensidade] — FICTÍCIO. */
const COMBINACOES: [string, string, Tipo, 1 | 2 | 3][] = [
  ["Maracujá", "Coco", "TRADICAO", 3],
  ["Maracujá", "Cacau", "CONTRASTE", 2],
  ["Maracujá", "Manjericão", "QUIMICA", 1],
  ["Maracujá", "Pimenta-de-cheiro", "CONTRASTE", 2],
  ["Maracujá", "Queijo minas", "CONTRASTE", 1],
  ["Mandioca", "Coco", "TRADICAO", 2],
  ["Mandioca", "Camarão", "TRADICAO", 3],
  ["Mandioca", "Queijo minas", "TRADICAO", 2],
  ["Limão", "Manjericão", "QUIMICA", 2],
  ["Limão", "Camarão", "CONTRASTE", 3],
  ["Coco", "Camarão", "TRADICAO", 2],
  ["Coco", "Cacau", "QUIMICA", 2],
];

const nomeExemplo = (nome: string) => `${nome} (exemplo)`;

export async function existeExemplo(banco: Banco): Promise<boolean> {
  const linhas = await banco
    .select({ id: fontes.id })
    .from(fontes)
    .where(eq(fontes.exemplo, true))
    .limit(1);
  return linhas.length > 0;
}

export async function criarExemplo(
  banco: Banco,
): Promise<{ ingredientes: number; combinacoes: number }> {
  return banco.transaction(async (tx) => {
    const [fonte] = await tx
      .insert(fontes)
      .values({
        nome: "seed de teste",
        tipo: "OUTRO",
        licenca: "Dados fictícios criados para teste. Sem valor real.",
        usoComercial: "NAO",
        observacoes: "Criada por `npm run exemplo:criar`. Apague com `npm run exemplo:apagar`.",
        exemplo: true,
      })
      .returning({ id: fontes.id });
    if (!fonte) throw new Error("Não foi possível criar a fonte de exemplo.");

    const ids = new Map<string, number>();
    for (const item of INGREDIENTES) {
      const nome = nomeExemplo(item.nome);
      const [linha] = await tx
        .insert(ingredientes)
        .values({
          slug: gerarSlug(nome),
          nome,
          nomeNormalizado: normalizar(nome),
          categoria: item.categoria,
          descricao: "Ingrediente de exemplo, só para testar o app.",
          exemplo: true,
        })
        .returning({ id: ingredientes.id });
      if (!linha) throw new Error(`Não foi possível criar ${nome}.`);
      ids.set(item.nome, linha.id);

      for (const sinonimo of item.sinonimos ?? []) {
        await tx.insert(sinonimos).values({
          ingredienteId: linha.id,
          nome: sinonimo,
          nomeNormalizado: normalizar(sinonimo),
        });
      }
    }

    for (const [a, b, tipo, intensidade] of COMBINACOES) {
      const [idA, idB] = ordenarPar(ids.get(a)!, ids.get(b)!);
      await tx.insert(combinacoes).values({
        ingredienteAId: idA,
        ingredienteBId: idB,
        tipo,
        intensidade,
        explicacao: EXPLICACAO_FICTICIA,
        status: "NAO_VERIFICADO",
        fonteId: fonte.id,
        exemplo: true,
      });
    }

    return { ingredientes: INGREDIENTES.length, combinacoes: COMBINACOES.length };
  });
}

/**
 * Apaga todos os dados de exemplo.
 *
 * Por segurança, se você tiver cadastrado uma combinação REAL ligada a um
 * ingrediente ou fonte de exemplo, nada é apagado e a lista dessas combinações é devolvida.
 */
export async function apagarExemplo(
  banco: Banco,
): Promise<{ apagou: true; ingredientes: number } | { apagou: false; bloqueadas: number[] }> {
  return banco.transaction(async (tx) => {
    const ingredientesExemplo = (
      await tx
        .select({ id: ingredientes.id })
        .from(ingredientes)
        .where(eq(ingredientes.exemplo, true))
    ).map((l) => l.id);
    const fontesExemplo = (
      await tx.select({ id: fontes.id }).from(fontes).where(eq(fontes.exemplo, true))
    ).map((l) => l.id);

    const ligacoes = [];
    if (ingredientesExemplo.length) {
      ligacoes.push(
        inArray(combinacoes.ingredienteAId, ingredientesExemplo),
        inArray(combinacoes.ingredienteBId, ingredientesExemplo),
      );
    }
    if (fontesExemplo.length) ligacoes.push(inArray(combinacoes.fonteId, fontesExemplo));

    if (ligacoes.length) {
      const reais = await tx
        .select({ id: combinacoes.id })
        .from(combinacoes)
        .where(and(eq(combinacoes.exemplo, false), or(...ligacoes)));
      if (reais.length) return { apagou: false, bloqueadas: reais.map((l) => l.id) };
    }

    await tx.delete(combinacoes).where(eq(combinacoes.exemplo, true));
    await tx.delete(ingredientes).where(eq(ingredientes.exemplo, true)); // sinônimos vão junto
    await tx.delete(fontes).where(eq(fontes.exemplo, true));
    return { apagou: true, ingredientes: ingredientesExemplo.length };
  });
}
