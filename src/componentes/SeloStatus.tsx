import type { Status } from "@/dominio/combinacoes";
import { t } from "@/i18n";

// Cores do selo: contorno e texto na cor do status, sobre o fundo escuro do app.
const ESTILO: Record<Status, string> = {
  VALIDADO_EM_COZINHA: "border-ok text-ok",
  REFERENCIADO: "border-info text-info",
  NAO_VERIFICADO: "border-dashed border-texto-fraco text-texto-suave",
};

const SIMBOLO: Record<Status, string> = {
  VALIDADO_EM_COZINHA: "✓",
  REFERENCIADO: "§",
  NAO_VERIFICADO: "?",
};

/** Selo que diz quanto se pode confiar na combinação. Usa símbolo + texto (não só cor). */
export function SeloStatus({ status }: { status: Status }) {
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-sm font-medium ${ESTILO[status]}`}>
      <span aria-hidden>{SIMBOLO[status]} </span>
      {t(`status.${status}`)}
    </span>
  );
}
