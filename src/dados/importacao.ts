/**
 * Importação de CSV em duas fases:
 *   1. planejarImportacao: confere cada linha e diz o que vai acontecer (nada é gravado);
 *   2. aplicarImportacao: grava as linhas válidas, todas juntas (ou nenhuma, se o banco falhar).
 *
 * Regras importantes:
 *   - fonte sem licença → linha rejeitada;
 *   - combinação sem fonte, ou com fonte não cadastrada → linha rejeitada;
 *   - nome que já existe → a linha ATUALIZA o cadastro existente (não duplica).
 */
import { ordenarPar } from "@/dominio/combinacoes";
import {
  COLUNAS,
  conferirColunas,
  converterCombinacao,
  converterFonte,
  converterIngrediente,
  LIMITE_LINHAS,
  lerCsv,
  type TipoImportacao,
} from "@/dominio/csv";
import { normalizar } from "@/dominio/texto";
import {
  esquemaCombinacao,
  esquemaFonte,
  esquemaIngrediente,
  errosPorCampo,
} from "@/dominio/validacao";
import type { Banco } from "./conexao";
import {
  acharCombinacao,
  ErroDeCadastro,
  salvarCombinacao,
  salvarFonte,
  salvarIngrediente,
} from "./gravacao";
import { fontes, ingredientes, sinonimos } from "./schema";

export type LinhaDaPrevia = {
  numero: number;
  acao: "novo" | "atualiza" | "erro";
  descricao: string;
  erros: string[];
};

export type Previa = {
  erroGeral?: string;
  linhas: LinhaDaPrevia[];
  novos: number;
  atualiza: number;
  comErro: number;
};

type Operacao = { numero: number; gravar: (banco: Banco) => Promise<unknown> };

async function mapasDeNomes(banco: Banco) {
  const [listaIngredientes, listaSinonimos, listaFontes] = await Promise.all([
    banco.select({ id: ingredientes.id, n: ingredientes.nomeNormalizado }).from(ingredientes),
    banco.select({ id: sinonimos.ingredienteId, n: sinonimos.nomeNormalizado }).from(sinonimos),
    banco.select({ id: fontes.id, nome: fontes.nome }).from(fontes),
  ]);
  const porNome = new Map(listaIngredientes.map((i) => [i.n, i.id]));
  const porNomeOuSinonimo = new Map([
    ...listaSinonimos.map((s) => [s.n, s.id] as const),
    ...porNome,
  ]);
  const fontePorNome = new Map(listaFontes.map((f) => [normalizar(f.nome), f.id]));
  return { porNome, porNomeOuSinonimo, fontePorNome };
}

async function planejar(
  banco: Banco,
  tipo: TipoImportacao,
  texto: string,
): Promise<{ previa: Previa; operacoes: Operacao[] }> {
  const vazio = (erroGeral: string) => ({
    previa: { erroGeral, linhas: [], novos: 0, atualiza: 0, comErro: 0 },
    operacoes: [],
  });

  const { colunas, linhas } = lerCsv(texto);
  if (linhas.length === 0) return vazio("A planilha está vazia (só o cabeçalho, ou nada).");
  if (linhas.length > LIMITE_LINHAS) {
    return vazio(
      `A planilha tem ${linhas.length} linhas; o limite é ${LIMITE_LINHAS}. Divida em partes.`,
    );
  }
  const faltando = conferirColunas(tipo, colunas);
  if (faltando) return vazio(faltando);

  const mapas = await mapasDeNomes(banco);
  const vistos = new Set<string>(); // para achar linhas repetidas dentro da própria planilha
  const previa: LinhaDaPrevia[] = [];
  const operacoes: Operacao[] = [];

  for (const { numero, campos } of linhas) {
    const erros: string[] = [];
    let descricao = "";
    let acao: LinhaDaPrevia["acao"] = "novo";
    let gravar: Operacao["gravar"] | undefined;

    if (tipo === "fontes") {
      const r = esquemaFonte.safeParse(converterFonte(campos));
      descricao = campos.nome || "(sem nome)";
      if (!r.success) erros.push(...Object.values(errosPorCampo(r.error)));
      else {
        const chave = normalizar(r.data.nome);
        const id = mapas.fontePorNome.get(chave);
        if (vistos.has(chave)) erros.push("Fonte repetida nesta planilha.");
        vistos.add(chave);
        acao = id ? "atualiza" : "novo";
        const dados = r.data;
        gravar = (b) => salvarFonte(b, dados, id);
      }
    } else if (tipo === "ingredientes") {
      // A fonte do ingrediente é opcional; se vier, precisa estar cadastrada.
      const nomeFonte = (campos.fonte ?? "").trim();
      const fonteId = nomeFonte ? mapas.fontePorNome.get(normalizar(nomeFonte)) : undefined;
      if (nomeFonte && !fonteId) {
        erros.push(`Fonte “${nomeFonte}” não cadastrada. Cadastre-a (com a licença) antes.`);
      }
      const r = esquemaIngrediente.safeParse({
        ...converterIngrediente(campos),
        fonteId: fonteId ?? "",
      });
      descricao = campos.nome || "(sem nome)";
      if (!r.success) erros.push(...Object.values(errosPorCampo(r.error)));
      else {
        const chave = normalizar(r.data.nome);
        const id = mapas.porNome.get(chave);
        if (vistos.has(chave)) erros.push("Ingrediente repetido nesta planilha.");
        vistos.add(chave);
        acao = id ? "atualiza" : "novo";
        const dados = r.data;
        gravar = (b) => salvarIngrediente(b, dados, id);
      }
    } else {
      const c = converterCombinacao(campos);
      descricao = `${c.ingredienteA || "?"} + ${c.ingredienteB || "?"}`;
      const idA = mapas.porNomeOuSinonimo.get(normalizar(c.ingredienteA));
      const idB = mapas.porNomeOuSinonimo.get(normalizar(c.ingredienteB));
      const fonteId = mapas.fontePorNome.get(normalizar(c.fonte));

      if (!c.fonte.trim()) erros.push("Linha sem fonte: toda combinação precisa de uma fonte.");
      else if (!fonteId) {
        erros.push(`Fonte “${c.fonte}” não cadastrada. Cadastre-a (com a licença) antes.`);
      }
      if (c.ingredienteA && !idA) erros.push(`Ingrediente “${c.ingredienteA}” não cadastrado.`);
      if (c.ingredienteB && !idB) erros.push(`Ingrediente “${c.ingredienteB}” não cadastrado.`);

      const r = esquemaCombinacao.safeParse({
        ...c,
        ingredienteAId: idA ?? "",
        ingredienteBId: idB ?? "",
        fonteId: fonteId ?? "",
      });
      if (!r.success) {
        // Não repete o aviso de fonte/ingrediente que já foi dado acima de forma mais clara.
        const outros = errosPorCampo(r.error);
        delete outros.fonteId;
        delete outros.ingredienteAId;
        delete outros.ingredienteBId;
        if (idA && idB && idA === idB)
          outros.ingredienteBId = "Escolha dois ingredientes diferentes.";
        if (!c.ingredienteA || !c.ingredienteB)
          outros.ingredientes = "Informe os dois ingredientes.";
        erros.push(...Object.values(outros));
      } else if (erros.length === 0) {
        const [a, b] = ordenarPar(r.data.ingredienteAId, r.data.ingredienteBId);
        const chave = `${a}-${b}-${r.data.tipo}`;
        if (vistos.has(chave)) erros.push("Combinação repetida nesta planilha (mesmo par e tipo).");
        vistos.add(chave);
        const id = await acharCombinacao(banco, a, b, r.data.tipo);
        acao = id ? "atualiza" : "novo";
        const dados = r.data;
        gravar = (bd) => salvarCombinacao(bd, dados, id ?? undefined);
      }
    }

    if (erros.length || !gravar) {
      previa.push({ numero, acao: "erro", descricao, erros });
    } else {
      previa.push({ numero, acao, descricao, erros: [] });
      operacoes.push({ numero, gravar });
    }
  }

  return {
    previa: {
      linhas: previa,
      novos: previa.filter((l) => l.acao === "novo").length,
      atualiza: previa.filter((l) => l.acao === "atualiza").length,
      comErro: previa.filter((l) => l.acao === "erro").length,
    },
    operacoes,
  };
}

/** Confere a planilha e mostra o que vai acontecer. NÃO grava nada. */
export async function planejarImportacao(
  banco: Banco,
  tipo: TipoImportacao,
  texto: string,
): Promise<Previa> {
  return (await planejar(banco, tipo, texto)).previa;
}

export type ResultadoImportacao = {
  gravadas: number;
  falhas: { numero: number; erro: string }[];
  ignoradas: number;
};

/**
 * Grava as linhas válidas. Linhas com erro são ignoradas (e contadas).
 * Se uma linha válida esbarrar numa regra do banco (ex.: sinônimo já usado), só ela falha.
 */
export async function aplicarImportacao(
  banco: Banco,
  tipo: TipoImportacao,
  texto: string,
): Promise<ResultadoImportacao> {
  const { previa, operacoes } = await planejar(banco, tipo, texto);
  if (previa.erroGeral) throw new ErroDeCadastro(previa.erroGeral);

  const falhas: ResultadoImportacao["falhas"] = [];
  let gravadas = 0;
  await banco.transaction(async (tx) => {
    for (const op of operacoes) {
      try {
        // Cada linha num "ponto de volta": se ela falhar, só ela é desfeita.
        await tx.transaction((ponto) => op.gravar(ponto as unknown as Banco));
        gravadas++;
      } catch (erro) {
        if (!(erro instanceof ErroDeCadastro)) throw erro;
        falhas.push({ numero: op.numero, erro: erro.message });
      }
    }
  });
  return { gravadas, falhas, ignoradas: previa.comErro };
}

/** Cabeçalho do modelo de cada planilha (usado nos arquivos de modelo para baixar). */
export function cabecalhoDoModelo(tipo: TipoImportacao): string {
  return [...COLUNAS[tipo].obrigatorias, ...COLUNAS[tipo].opcionais].join(";");
}
