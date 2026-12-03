import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { SeloExemplo } from "@/componentes/SeloExemplo";
import { banco } from "@/dados/conexao";
import { listarCreditos } from "@/dados/consultas/creditos";
import { t } from "@/i18n";

export const metadata: Metadata = { title: t("creditos.titulo") };

/**
 * Créditos e licenças: de onde vem cada dado do app, montado a partir das fontes cadastradas.
 * Cumpre a exigência de citar a fonte e deixa a origem dos dados auditável por qualquer pessoa.
 */
async function Lista() {
  await connection();
  const fontes = (await listarCreditos(banco())).filter(
    (f) => f.ingredientes > 0 || f.combinacoes > 0,
  );
  if (fontes.length === 0) return <p className="mt-6">{t("creditos.vazio")}</p>;
  return (
    <ul className="mt-6 space-y-3">
      {fontes.map((f) => (
        <li key={f.id} className="rounded-xl border border-linha bg-superficie p-4">
          <p className="flex flex-wrap items-center gap-2 font-titulo text-lg font-medium">
            {f.url ? (
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-destaque"
              >
                {f.nome}
              </a>
            ) : (
              f.nome
            )}
            {f.exemplo && <SeloExemplo />}
          </p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-texto-suave">
            <dt>{t("fonte.licenca")}:</dt>
            <dd className="text-texto">{f.licenca}</dd>
            <dt>{t("creditos.tipo")}:</dt>
            <dd>{t(`tipoFonte.${f.tipo}`)}</dd>
            {f.acessadoEm && (
              <>
                <dt>{t("creditos.acessadoEm")}:</dt>
                <dd>{new Date(`${f.acessadoEm}T12:00:00`).toLocaleDateString("pt-BR")}</dd>
              </>
            )}
            <dt>{t("creditos.usadoEm")}:</dt>
            <dd>{t("creditos.contagem", { i: f.ingredientes, c: f.combinacoes })}</dd>
          </dl>
        </li>
      ))}
    </ul>
  );
}

export default function Creditos() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
      <nav>
        <Link
          href="/"
          className="font-mono text-sm text-texto-suave underline underline-offset-4 hover:text-destaque"
        >
          ← {t("ingrediente.voltar")}
        </Link>
      </nav>
      <h1 className="mt-4 text-3xl font-semibold text-destaque">{t("creditos.titulo")}</h1>
      <p className="mt-3 text-texto-suave">{t("creditos.explica")}</p>
      <Suspense fallback={<p className="mt-6">{t("app.carregando")}</p>}>
        <Lista />
      </Suspense>
    </main>
  );
}
