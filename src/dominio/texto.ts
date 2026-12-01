/**
 * Funções para comparar textos do jeito que uma pessoa compara:
 * sem ligar para acento, maiúscula ou espaço sobrando.
 */

/**
 * Deixa o texto pronto para comparação:
 * "  Maracujá-Azedo " → "maracuja azedo"
 */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD") // separa a letra do acento: "á" vira "a" + "´"
    .replace(/[̀-ͯ]/g, "") // remove os acentos
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ") // hífen, vírgula etc. viram espaço
    .trim();
}

/**
 * Nome para o endereço da página: "Pimenta-de-cheiro" → "pimenta-de-cheiro".
 */
export function gerarSlug(texto: string): string {
  return normalizar(texto).replace(/ /g, "-");
}
