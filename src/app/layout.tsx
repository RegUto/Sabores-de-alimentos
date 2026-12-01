import type { Metadata, Viewport } from "next";
import { t } from "@/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: t("app.nome"),
  description: t("app.descricao"),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
