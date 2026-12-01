/**
 * Categorias de ingrediente.
 *
 * Para criar uma categoria nova, acrescente uma linha aqui e o nome dela
 * em src/i18n/pt-BR.ts ("categoria.<código>"). Não precisa mexer no banco.
 */
export const CATEGORIAS = [
  "fruta",
  "vegetal",
  "raiz",
  "erva",
  "especiaria",
  "laticinio",
  "proteina",
  "cereal",
  "oleaginosa",
  "doce",
  "bebida",
  "condimento",
  "outro",
] as const;

export type Categoria = (typeof CATEGORIAS)[number];

export function ehCategoria(valor: string): valor is Categoria {
  return (CATEGORIAS as readonly string[]).includes(valor);
}
