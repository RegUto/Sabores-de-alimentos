/**
 * Abre a conexão com o banco.
 *
 * - Com DATABASE_URL preenchida (ex.: Supabase): usa esse PostgreSQL.
 * - Sem DATABASE_URL (seu computador): usa o PGlite, um PostgreSQL que roda
 *   dentro do próprio app e guarda os dados na pasta "dados-locais".
 *
 * Atenção ao banco local: só um programa por vez pode abri-lo.
 * Pare o app (`npm run dev`) antes de rodar comandos como `npm run db:migrar`.
 */
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Banco = PgDatabase<PgQueryResultHKT, typeof schema>;

type Conexao = {
  banco: Banco;
  tipo: "local" | "postgres";
  fechar: () => Promise<void>;
};

function abrir(): Conexao {
  const url = process.env.DATABASE_URL?.trim();
  if (url) {
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    const cliente = postgres(url, {
      prepare: false, // exigido pelo "pooler" do Supabase
      max: 5,
      ssl: local ? false : "require", // fora do seu computador, conexão sempre criptografada
    });
    return {
      banco: drizzlePostgres({ client: cliente, schema }) as unknown as Banco,
      tipo: "postgres",
      fechar: () => cliente.end(),
    };
  }
  if (process.env.VERCEL) {
    // Na Vercel os arquivos são apagados a cada reinício: o banco local perderia tudo.
    throw new Error(
      "DATABASE_URL não configurada. Na Vercel, cadastre o endereço do banco do Supabase " +
        "em Settings > Environment Variables (veja o README, seção Deploy).",
    );
  }
  const pasta = process.env.PASTA_BANCO_LOCAL?.trim() || "./dados-locais/pglite";
  mkdirSync(pasta, { recursive: true });
  const cliente = new PGlite(pasta);
  return {
    banco: drizzlePglite({ client: cliente, schema }) as unknown as Banco,
    tipo: "local",
    fechar: () => cliente.close(),
  };
}

// Guarda a conexão num lugar global para que o modo de desenvolvimento,
// que recarrega o código a cada mudança, não abra o banco várias vezes.
const guardado = globalThis as unknown as { __conexaoSabores?: Conexao };

export function conexao(): Conexao {
  guardado.__conexaoSabores ??= abrir();
  return guardado.__conexaoSabores;
}

export function banco(): Banco {
  return conexao().banco;
}

/** Fecha a conexão (usado pelos comandos da pasta scripts/ ao terminar). */
export async function fecharConexao(): Promise<void> {
  const c = guardado.__conexaoSabores;
  guardado.__conexaoSabores = undefined;
  if (c) await c.fechar();
}
