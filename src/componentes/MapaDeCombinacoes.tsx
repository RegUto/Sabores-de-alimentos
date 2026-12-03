"use client";

/**
 * Mapa de combinações: o ingrediente no centro e os parceiros em volta.
 * Tocar (ou Tab + Enter no teclado) num parceiro mostra o cartão com o "por quê" embaixo.
 * As regras de posição, grossura e traço ficam em src/dominio/mapa.ts.
 */
import { useMemo, useState } from "react";
import type { CombinacaoVista } from "@/dominio/combinacoes";
import { montarMapa, rotuloCurto, TRACO_POR_STATUS } from "@/dominio/mapa";
import { t } from "@/i18n";
import { CartaoCombinacao } from "./CartaoCombinacao";
import { COR_DO_TIPO } from "./cores";

export function MapaDeCombinacoes({
  nome,
  combinacoes,
}: {
  nome: string;
  combinacoes: CombinacaoVista[];
}) {
  const mapa = useMemo(() => montarMapa(combinacoes), [combinacoes]);
  const [escolhido, setEscolhido] = useState(0);
  if (mapa.nos.length === 0) return null;

  const atual = mapa.nos[escolhido] ?? mapa.nos[0]!;
  const { x: cx, y: cy, raio: rc } = mapa.centro;
  const origem = `${cx}px ${cy}px`;

  return (
    <section className="mt-6" aria-label={t("mapa.rotulo", { nome })}>
      <p className="text-center text-sm text-texto-fraco">{t("mapa.dica")}</p>
      <svg
        viewBox={`0 0 ${mapa.largura} ${mapa.altura}`}
        className="mx-auto block w-full max-w-md"
        role="group"
        aria-label={t("mapa.rotulo", { nome })}
      >
        {/* Linhas do centro até cada parceiro (crescem a partir do centro ao abrir). */}
        {mapa.nos.map((no, i) => (
          <line
            key={`l-${no.combinacao.id}`}
            className="mapa-linha"
            x1={cx}
            y1={cy}
            x2={no.x}
            y2={no.y}
            stroke={COR_DO_TIPO[no.combinacao.tipo]}
            strokeWidth={no.espessura}
            strokeDasharray={no.traco || undefined}
            strokeLinecap="round"
            opacity={i === escolhido ? 1 : 0.75}
            style={{ transformOrigin: origem, animationDelay: `${i * 60}ms` }}
          />
        ))}

        {/* O ingrediente da página, no centro. */}
        <circle cx={cx} cy={cy} r={rc} fill="var(--color-destaque)" />
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          fontSize={tamanhoDoNomeCentral(rotuloCurto(nome, 10))}
          fontFamily="var(--font-titulo)"
          fontWeight={600}
          fill="var(--color-fundo)"
          aria-hidden
        >
          {rotuloCurto(nome, 10)}
        </text>

        {/* Os parceiros: cada um é um botão. */}
        {mapa.nos.map((no, i) => {
          const c = no.combinacao;
          const ativo = i === escolhido;
          return (
            <g
              key={`n-${c.id}`}
              role="button"
              tabIndex={0}
              aria-pressed={ativo}
              aria-label={t("mapa.no", {
                nome: c.parceiro.nome,
                tipo: t(`tipo.${c.tipo}`),
                n: c.intensidade,
                status: t(`status.${c.status}`),
              })}
              className="mapa-no cursor-pointer"
              style={{ animationDelay: `${300 + i * 60}ms` }}
              onClick={() => setEscolhido(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setEscolhido(i);
                }
              }}
            >
              {/* Área de toque maior que a bolinha, para o dedo acertar fácil. */}
              <circle cx={no.x} cy={no.y} r={18} fill="transparent" />
              {ativo && (
                <circle
                  cx={no.x}
                  cy={no.y}
                  r={no.raio + 4}
                  fill="none"
                  stroke="var(--color-texto)"
                  strokeWidth={1.5}
                />
              )}
              <circle cx={no.x} cy={no.y} r={no.raio} fill={COR_DO_TIPO[c.tipo]} />
              <text
                x={no.x}
                y={no.rotuloY}
                textAnchor="middle"
                fontSize={12}
                fontWeight={ativo ? 600 : 400}
                fill={ativo ? "var(--color-texto)" : "var(--color-texto-suave)"}
              >
                {no.rotulo}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legenda: cor = tipo; traço = quanto foi verificado. */}
      <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-texto-fraco">
        {(["QUIMICA", "CONTRASTE", "TRADICAO"] as const).map((tipo) => (
          <li key={tipo} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="inline-block size-2.5 rounded-full"
              style={{ background: COR_DO_TIPO[tipo] }}
            />
            {t(`tipo.${tipo}`)}
          </li>
        ))}
      </ul>
      <ul className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-texto-fraco">
        {(["VALIDADO_EM_COZINHA", "REFERENCIADO", "NAO_VERIFICADO"] as const).map((status) => (
          <li key={status} className="flex items-center gap-1.5">
            <svg aria-hidden width="24" height="6">
              <line
                x1="2"
                y1="3"
                x2="22"
                y2="3"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray={TRACO_POR_STATUS[status] || undefined}
                strokeLinecap="round"
              />
            </svg>
            {t(`status.${status}`)}
          </li>
        ))}
      </ul>

      {mapa.ocultas > 0 && (
        <p className="mt-1 text-center text-sm text-texto-fraco">
          {t("mapa.ocultas", { n: mapa.ocultas })}
        </p>
      )}

      {/* O cartão do parceiro escolhido. */}
      <div className="mt-4" aria-live="polite">
        <ul>
          <CartaoCombinacao c={atual.combinacao} titulo="p" />
        </ul>
      </div>
    </section>
  );
}

/** A Unbounded é larga: nomes maiores ganham letra menor para caber na bolinha do centro. */
function tamanhoDoNomeCentral(rotulo: string): number {
  if (rotulo.length <= 5) return 13;
  if (rotulo.length <= 7) return 10.5;
  if (rotulo.length <= 9) return 8.5;
  return 7.5;
}
