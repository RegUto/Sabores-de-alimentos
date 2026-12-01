import type { Metadata, Viewport } from "next";
import { RegistrarServiceWorker } from "@/componentes/RegistrarServiceWorker";
import { t } from "@/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: t("app.nome"), template: `%s · ${t("app.nome")}` },
  description: t("app.descricao"),
  appleWebApp: { capable: true, title: t("app.nome"), statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#92400e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        {children}
        <RegistrarServiceWorker />
      </body>
    </html>
  );
}
