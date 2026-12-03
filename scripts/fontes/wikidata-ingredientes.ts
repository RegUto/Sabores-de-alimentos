/**
 * Monta a planilha de ingredientes a partir do WIKIDATA (licença CC0, domínio público).
 * Uso: npm.cmd run fontes:wikidata
 *
 * Lê:    dados-fontes/lista-ingredientes.txt   (quais ingredientes; escolha editorial)
 * Gera:  dados-fontes/saida/fontes.csv                 (a fonte "Wikidata", para importar primeiro)
 *        dados-fontes/saida/ingredientes-wikidata.csv  (para importar no admin)
 *        dados-fontes/saida/revisar.csv                (o que precisa de um olhar humano)
 *
 * Para cada nome da lista, busca o item no Wikidata e confere se é mesmo alimento ou planta
 * (e não uma cidade, um filme etc.). Do Wikidata vêm: nome em português, nomes regionais
 * (apelidos em português), nome em inglês, descrição e nome científico.
 * Nada é inventado: se o Wikidata não tem a informação, o campo fica vazio.
 *
 * Não grava nada no banco. A importação é feita por você, no admin, depois de revisar.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import Papa from "papaparse";
import { normalizar } from "../../src/dominio/texto";

const API = "https://www.wikidata.org/w/api.php";
const AGENTE =
  "SaboresIngredientes/1.0 (open-data ingredient list builder; uses Wikidata CC0 data)";
const ESPERA_MS = 1200; // pausa entre pedidos, para não sobrecarregar o Wikidata
const HOJE = new Date().toISOString().slice(0, 10);

// Palavras que, na descrição em português, indicam alimento/planta (somam pontos)…
const PISTA_BOA =
  /(fruta|fruto|aliment|planta|espécie|erva|especiaria|hortaliça|legume|vegetal|tempero|condimento|queijo|carne|peixe|crustáceo|molusco|cereal|semente|grão|castanha|noz|cogumelo|fungo|bebida|laticínio|ingrediente|culinári|árvore|arbusto|palmeira|raiz|tubérculo|leguminosa|ave|óleo|azeite|açúcar|doce|molho|pimenta)/i;
// …e palavras que indicam outra coisa (tiram pontos).
const PISTA_RUIM =
  /(município|cidade|bairro|comuna|quilombo|filme|banda|álbum|canção|música|cantor|compositor|pessoa|personagem|empresa|rio |localidade|distrito|freguesia|jogo|livro|revista|clube|programa de|telenovela|sobrenome|nome próprio|página de desambiguação|extint|estação)/i;
// Descrição de animal: só vale para ingredientes da categoria "proteína" (evita o kiwi-ave).
const PISTA_ANIMAL =
  /(\bave\b|aves|pássaro|peixe|peixes|mamífero|inseto|réptil|anfíbio|molusco|crustáceo|caracol|gastrópode|ordem de|família de)/i;
// Parece nome científico (ex.: "Hibiscus esculentus", "Ostreidae"): não serve como nome popular.
const PARECE_CIENTIFICO =
  /^([A-Z][a-z]+ (×\s?)?[a-z-]+( (var\.|subsp\.|f\.)? ?[a-z-]+)?( [A-Z][a-z]*\.?)?|[A-Z][a-z]+(aceae|idae|iformes|inae|oidea|ales))$/;

type Entidade = {
  id: string;
  labels?: Record<string, { value: string }>;
  aliases?: Record<string, { value: string }[]>;
  descriptions?: Record<string, { value: string }>;
  claims?: Record<string, { mainsnak: { datavalue?: { value: unknown } } }[]>;
};

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function api(params: Record<string, string>): Promise<unknown> {
  const url = `${API}?${new URLSearchParams({ format: "json", ...params })}`;
  for (let tentativa = 1; tentativa <= 6; tentativa++) {
    const resposta = await fetch(url, { headers: { "User-Agent": AGENTE } }).catch(() => null);
    if (resposta?.ok) {
      const corpo = (await resposta.json().catch(() => null)) as { error?: unknown } | null;
      // O Wikidata às vezes responde "200" com um aviso de erro (ex.: muitos pedidos): tenta de novo.
      if (corpo && !corpo.error) {
        await espera(ESPERA_MS);
        return corpo;
      }
    }
    // Se o Wikidata pedir para esperar ("Retry-After"), espera o que ele pediu.
    const pedido = Number(resposta?.headers.get("retry-after"));
    const ms = Number.isFinite(pedido) && pedido > 0 ? pedido * 1000 : 3000 * tentativa;
    console.log(`  (o Wikidata pediu uma pausa; tentando de novo em ${Math.round(ms / 1000)} s)`);
    await espera(ms);
  }
  throw new Error(`O Wikidata não respondeu: ${url}`);
}

function valores(e: Entidade, propriedade: string): unknown[] {
  return (e.claims?.[propriedade] ?? []).map((c) => c.mainsnak.datavalue?.value).filter(Boolean);
}
const idsDe = (e: Entidade, p: string) =>
  valores(e, p)
    .map((v) => (v as { id: string }).id)
    .filter(Boolean);

async function buscarEntidades(ids: string[]): Promise<Record<string, Entidade>> {
  const resultado: Record<string, Entidade> = {};
  for (let i = 0; i < ids.length; i += 40) {
    const lote = ids.slice(i, i + 40);
    const r = (await api({
      action: "wbgetentities",
      ids: lote.join("|"),
      props: "labels|aliases|descriptions|claims",
      languages: "pt|pt-br|en",
    })) as { entities: Record<string, Entidade> };
    Object.assign(resultado, r.entities);
  }
  return resultado;
}

/** Nota de "parece o ingrediente que eu procurei". */
function pontuar(
  e: Entidade,
  consulta: string,
  categoria: string,
): { pontos: number; motivos: string[] } {
  const motivos: string[] = [];
  let pontos = 0;
  const desc = e.descriptions?.pt?.value ?? e.descriptions?.["pt-br"]?.value ?? "";
  const rotulo = normalizar(e.labels?.pt?.value ?? e.labels?.["pt-br"]?.value ?? "");
  const apelidos = [...(e.aliases?.pt ?? []), ...(e.aliases?.["pt-br"] ?? [])].map((a) =>
    normalizar(a.value),
  );
  const q = normalizar(consulta);

  const soma = (n: number, motivo: string) => {
    pontos += n;
    motivos.push(motivo);
  };
  if (valores(e, "P1582").length) soma(5, "produto natural de um táxon");
  if (valores(e, "P225").length) soma(2, "é um táxon (espécie/gênero)");
  if (PISTA_BOA.test(desc)) soma(3, "descrição de alimento/planta");
  if (PISTA_RUIM.test(desc)) soma(-6, "descrição de outra coisa");
  const descIngles = e.descriptions?.en?.value ?? "";
  if (
    /(comune|composer|singer|album|film|family name|given name|extinct|station)/i.test(descIngles)
  ) {
    soma(-6, "descrição (em inglês) de outra coisa");
  }
  if (categoria !== "proteina" && PISTA_ANIMAL.test(desc)) soma(-8, "é um animal");
  if (rotulo === q) soma(3, "nome igual");
  else if (apelidos.includes(q)) soma(1, "nome igual a um apelido");
  return { pontos, motivos };
}

type Linha = { nome: string; categoria: string; forcado?: string };

function lerLista(): Linha[] {
  return readFileSync("dados-fontes/lista-ingredientes.txt", "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const [nome = "", categoria = "", forcado] = l.split("|").map((p) => p.trim());
      return { nome, categoria, forcado: forcado || undefined };
    });
}

const primeiraMaiuscula = (s: string) => (s ? s[0]!.toLocaleUpperCase("pt-BR") + s.slice(1) : s);

async function principal() {
  const lista = lerLista();
  console.log(`Buscando ${lista.length} ingredientes no Wikidata…`);

  // 1. Busca candidatos para cada nome. As buscas ficam guardadas num arquivo de cache,
  //    para não repetir pedidos se for preciso rodar de novo.
  mkdirSync("dados-fontes/saida", { recursive: true });
  const ARQUIVO_CACHE = "dados-fontes/saida/cache-buscas.json";
  let cache: Record<string, string[]> = {};
  try {
    cache = JSON.parse(readFileSync(ARQUIVO_CACHE, "utf8"));
  } catch {
    // Sem cache ainda: começa do zero.
  }
  const candidatosPorLinha: string[][] = [];
  for (const [i, linha] of lista.entries()) {
    if (linha.forcado) {
      candidatosPorLinha.push([linha.forcado]);
      continue;
    }
    if (!cache[linha.nome]) {
      const r = (await api({
        action: "wbsearchentities",
        search: linha.nome,
        language: "pt",
        uselang: "pt",
        type: "item",
        limit: "7",
      })) as { search?: { id: string }[] };
      cache[linha.nome] = (r.search ?? []).map((s) => s.id);
      writeFileSync(ARQUIVO_CACHE, JSON.stringify(cache));
    }
    candidatosPorLinha.push(cache[linha.nome]!);
    if ((i + 1) % 25 === 0) console.log(`  ${i + 1}/${lista.length}`);
  }

  // 2. Lê os candidatos e escolhe o melhor de cada nome.
  const todos = await buscarEntidades([...new Set(candidatosPorLinha.flat())]);
  const escolhas = lista.map((linha, i) => {
    const avaliados = (candidatosPorLinha[i] ?? [])
      .map((id) => todos[id])
      .filter((e): e is Entidade => Boolean(e?.labels))
      .map((e) => ({ e, ...pontuar(e, linha.nome, linha.categoria) }))
      .sort((a, b) => b.pontos - a.pontos);
    const melhor = avaliados[0];
    const confiavel = Boolean(linha.forcado) || (melhor !== undefined && melhor.pontos >= 5);
    return { linha, melhor, confiavel };
  });

  // 3. Nome científico: do próprio item (se for táxon) ou do táxon de que ele é produto.
  const taxons = [
    ...new Set(escolhas.flatMap((x) => (x.melhor ? idsDe(x.melhor.e, "P1582") : []))),
  ];
  const entidadesTaxon = await buscarEntidades(taxons);
  const nomeCientifico = (e: Entidade) => {
    const proprio = valores(e, "P225")[0];
    if (typeof proprio === "string") return proprio;
    for (const id of idsDe(e, "P1582")) {
      const n = entidadesTaxon[id] && valores(entidadesTaxon[id], "P225")[0];
      if (typeof n === "string") return n;
    }
    return "";
  };

  // 4. Monta as linhas, evitando nomes e apelidos repetidos entre ingredientes.
  const usados = new Set<string>();
  const itensUsados = new Set<string>(); // o mesmo item do Wikidata não entra duas vezes
  const nomesDaLista = new Set(lista.map((l) => normalizar(l.nome)));
  // Apelidos do Wikidata que não servem como sinônimo (lista editorial).
  const ignorar = new Set(
    readFileSync("dados-fontes/sinonimos-ignorar.txt", "utf8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"))
      .map(normalizar),
  );
  const saida: Record<string, string>[] = [];
  const revisar: Record<string, string>[] = [];

  for (const { linha, melhor, confiavel } of escolhas) {
    if (!melhor || !confiavel) {
      revisar.push({
        consulta: linha.nome,
        categoria: linha.categoria,
        wikidata: melhor ? `https://www.wikidata.org/wiki/${melhor.e.id}` : "",
        rotulo: melhor?.e.labels?.pt?.value ?? "",
        descricao: melhor?.e.descriptions?.pt?.value ?? "",
        pontos: String(melhor?.pontos ?? ""),
        motivo: melhor
          ? `Pouca certeza (${melhor.motivos.join(", ") || "sem pistas"}). Confira e, se for o certo, acrescente o código na lista: ${linha.nome} | ${linha.categoria} | ${melhor.e.id}`
          : "Nada encontrado no Wikidata com esse nome.",
      });
      continue;
    }
    const e = melhor.e;
    // O nome principal é o nome comum brasileiro da lista (o Wikidata usa muitas vezes a forma
    // de Portugal, como "Pêra" ou "Curgete", ou o nome científico). O nome do Wikidata vira sinônimo.
    const nome = primeiraMaiuscula(linha.nome);
    const chave = normalizar(nome);
    if (usados.has(chave) || itensUsados.has(e.id)) {
      revisar.push({
        consulta: linha.nome,
        categoria: linha.categoria,
        wikidata: `https://www.wikidata.org/wiki/${e.id}`,
        rotulo: nome,
        descricao: e.descriptions?.pt?.value ?? "",
        pontos: String(melhor.pontos),
        motivo: "Mesmo item ou mesmo nome de outro ingrediente da lista. Ficou de fora.",
      });
      continue;
    }
    usados.add(chave);
    itensUsados.add(e.id);

    const cientifico = nomeCientifico(e);
    const apelidos = [
      e.labels?.pt?.value ?? "", // nome oficial no Wikidata, se diferente do da lista
      e.labels?.["pt-br"]?.value ?? "",
      ...(e.aliases?.pt ?? []).map((a) => a.value),
      ...(e.aliases?.["pt-br"] ?? []).map((a) => a.value),
    ]
      .map((a) => a.trim())
      .filter((a) => a && a.length <= 40 && !/[,;|\d]/.test(a))
      .filter((a) => !PARECE_CIENTIFICO.test(a)) // nome científico não é nome popular
      .filter((a) => !ignorar.has(normalizar(a)))
      .filter((a) => !nomesDaLista.has(normalizar(a))) // nunca o nome de OUTRO ingrediente da lista
      .filter((a) => normalizar(a) !== chave && normalizar(a) !== normalizar(cientifico))
      .filter((a) => {
        const k = normalizar(a);
        if (usados.has(k)) return false; // já é nome/apelido de outro ingrediente
        usados.add(k);
        return true;
      });

    const descricaoPt = e.descriptions?.pt?.value ?? e.descriptions?.["pt-br"]?.value ?? "";
    const descricao = [
      descricaoPt ? primeiraMaiuscula(descricaoPt) + "." : "",
      // Espécie (duas palavras, ex.: "Piper nigrum") = nome científico; gênero ou família = grupo.
      cientifico
        ? /\s/.test(cientifico)
          ? `Nome científico: ${cientifico}.`
          : `Grupo científico: ${cientifico}.`
        : "",
    ]
      .filter(Boolean)
      .join(" ");

    saida.push({
      nome,
      categoria: linha.categoria,
      sinonimos: apelidos.join(", "),
      nome_ingles: primeiraMaiuscula(e.labels?.en?.value ?? ""),
      descricao,
      origem: "",
      fonte: "Wikidata",
      referencia: `https://www.wikidata.org/wiki/${e.id}`,
    });
  }

  // 5. Grava os arquivos (com marca BOM para o Excel abrir os acentos certo).
  mkdirSync("dados-fontes/saida", { recursive: true });
  const csv = (linhas: Record<string, string>[]) =>
    "﻿" + Papa.unparse(linhas, { delimiter: ";", newline: "\r\n" }) + "\r\n";

  writeFileSync(
    "dados-fontes/saida/fontes.csv",
    csv([
      {
        nome: "Wikidata",
        tipo: "Banco de dados",
        licenca: "CC0 1.0 Universal (domínio público)",
        uso_comercial: "Sim",
        url: "https://www.wikidata.org/wiki/Wikidata:Licensing",
        acessado_em: HOJE,
        observacoes:
          "Dados estruturados do Wikidata sob CC0. Cópia datada da página de licença em docs/licencas/. Cada ingrediente leva o link do item na coluna referencia.",
      },
    ]),
  );
  writeFileSync("dados-fontes/saida/ingredientes-wikidata.csv", csv(saida));
  writeFileSync("dados-fontes/saida/revisar.csv", csv(revisar));

  console.log(`\nPronto.`);
  console.log(`  Ingredientes prontos para importar: ${saida.length}`);
  console.log(`  Para revisar (ficaram de fora):     ${revisar.length}`);
  console.log(`Arquivos em dados-fontes/saida/`);
}

principal().catch((erro) => {
  console.error("Não foi possível montar a planilha:", erro);
  process.exitCode = 1;
});
