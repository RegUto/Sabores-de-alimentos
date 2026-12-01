/**
 * Aplica no banco as migrations da pasta drizzle/ que ainda não foram aplicadas.
 */
import { migrate as migrarLocal } from "drizzle-orm/pglite/migrator";
import { migrate as migrarPostgres } from "drizzle-orm/postgres-js/migrator";
import { conexao } from "./conexao";

export async function migrar(): Promise<void> {
  const c = conexao();
  const opcoes = { migrationsFolder: "./drizzle" };
  // Os dois migradores pedem tipos diferentes do mesmo banco; a conversão é segura.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const banco = c.banco as any;
  if (c.tipo === "local") await migrarLocal(banco, opcoes);
  else await migrarPostgres(banco, opcoes);
}
