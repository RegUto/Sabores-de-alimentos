import type { MetadataRoute } from "next";
import { t } from "@/i18n";

/** Dados para "instalar" o app na tela inicial do celular. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: t("app.nome"),
    short_name: t("app.nome"),
    description: t("app.descricao"),
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#221812",
    theme_color: "#221812",
    icons: [
      { src: "/icones/192", sizes: "192x192", type: "image/png" },
      { src: "/icones/512", sizes: "512x512", type: "image/png" },
      { src: "/icones/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
