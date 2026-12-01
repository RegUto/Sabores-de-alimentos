import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { criarLimite } from "@/auth/limite";
import { conferirSenha, gerarHash } from "@/auth/senha";
import { assinarSessao, lerCookie, sessaoValida } from "@/auth/sessao";

describe("lerCookie", () => {
  it("acha o cookie certo no cabeçalho", () => {
    expect(lerCookie("a=1; sabores_sessao=abc.def=; b=2", "sabores_sessao")).toBe("abc.def=");
    expect(lerCookie("a=1", "sabores_sessao")).toBeUndefined();
    expect(lerCookie("", "sabores_sessao")).toBeUndefined();
  });
});

describe("senha", () => {
  it("confere a senha certa e recusa a errada", async () => {
    const hash = await gerarHash("caldo de mocotó 123");
    expect(hash).not.toContain("caldo");
    expect(hash).not.toContain("$"); // o .env trataria $ como variável
    expect(await conferirSenha("caldo de mocotó 123", hash)).toBe(true);
    expect(await conferirSenha("caldo de mocoto 123", hash)).toBe(false);
  });

  it("recusa um resumo em formato estranho", async () => {
    expect(await conferirSenha("x", "qualquer-coisa")).toBe(false);
  });
});

describe("sessão", () => {
  const original = process.env.SESSION_SECRET;
  beforeEach(() => {
    process.env.SESSION_SECRET = "a".repeat(40);
  });
  afterEach(() => {
    process.env.SESSION_SECRET = original;
  });

  it("aceita o crachá que ela mesma assinou", async () => {
    expect(await sessaoValida(await assinarSessao())).toBe(true);
  });

  it("recusa crachá vazio, inventado ou assinado com outra chave", async () => {
    expect(await sessaoValida(undefined)).toBe(false);
    expect(await sessaoValida("abc.def.ghi")).toBe(false);
    const token = await assinarSessao();
    process.env.SESSION_SECRET = "b".repeat(40);
    expect(await sessaoValida(token)).toBe(false);
  });
});

describe("limite de tentativas", () => {
  it("bloqueia depois de 5 erros e libera depois de 15 minutos", () => {
    let agora = 0;
    const limite = criarLimite(() => agora);
    for (let i = 0; i < 5; i++) limite.registrarErro("ip");
    expect(limite.bloqueado("ip")).toBe(true);
    expect(limite.bloqueado("outro-ip")).toBe(false);
    agora += 15 * 60 * 1000 + 1;
    expect(limite.bloqueado("ip")).toBe(false);
  });
});
