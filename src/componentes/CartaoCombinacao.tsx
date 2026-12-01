import Link from "next/link";
import type { CombinacaoVista } from "@/dominio/combinacoes";
import { nomeCategoria, t } from "@/i18n";
import { Intensidade } from "./Intensidade";
import { SeloExemplo } from "./SeloExemplo";
import { SeloStatus } from "./SeloStatus";

/** Uma combinação: com quem, quanto, por quê, e de onde veio a informação. */
export function CartaoCombinacao({ c }: { c: CombinacaoVista }) {
  return (
    <li className="rounded-lg border border-stone-300 p-4 dark:border-stone-600">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-xl font-semibold">
          <Link
            href={`/ingrediente/${c.parceiro.slug}`}
            className="underline decoration-stone-400 underline-offset-4 hover:decoration-amber-700"
          >
            {c.parceiro.nome}
          </Link>
          <span className="ml-2 text-base font-normal text-stone-600 dark:text-stone-300">
            {nomeCategoria(c.parceiro.categoria)}
          </span>
        </h3>
        <Intensidade valor={c.intensidade} />
      </div>

      <p className="mt-2">{c.explicacao}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-base">
        <SeloStatus status={c.status} />
        {c.exemplo && <SeloExemplo />}
        <span className="text-stone-700 dark:text-stone-300">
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
