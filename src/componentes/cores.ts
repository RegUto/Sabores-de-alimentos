/**
 * Cor de cada tipo de combinação (os valores ficam em src/app/globals.css).
 * Usada no mapa, nos títulos das seções e nos cartões.
 */
import type { Tipo } from "@/dominio/combinacoes";

export const COR_DO_TIPO: Record<Tipo, string> = {
  QUIMICA: "var(--color-quimica)",
  CONTRASTE: "var(--color-contraste)",
  TRADICAO: "var(--color-tradicao)",
};
