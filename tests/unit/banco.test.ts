import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { count, eq } from "drizzle-orm";
import type { Banco } from "@/dados/conexao";
import { apagarExemplo, criarExemplo, existeExemplo } from "@/dados/exemplo";
import { combinacoes, fontes, ingredientes } from "@/dados/schema";
import { bancoDeTeste } from "../ajuda/banco-de-teste";

let banco: Banco;
let fechar: () => Promise<void>;

beforeEach(async () => {
  ({ banco, fechar } = await bancoDeTeste());
});
afterEach(async () => {
  await fechar();
});

async function fonteReal() {
  const [f] = await banco
    .insert(fontes)
    .values({ nome: "Minha prática", tipo: "PRATICA_PROPRIA", licenca: "Própria" })
    .returning();
  return f!;
}

async function ingrediente(nome: string) {
  const [i] = await banco
    .insert(ingredientes)
    .values({ slug: nome, nome, nomeNormalizado: nome, categoria: "fruta" })
    .returning();
  return i!;
}

describe("regras do banco", () => {
  it("recusa a combinação gravada como B+A (o menor id tem que vir primeiro)", async () => {
    const f = await fonteReal();
    const a = await ingrediente("a");
    const b = await ingrediente("b");
    const base = { tipo: "QUIMICA" as const, intensidade: 2, explicacao: "x", fonteId: f.id };
    await expect(
      banco.insert(combinacoes).values({ ...base, ingredienteAId: b.id, ingredienteBId: a.id }),
    ).rejects.toThrow();
  });

  it("recusa o mesmo par com o mesmo tipo duas vezes, mas aceita outro tipo", async () => {
    const f = await fonteReal();
    const a = await ingrediente("a");
    const b = await ingrediente("b");
    const base = {
      intensidade: 2,
      explicacao: "x",
      fonteId: f.id,
      ingredienteAId: a.id,
      ingredienteBId: b.id,
    };
    await banco.insert(combinacoes).values({ ...base, tipo: "QUIMICA" });
    await expect(banco.insert(combinacoes).values({ ...base, tipo: "QUIMICA" })).rejects.toThrow();
    await banco.insert(combinacoes).values({ ...base, tipo: "TRADICAO" });
  });

  it("recusa intensidade fora de 1 a 3", async () => {
    const f = await fonteReal();
    const a = await ingrediente("a");
    const b = await ingrediente("b");
    await expect(
      banco.insert(combinacoes).values({
        tipo: "QUIMICA",
        intensidade: 4,
        explicacao: "x",
        fonteId: f.id,
        ingredienteAId: a.id,
        ingredienteBId: b.id,
      }),
    ).rejects.toThrow();
  });

  it("recusa fonte com licença em branco", async () => {
    await expect(
      banco.insert(fontes).values({ nome: "X", tipo: "OUTRO", licenca: "   " }),
    ).rejects.toThrow();
  });

  it("não deixa apagar uma fonte que está em uso", async () => {
    const f = await fonteReal();
    const a = await ingrediente("a");
    const b = await ingrediente("b");
    await banco.insert(combinacoes).values({
      tipo: "QUIMICA",
      intensidade: 1,
      explicacao: "x",
      fonteId: f.id,
      ingredienteAId: a.id,
      ingredienteBId: b.id,
    });
    await expect(banco.delete(fontes).where(eq(fontes.id, f.id))).rejects.toThrow();
  });
});

describe("dados de exemplo", () => {
  it("cria e apaga tudo, sem tocar nos dados reais", async () => {
    const real = await ingrediente("real");
    await criarExemplo(banco);
    expect(await existeExemplo(banco)).toBe(true);

    const r = await apagarExemplo(banco);
    expect(r.apagou).toBe(true);
    expect(await existeExemplo(banco)).toBe(false);

    const restantes = await banco.select().from(ingredientes);
    expect(restantes.map((i) => i.id)).toEqual([real.id]);
    const [c] = await banco.select({ n: count() }).from(combinacoes);
    expect(c!.n).toBe(0);
  });

  it("não apaga nada se uma combinação real estiver ligada a um exemplo", async () => {
    await criarExemplo(banco);
    const f = await fonteReal();
    const real = await ingrediente("zzz-real");
    const [exemplo] = await banco
      .select()
      .from(ingredientes)
      .where(eq(ingredientes.exemplo, true))
      .limit(1);
    await banco.insert(combinacoes).values({
      tipo: "TRADICAO",
      intensidade: 1,
      explicacao: "real",
      fonteId: f.id,
      ingredienteAId: exemplo!.id,
      ingredienteBId: real.id,
    });

    const r = await apagarExemplo(banco);
    expect(r.apagou).toBe(false);
    expect(await existeExemplo(banco)).toBe(true);
  });
});
