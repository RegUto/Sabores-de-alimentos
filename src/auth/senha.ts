/**
 * Guarda e confere a senha do admin sem nunca gravar a senha em si.
 *
 * A senha vira um "resumo" (hash) com o método scrypt, que já vem no Node.js.
 * Do resumo não dá para voltar à senha; só dá para conferir se uma senha bate com ele.
 *
 * Formato do resumo: scrypt:N:r:p:sal:resumo (sem o sinal $, que atrapalharia o arquivo .env).
 */
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 16384;
const R = 8;
const P = 1;
const TAMANHO = 64;

function scryptAsync(senha: string, sal: Buffer, n: number, r: number, p: number) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(senha, sal, TAMANHO, { N: n, r, p, maxmem: 64 * 1024 * 1024 }, (erro, chave) =>
      erro ? reject(erro) : resolve(chave),
    ),
  );
}

export async function gerarHash(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const chave = await scryptAsync(senha, sal, N, R, P);
  return ["scrypt", N, R, P, sal.toString("base64url"), chave.toString("base64url")].join(":");
}

export async function conferirSenha(senha: string, hash: string): Promise<boolean> {
  const partes = hash.split(":");
  if (partes.length !== 6 || partes[0] !== "scrypt") return false;
  const [, n, r, p, salTexto, chaveTexto] = partes as [
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  const esperado = Buffer.from(chaveTexto, "base64url");
  if (esperado.length !== TAMANHO) return false;
  const chave = await scryptAsync(senha, Buffer.from(salTexto, "base64url"), +n, +r, +p);
  // Comparação em tempo constante: não revela pelo tempo de resposta "quantas letras acertou".
  return timingSafeEqual(chave, esperado);
}
