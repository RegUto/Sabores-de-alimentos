/**
 * Cria um banco novo, vazio e só na memória, para cada teste.
 * Nada do que os testes fazem toca no seu banco de verdade.
 */
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import type { Banco } from "@/dados/conexao";
import * as schema from "@/dados/schema";

export async function bancoDeTeste(): Promise<{ banco: Banco; fechar: () => Promise<void> }> {
  const cliente = new PGlite();
  const db = drizzle({ client: cliente, schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  return { banco: db as unknown as Banco, fechar: () => cliente.close() };
}
