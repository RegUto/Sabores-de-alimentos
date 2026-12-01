import { t } from "@/i18n";

/** Selo que marca dados fictícios de teste, para nunca serem confundidos com dados reais. */
export function SeloExemplo() {
  return (
    <span className="rounded border border-dashed border-stone-500 px-1.5 text-sm font-semibold tracking-wide text-stone-700 uppercase dark:text-stone-200">
      {t("selo.exemplo")}
    </span>
  );
}
