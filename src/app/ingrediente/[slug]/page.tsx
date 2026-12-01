import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CartaoCombinacao } from "@/componentes/CartaoCombinacao";
import { FormFiltros } from "@/componentes/FormFiltros";
import { SeloExemplo } from "@/componentes/SeloExemplo";
import { banco } from "@/dados/conexao";
import { buscarIngrediente, listarCombinacoes } from "@/dados/consultas/ingrediente";
import { filtrarEAgrupar, lerFiltros } from "@/dominio/combinacoes";
import { nomeCategoria, t } from "@/i18n";

type Props = PageProps<"/ingrediente/[slug]">;

/** Título da aba: "Maracujá · Sabores". */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const ingrediente = await buscarIngrediente(banco(), (await params).slug);
  return { title: ingrediente?.nome ?? t("ingrediente.naoEncontrado") };
}

/** Lê o banco a cada visita (e não na hora de montar o site). */
async function Conteudo({ params, searchParams }: Props) {
  await connection();
  const { slug } = await params;
  const filtros = lerFiltros(await searchParams);

  const ingrediente = await buscarIngrediente(banco(), slug);
  if (!ingrediente) notFound();

  const todas = await listarCombinacoes(banco(), ingrediente.id);
  const grupos = filtrarEAgrupar(todas, filtros);

  return (
    <>
      <header>
        <h1 className="flex flex-wrap items-center gap-3 text-3xl font-semibold">
          {ingrediente.nome}
          {ingrediente.exemplo && <SeloExemplo />}
        </h1>
        <p className="mt-1 text-stone-600 dark:text-stone-300">
          {nomeCategoria(ingrediente.categoria)}
        </p>
        {ingrediente.descricao && <p className="mt-3">{ingrediente.descricao}</p>}

        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          {ingrediente.sinonimos.length > 0 && (
            <>
              <dt className="font-medium">{t("ingrediente.sinonimos")}:</dt>
              <dd>
                {ingrediente.sinonimos
                  .map((s) => (s.regiao ? `${s.nome} (${s.regiao})` : s.nome))
                  .join(", ")}
              </dd>
            </>
          )}
          {ingrediente.nomeIngles && (
            <>
              <dt className="font-medium">{t("ingrediente.nomeIngles")}:</dt>
              <dd lang="en">{ingrediente.nomeIngles}</dd>
            </>
          )}
          {ingrediente.origem && (
            <>
              <dt className="font-medium">{t("ingrediente.origem")}:</dt>
              <dd>{ingrediente.origem}</dd>
            </>
          )}
        </dl>
      </header>

      {todas.length === 0 ? (
        <p className="mt-8 text-lg">{t("ingrediente.semCombinacoes")}</p>
      ) : (
        <>
          {/* A "key" faz o formulário ser montado de novo quando os filtros mudam
              (ex.: depois de "Limpar filtros"); sem isso as caixas mostrariam o filtro antigo. */}
          <FormFiltros key={JSON.stringify(filtros)} filtros={filtros} slug={slug} />

          {grupos.length === 0 && (
            <p className="mt-8 text-lg">{t("ingrediente.nenhumaComFiltros")}</p>
          )}

          {grupos.map((g) => (
            <section key={g.tipo} className="mt-8" aria-labelledby={`tipo-${g.tipo}`}>
              <h2 id={`tipo-${g.tipo}`} className="text-2xl font-semibold">
                {t(`tipo.${g.tipo}`)}{" "}
                <span className="text-lg font-normal text-stone-600 dark:text-stone-300">
                  ({g.combinacoes.length})
                </span>
              </h2>
              <p className="text-stone-600 dark:text-stone-300">{t(`tipo.${g.tipo}.explica`)}</p>
              <ul className="mt-3 space-y-3">
                {g.combinacoes.map((c) => (
                  <CartaoCombinacao key={c.id} c={c} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </>
  );
}

export default function PaginaIngrediente(props: Props) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
      <nav>
        <Link href="/" className="text-lg underline underline-offset-4">
          ← {t("ingrediente.voltar")}
        </Link>
      </nav>
      <div className="mt-4">
        <Suspense fallback={<p>{t("app.carregando")}</p>}>
          <Conteudo {...props} />
        </Suspense>
      </div>
    </main>
  );
}
