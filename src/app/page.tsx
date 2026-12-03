import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { CaixaDeBusca } from "@/componentes/CaixaDeBusca";
import { COR_DO_TIPO } from "@/componentes/cores";
import { banco } from "@/dados/conexao";
import { carregarIndice } from "@/dados/consultas/indice";
import { TIPOS } from "@/dominio/combinacoes";
import { t } from "@/i18n";

/** Lê a lista de ingredientes do banco a cada visita (e não na hora de montar o site). */
async function BuscaComDados() {
  await connection();
  const indice = await carregarIndice(banco());
  return <CaixaDeBusca indice={indice} />;
}

/** Desenho decorativo: uma pequena "constelação" com as cores dos três tipos. */
function Constelacao() {
  const pontos = [
    { x: 22, y: 20, cor: COR_DO_TIPO.TRADICAO, r: 6 },
    { x: 96, y: 14, cor: COR_DO_TIPO.CONTRASTE, r: 5 },
    { x: 104, y: 64, cor: COR_DO_TIPO.QUIMICA, r: 4 },
    { x: 14, y: 70, cor: COR_DO_TIPO.CONTRASTE, r: 4 },
  ];
  return (
    <svg viewBox="0 0 120 84" className="h-20 w-auto" aria-hidden>
      {pontos.map((p, i) => (
        <line
          key={`l${i}`}
          className="mapa-linha"
          x1={60}
          y1={42}
          x2={p.x}
          y2={p.y}
          stroke={p.cor}
          strokeWidth={p.r / 2}
          strokeLinecap="round"
          style={{ transformOrigin: "60px 42px", animationDelay: `${i * 90}ms` }}
        />
      ))}
      <circle cx={60} cy={42} r={13} fill="var(--color-destaque)" />
      {pontos.map((p, i) => (
        <circle
          key={`c${i}`}
          className="mapa-no"
          cx={p.x}
          cy={p.y}
          r={p.r}
          fill={p.cor}
          style={{ animationDelay: `${350 + i * 90}ms` }}
        />
      ))}
    </svg>
  );
}

export default function Inicio() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <p className="font-titulo text-sm font-medium tracking-wide text-texto-suave">
        {t("app.nome").toLowerCase()}
        <span className="text-destaque">.</span>
      </p>

      <div className="mt-6 flex items-center justify-between gap-4">
        <h1 className="text-3xl leading-tight font-semibold text-destaque sm:text-4xl">
          {t("inicio.titulo")}
        </h1>
        <Constelacao />
      </div>
      <p className="mt-3 text-lg text-texto-suave">{t("inicio.subtitulo")}</p>

      <Suspense fallback={<p className="mt-6">{t("app.carregando")}</p>}>
        <BuscaComDados />
      </Suspense>

      {/* Os três jeitos de combinar, com as cores que aparecem no mapa. */}
      <section className="mt-12" aria-labelledby="tipos">
        <h2 id="tipos" className="text-lg font-medium text-texto">
          {t("inicio.tipos")}
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {TIPOS.map((tipo) => (
            <li key={tipo} className="rounded-xl border border-linha bg-superficie p-4">
              <p
                className="flex items-center gap-2 font-titulo font-medium"
                style={{ color: COR_DO_TIPO[tipo] }}
              >
                <span aria-hidden className="inline-block size-2.5 rounded-full bg-current" />
                {t(`tipo.${tipo}`)}
              </p>
              <p className="mt-1 text-texto-suave">{t(`tipo.${tipo}.explica`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-12 border-t border-linha pt-4 text-sm">
        <Link
          href="/creditos"
          className="text-texto-fraco underline underline-offset-4 hover:text-destaque"
        >
          {t("inicio.creditos")}
        </Link>
      </footer>
    </main>
  );
}
