/**
 * As tabelas do banco.
 *
 * NUNCA altere o banco "na mão". Para mudar uma tabela:
 *   1. mude este arquivo;
 *   2. rode `npm run db:gerar` (cria um arquivo de migration na pasta drizzle/);
 *   3. rode `npm run db:migrar` (aplica a mudança no banco).
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ── Listas fixas de valores ────────────────────────────────────────────

/** Por que dois ingredientes combinam. */
export const tipoCombinacao = pgEnum("tipo_combinacao", ["QUIMICA", "CONTRASTE", "TRADICAO"]);

/** Quanto se pode confiar numa combinação. */
export const statusCombinacao = pgEnum("status_combinacao", [
  "VALIDADO_EM_COZINHA",
  "REFERENCIADO",
  "NAO_VERIFICADO",
]);

/** De onde veio a informação. */
export const tipoFonte = pgEnum("tipo_fonte", [
  "ARTIGO_CIENTIFICO",
  "BANCO_DE_DADOS",
  "LIVRO",
  "PRATICA_PROPRIA",
  "OUTRO",
]);

/** Se a licença da fonte permite uso comercial. */
export const usoComercial = pgEnum("uso_comercial", ["SIM", "NAO", "INCERTO"]);

// ── Tabelas ────────────────────────────────────────────────────────────

const datas = () => ({
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/** Fontes: de onde vem cada combinação. Toda fonte precisa de licença. */
export const fontes = pgTable(
  "fontes",
  {
    id: serial("id").primaryKey(),
    nome: text("nome").notNull(),
    url: text("url"),
    tipo: tipoFonte("tipo").notNull(),
    licenca: text("licenca").notNull(),
    usoComercial: usoComercial("uso_comercial").notNull().default("INCERTO"),
    acessadoEm: date("acessado_em"),
    observacoes: text("observacoes"),
    /** true = dado fictício de teste; some com `npm run exemplo:apagar`. */
    exemplo: boolean("exemplo").notNull().default(false),
    ...datas(),
  },
  (t) => [
    check("fontes_nome_preenchido", sql`length(trim(${t.nome})) > 0`),
    check("fontes_licenca_preenchida", sql`length(trim(${t.licenca})) > 0`),
  ],
);

/** Ingredientes. */
export const ingredientes = pgTable(
  "ingredientes",
  {
    id: serial("id").primaryKey(),
    /** Nome usado no endereço da página, ex.: "maracuja". */
    slug: text("slug").notNull().unique(),
    nome: text("nome").notNull(),
    /** Nome sem acento e em minúsculas, usado na busca. Preenchido pelo app. */
    nomeNormalizado: text("nome_normalizado").notNull(),
    nomeIngles: text("nome_ingles"),
    categoria: text("categoria").notNull(),
    descricao: text("descricao"),
    origem: text("origem"),
    /** De onde veio o cadastro (opcional). Fonte em uso não pode ser apagada. */
    fonteId: integer("fonte_id").references(() => fontes.id, { onDelete: "restrict" }),
    /** Endereço ou código do item na fonte, ex.: "https://www.wikidata.org/wiki/Q1234". */
    referencia: text("referencia"),
    exemplo: boolean("exemplo").notNull().default(false),
    ...datas(),
  },
  (t) => [
    uniqueIndex("ingredientes_nome_normalizado_unico").on(t.nomeNormalizado),
    index("ingredientes_fonte").on(t.fonteId),
    check("ingredientes_nome_preenchido", sql`length(trim(${t.nome})) > 0`),
  ],
);

/** Sinônimos e nomes regionais (ex.: aipim e macaxeira para mandioca). */
export const sinonimos = pgTable(
  "sinonimos",
  {
    id: serial("id").primaryKey(),
    ingredienteId: integer("ingrediente_id")
      .notNull()
      .references(() => ingredientes.id, { onDelete: "cascade" }),
    nome: text("nome").notNull(),
    nomeNormalizado: text("nome_normalizado").notNull(),
    /** Onde o nome é usado, ex.: "Nordeste". Opcional. */
    regiao: text("regiao"),
  },
  (t) => [
    uniqueIndex("sinonimos_nome_normalizado_unico").on(t.nomeNormalizado),
    index("sinonimos_ingrediente").on(t.ingredienteId),
  ],
);

/**
 * Combinações entre dois ingredientes.
 *
 * A+B é o mesmo que B+A. Para não haver duplicata, o ingrediente de MENOR id
 * fica sempre na posição A (regra "a_menor_que_b" abaixo). O app ordena antes de gravar.
 * Um mesmo par pode aparecer uma vez para cada tipo (Química, Contraste, Tradição).
 */
export const combinacoes = pgTable(
  "combinacoes",
  {
    id: serial("id").primaryKey(),
    ingredienteAId: integer("ingrediente_a_id")
      .notNull()
      .references(() => ingredientes.id, { onDelete: "cascade" }),
    ingredienteBId: integer("ingrediente_b_id")
      .notNull()
      .references(() => ingredientes.id, { onDelete: "cascade" }),
    tipo: tipoCombinacao("tipo").notNull(),
    /** 1 = sutil, 2 = boa, 3 = marcante. */
    intensidade: smallint("intensidade").notNull(),
    explicacao: text("explicacao").notNull(),
    status: statusCombinacao("status").notNull().default("NAO_VERIFICADO"),
    /** Obrigatória: sem fonte, a combinação não entra. Fonte em uso não pode ser apagada. */
    fonteId: integer("fonte_id")
      .notNull()
      .references(() => fontes.id, { onDelete: "restrict" }),
    exemplo: boolean("exemplo").notNull().default(false),
    ...datas(),
  },
  (t) => [
    check("combinacoes_a_menor_que_b", sql`${t.ingredienteAId} < ${t.ingredienteBId}`),
    check("combinacoes_intensidade_1_a_3", sql`${t.intensidade} between 1 and 3`),
    check("combinacoes_explicacao_preenchida", sql`length(trim(${t.explicacao})) > 0`),
    uniqueIndex("combinacoes_par_tipo_unico").on(t.ingredienteAId, t.ingredienteBId, t.tipo),
    index("combinacoes_ingrediente_b").on(t.ingredienteBId),
  ],
);
