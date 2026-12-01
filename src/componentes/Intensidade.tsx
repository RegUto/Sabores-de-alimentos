import { t, type ChaveDeTexto } from "@/i18n";

/** Mostra a intensidade como ●●○ (com o texto completo para leitores de tela). */
export function Intensidade({ valor }: { valor: number }) {
  const nome = t(`intensidade.${valor}` as ChaveDeTexto);
  return (
    <span
      className="inline-flex items-center gap-1.5"
      title={t("intensidade.rotulo", { n: valor, nome })}
    >
      <span aria-hidden className="tracking-widest text-amber-700 dark:text-amber-400">
        {"●".repeat(valor)}
        <span className="text-stone-300 dark:text-stone-600">{"●".repeat(3 - valor)}</span>
      </span>
      <span className="sr-only">{t("intensidade.rotulo", { n: valor, nome })}</span>
      <span aria-hidden className="text-base text-stone-600 dark:text-stone-300">
        {nome}
      </span>
    </span>
  );
}
