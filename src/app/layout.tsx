import type { Metadata, Viewport } from "next";
import { Unbounded, Work_Sans } from "next/font/google";
import { RegistrarServiceWorker } from "@/componentes/RegistrarServiceWorker";
import { t } from "@/i18n";
import "./globals.css";

// As fontes são baixadas na hora de montar o site e servidas pelo próprio app
// (nada é pedido ao Google quando alguém abre a página, e funciona offline).
// Licença das duas: SIL Open Font License, que permite uso comercial.
const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--fonte-unbounded",
  display: "swap",
});
const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--fonte-work-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: t("app.nome"), template: `%s · ${t("app.nome")}` },
  description: t("app.descricao"),
  appleWebApp: { capable: true, title: t("app.nome"), statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#221812",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${unbounded.variable} ${workSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <RegistrarServiceWorker />
      </body>
    </html>
  );
}
