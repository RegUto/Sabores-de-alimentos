import type { Status } from "@/dominio/combinacoes";
import { t } from "@/i18n";

// Cores com bom contraste entre texto e fundo, no modo claro e no escuro.
const ESTILO: Record<Status, string> = {
  VALIDADO_EM_COZINHA:
    "border-green-800 bg-green-50 text-green-900 dark:border-green-400 dark:bg-green-950 dark:text-green-100",
  REFERENCIADO:
    "border-sky-800 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-950 dark:text-sky-100",
  NAO_VERIFICADO:
    "border-stone-500 bg-stone-100 text-stone-800 dark:border-stone-400 dark:bg-stone-800 dark:text-stone-100",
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
