/**
 * Regras das combinações (sem nada de banco ou de tela).
 */

export const TIPOS = ["QUIMICA", "CONTRASTE", "TRADICAO"] as const;
export type Tipo = (typeof TIPOS)[number];

export const STATUS = ["VALIDADO_EM_COZINHA", "REFERENCIADO", "NAO_VERIFICADO"] as const;
export type Status = (typeof STATUS)[number];

/**
 * A+B é o mesmo que B+A: devolve o par sempre com o menor id primeiro,
 * que é como o banco guarda.
 */
export function ordenarPar(idA: number, idB: number): [number, number] {
  if (idA === idB) {
    throw new Error("Um ingrediente não pode combinar com ele mesmo.");
  }
  return idA < idB ? [idA, idB] : [idB, idA];
}
