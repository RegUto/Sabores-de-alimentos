/**
 * A busca de ingredientes.
 *
 * Recebe o que a pessoa digitou e a lista de nomes (ingredientes + sinônimos)
 * e devolve os ingredientes mais parecidos, do melhor para o pior.
 *
 * Tolera:
 *   - acento e maiúscula: "maracuja" acha "Maracujá";
 *   - sinônimo regional: "aipim" acha "Mandioca";
 *   - erro de digitação: "maracuija" e "manjericao" acham o que deviam;
 *   - nome pela metade: "mara" já sugere "Maracujá".
 *
 * Roda tanto no servidor quanto no celular (não depende de banco).
 */
import { normalizar } from "./texto";

/** Um nome pelo qual um ingrediente pode ser encontrado. */
export type EntradaDoIndice = {
  slug: string;
  nome: string;
  categoria: string;
  exemplo: boolean;
  /** Sinônimos e nomes regionais. */
  sinonimos: string[];
};

export type Resultado = {
  slug: string;
  nome: string;
  categoria: string;
  exemplo: boolean;
  /** Preenchido quando o ingrediente foi achado por um sinônimo (ex.: "aipim"). */
  achadoPor?: string;
  pontos: number;
};

/**
 * Quantas letras erradas aceitar, conforme o tamanho do que foi digitado.
 * Palavras curtas não aceitam erro (senão "sal" acharia "mel").
 */
function errosAceitos(tamanho: number): number {
  if (tamanho <= 3) return 0;
  if (tamanho <= 6) return 1;
  return 2;
}

/**
 * Quantas mudanças (trocar, tirar, pôr ou inverter duas letras vizinhas)
 * levam de um texto ao outro. Para cedo quando passa do limite.
 */
export function distancia(a: string, b: string, limite = Infinity): number {
  if (Math.abs(a.length - b.length) > limite) return limite + 1;
  const linhas: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    linhas.push(Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  }
  for (let i = 1; i <= a.length; i++) {
    let menorDaLinha = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      let valor = Math.min(
        linhas[i - 1]![j]! + 1,
        linhas[i]![j - 1]! + 1,
        linhas[i - 1]![j - 1]! + custo,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        valor = Math.min(valor, linhas[i - 2]![j - 2]! + 1);
      }
      linhas[i]![j] = valor;
      menorDaLinha = Math.min(menorDaLinha, valor);
    }
    if (menorDaLinha > limite) return limite + 1;
  }
  return linhas[a.length]![b.length]!;
}

/** Nota de 0 a 100 de quanto o nome combina com o termo (os dois já normalizados). */
export function pontuar(termo: string, nome: string): number {
  if (!termo || !nome) return 0;
  if (nome === termo) return 100;
  if (nome.startsWith(termo)) return 90;
  const palavras = nome.split(" ");
  if (palavras.some((p) => p.startsWith(termo))) return 80;
  if (nome.includes(termo)) return 70;

  // Tolerância a erro de digitação: compara com o nome inteiro, com o começo do nome
  // do mesmo tamanho do termo (para quem ainda está digitando) e com cada palavra.
  const limite = errosAceitos(termo.length);
  if (limite === 0) return 0;
  const alvos = [
    nome,
    nome.slice(0, termo.length),
    ...palavras,
    ...palavras.map((p) => p.slice(0, termo.length)),
  ];
  let melhor = limite + 1;
  for (const alvo of alvos) {
    melhor = Math.min(melhor, distancia(termo, alvo, limite));
    if (melhor === 0) break;
  }
  return melhor <= limite ? 60 - melhor * 10 : 0;
}

/** Procura o termo no índice e devolve até `limite` ingredientes, do mais parecido ao menos. */
export function buscar(termo: string, indice: EntradaDoIndice[], limite = 8): Resultado[] {
  const t = normalizar(termo);
  if (!t) return [];

  const resultados: Resultado[] = [];
  for (const entrada of indice) {
    let pontos = pontuar(t, normalizar(entrada.nome));
    let achadoPor: string | undefined;
    for (const sinonimo of entrada.sinonimos) {
      const p = pontuar(t, normalizar(sinonimo));
      if (p > pontos) {
        pontos = p;
        achadoPor = sinonimo;
      }
    }
    if (pontos > 0) {
      resultados.push({
        slug: entrada.slug,
        nome: entrada.nome,
        categoria: entrada.categoria,
        exemplo: entrada.exemplo,
        achadoPor,
        pontos,
      });
    }
  }

  return resultados
    .sort(
      (a, b) =>
        b.pontos - a.pontos ||
        a.nome.length - b.nome.length ||
        a.nome.localeCompare(b.nome, "pt-BR"),
    )
    .slice(0, limite);
}
