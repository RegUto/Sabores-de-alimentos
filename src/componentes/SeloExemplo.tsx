import { t } from "@/i18n";

/** Selo que marca dados fictícios de teste, para nunca serem confundidos com dados reais. */
export function SeloExemplo() {
  return (
    <span className="rounded border border-dashed border-texto-fraco px-1.5 text-sm font-semibold tracking-wide text-texto-suave uppercase">
      {t("selo.exemplo")}
    </span>
  );
}
