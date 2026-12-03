import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CartaoCombinacao } from "@/componentes/CartaoCombinacao";
import { COR_DO_TIPO } from "@/componentes/cores";
import { FormFiltros } from "@/componentes/FormFiltros";
import { MapaDeCombinacoes } from "@/componentes/MapaDeCombinacoes";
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
        <p className="font-mono text-sm text-texto-fraco">
          {nomeCategoria(ingrediente.categoria).toLowerCase()}
        </p>
        <h1 className="mt-1 flex flex-wrap items-center gap-3 text-3xl font-semibold text-destaque sm:text-4xl">
          {ingrediente.nome}
          {ingrediente.exemplo && <SeloExemplo />}
        </h1>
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
          {ingrediente.fonte && (
            <>
              <dt className="font-medium text-texto-fraco">{t("ingrediente.fonte")}:</dt>
              <dd className="text-texto-fraco">
                {ingrediente.fonte.nome} ({ingrediente.fonte.licenca})
                {ingrediente.referencia?.startsWith("http") && (
                  <>
                    {" · "}
                    <a
                      href={ingrediente.referencia}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-destaque"
                    >
                      {t("ingrediente.verReferencia")}
                    </a>
                  </>
                )}
              </dd>
            </>
          )}
        </dl>
      </header>

      {todas.length === 0 ? (
        <p className="mt-8 text-lg">{t("ingrediente.semCombinacoes")}</p>
      ) : (
        <>
          {/* O mapa mostra o que passa pelos filtros. A "key" o faz recomeçar quando eles mudam. */}
          <MapaDeCombinacoes
            key={`mapa-${JSON.stringify(filtros)}`}
            nome={ingrediente.nome}
            combinacoes={grupos.flatMap((g) => g.combinacoes)}
          />

          {/* A "key" faz o formulário ser montado de novo quando os filtros mudam
              (ex.: depois de "Limpar filtros"); sem isso as caixas mostrariam o filtro antigo. */}
          <FormFiltros key={JSON.stringify(filtros)} filtros={filtros} slug={slug} />

          {grupos.length === 0 && (
            <p className="mt-8 text-lg">{t("ingrediente.nenhumaComFiltros")}</p>
          )}

          {grupos.map((g) => (
            <section key={g.tipo} className="mt-8" aria-labelledby={`tipo-${g.tipo}`}>
              <h2
                id={`tipo-${g.tipo}`}
                className="flex items-baseline gap-2 text-2xl font-semibold"
                style={{ color: COR_DO_TIPO[g.tipo] }}
              >
                <span aria-hidden className="inline-block size-3 rounded-full bg-current" />
                {t(`tipo.${g.tipo}`)}{" "}
                <span className="text-lg font-normal text-texto-suave">
                  ({g.combinacoes.length})
                </span>
              </h2>
              <p className="text-texto-suave">{t(`tipo.${g.tipo}.explica`)}</p>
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
        <Link
          href="/"
          className="font-mono text-sm text-texto-suave underline underline-offset-4 hover:text-destaque"
        >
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
