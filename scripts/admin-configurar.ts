/**
 * Configura o login do admin no arquivo .env.
 * Uso: npm run admin:configurar
 *
 * Pergunta o e-mail e a senha, e grava no .env:
 *   ADMIN_EMAIL          seu e-mail
 *   ADMIN_PASSWORD_HASH  o resumo da senha (a senha em si não é gravada em lugar nenhum)
 *   SESSION_SECRET       uma chave secreta aleatória (criada só se ainda não existir)
 *
 * Depois, reinicie o app (Ctrl+C e npm run dev) para ele ler o .env novo.
 */
import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { gerarHash } from "../src/auth/senha";

const ARQUIVO = ".env";

/** Troca (ou acrescenta) uma linha CHAVE=valor no texto do .env. */
function definir(texto: string, chave: string, valor: string): string {
  const linha = `${chave}=${valor}`;
  const regra = new RegExp(`^${chave}=.*$`, "m");
  return regra.test(texto) ? texto.replace(regra, linha) : `${texto.trimEnd()}\n${linha}\n`;
}

function valorAtual(texto: string, chave: string): string {
  return texto.match(new RegExp(`^${chave}=(.*)$`, "m"))?.[1]?.trim() ?? "";
}

async function principal() {
  if (!existsSync(ARQUIVO)) copyFileSync(".env.example", ARQUIVO);
  let texto = readFileSync(ARQUIVO, "utf8");

  // Lê uma linha por vez (funciona digitando ou com as respostas vindas de um arquivo).
  const rl = createInterface({ input: process.stdin });
  const linhas = rl[Symbol.asyncIterator]();
  const pergunta = async (texto: string) => {
    process.stdout.write(texto);
    const { value, done } = await linhas.next();
    if (done) throw new Error("Resposta não informada.");
    return String(value);
  };

  console.log("Configurar o login do admin.\n");
  const email = (await pergunta("Seu e-mail: ")).trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("E-mail inválido.");

  console.log(
    "\nEscolha uma senha forte: pelo menos 12 caracteres. Uma frase serve bem (ex.: quatro palavras soltas).",
  );
  console.log("Atenção: a senha aparece na tela enquanto você digita.");
  const senha = await pergunta("Senha: ");
  if (senha.length < 12) throw new Error("A senha precisa ter pelo menos 12 caracteres.");
  const repeticao = await pergunta("Repita a senha: ");
  rl.close();
  if (senha !== repeticao) throw new Error("As duas senhas não são iguais.");

  texto = definir(texto, "ADMIN_EMAIL", email);
  texto = definir(texto, "ADMIN_PASSWORD_HASH", await gerarHash(senha));
  if (valorAtual(texto, "SESSION_SECRET").length < 32) {
    texto = definir(texto, "SESSION_SECRET", randomBytes(48).toString("base64url"));
  }
  writeFileSync(ARQUIVO, texto);

  console.log("\nPronto. Login do admin gravado no arquivo .env.");
  console.log("Reinicie o app (Ctrl+C e depois npm run dev) e entre em /admin.");
  console.log(
    "Na internet (Vercel), copie estas três linhas do .env para as variáveis do projeto.",
  );
  console.log(
    "A senha digitada continua visível acima; se quiser, limpe a tela com o comando cls.",
  );
}

principal().catch((erro: Error) => {
  console.error(`\nNada foi gravado: ${erro.message}`);
  process.exitCode = 1;
});
