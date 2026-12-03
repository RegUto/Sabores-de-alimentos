import Link from "next/link";
import type { CombinacaoVista } from "@/dominio/combinacoes";
import { nomeCategoria, t } from "@/i18n";
import { COR_DO_TIPO } from "./cores";
import { Intensidade } from "./Intensidade";
import { SeloExemplo } from "./SeloExemplo";
import { SeloStatus } from "./SeloStatus";

/**
 * Uma combinação: com quem, quanto, por quê, e de onde veio a informação.
 * `titulo="p"` é usado embaixo do mapa, para não repetir um título de seção na página.
 */
export function CartaoCombinacao({
  c,
  titulo: Titulo = "h3",
}: {
  c: CombinacaoVista;
  titulo?: "h3" | "p";
}) {
  return (
    <li className="rounded-xl border border-linha bg-superficie p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <Titulo className="font-titulo text-xl font-medium">
          <span aria-hidden style={{ color: COR_DO_TIPO[c.tipo] }}>
            +{" "}
          </span>
          <Link
            href={`/ingrediente/${c.parceiro.slug}`}
            className="underline decoration-texto-fraco underline-offset-4 hover:decoration-destaque"
          >
            {c.parceiro.nome}
          </Link>
        </Titulo>
        <Intensidade valor={c.intensidade} />
      </div>

      <p className="mt-1 text-sm">
        <span className="font-medium" style={{ color: COR_DO_TIPO[c.tipo] }}>
          {t(`tipo.${c.tipo}`)}
        </span>
        <span className="text-texto-fraco"> · {nomeCategoria(c.parceiro.categoria)}</span>
      </p>

      <p className="mt-2">{c.explicacao}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-base">
        <SeloStatus status={c.status} />
        {c.exemplo && <SeloExemplo />}
        <span className="text-texto-suave">
          {t("fonte.rotulo")}:{" "}
          {c.fonte.url ? (
            <a
              href={c.fonte.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              {c.fonte.nome}
            </a>
          ) : (
            c.fonte.nome
          )}{" "}
          · {t("fonte.licenca")}: {c.fonte.licenca}
        </span>
      </div>
    </li>
  );
}
