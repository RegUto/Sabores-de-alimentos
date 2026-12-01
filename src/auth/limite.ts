/**
 * Freio contra quem tenta adivinhar a senha: depois de 5 erros seguidos,
 * o login fica bloqueado por 15 minutos para aquele endereço de internet.
 *
 * Observação: a contagem fica na memória do servidor. Em hospedagens que rodam
 * várias cópias do app (como a Vercel), cada cópia conta separado. Ainda assim
 * atrasa muito um ataque, e a senha forte continua sendo a principal proteção.
 */
const MAX_ERROS = 5;
const JANELA_MS = 15 * 60 * 1000;

type Registro = { erros: number; desde: number };

export function criarLimite(agora: () => number = Date.now) {
  const registros = new Map<string, Registro>();

  function atual(chave: string): Registro | undefined {
    const r = registros.get(chave);
    if (r && agora() - r.desde > JANELA_MS) {
      registros.delete(chave);
      return undefined;
    }
    return r;
  }

  return {
    bloqueado(chave: string): boolean {
      return (atual(chave)?.erros ?? 0) >= MAX_ERROS;
    },
    registrarErro(chave: string): void {
      const r = atual(chave);
      if (r) r.erros++;
      else registros.set(chave, { erros: 1, desde: agora() });
    },
    limpar(chave: string): void {
      registros.delete(chave);
    },
  };
}

/** O freio usado pelo login de verdade. */
export const limiteLogin = criarLimite();
