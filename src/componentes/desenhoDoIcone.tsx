/**
 * O desenho do ícone do app: quadrado cor de cacau com a inicial do nome em amarelo maracujá.
 * Usado pelo ícone da aba do navegador e pelos ícones da tela inicial do celular.
 */
import { t } from "@/i18n";

export function DesenhoDoIcone({ tamanho }: { tamanho: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#221812",
        color: "#f6c85f",
        fontSize: tamanho * 0.6,
        fontWeight: 700,
        fontFamily: "sans-serif",
      }}
    >
      {t("app.nome").charAt(0)}
    </div>
  );
}
