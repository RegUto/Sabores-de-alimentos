import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cabecalhoDoModelo } from "@/dados/importacao";
import { TIPOS_IMPORTACAO } from "@/dominio/csv";

describe("modelos de planilha para baixar (public/modelos)", () => {
  it.each(TIPOS_IMPORTACAO)("o modelo de %s tem as colunas que a importação espera", (tipo) => {
    const texto = readFileSync(`public/modelos/${tipo}.csv`, "utf8").replace(/^﻿/, "").trim();
    expect(texto).toBe(cabecalhoDoModelo(tipo));
  });
});
