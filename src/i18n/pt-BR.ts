/**
 * TODOS os textos que aparecem na tela ficam aqui.
 *
 * Para mudar um texto, mude só o lado direito (entre aspas).
 * Para traduzir o app no futuro, crie um arquivo igual a este (ex.: en.ts)
 * com as mesmas chaves do lado esquerdo.
 *
 * {nome} entre chaves é um espaço que o app preenche na hora (ex.: o nome do ingrediente).
 */
export const ptBR = {
  "app.nome": "Sabores",
  "app.descricao": "Com o que cada ingrediente combina, e por quê.",

  "inicio.titulo": "Com o que combina?",
  "inicio.subtitulo": "Digite um ingrediente para ver as combinações e o motivo de cada uma.",
} as const;

export type ChaveDeTexto = keyof typeof ptBR;
