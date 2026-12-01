import type { Metadata } from "next";

// A área admin não deve aparecer em buscadores (Google etc.).
// Atenção: a proteção de verdade NÃO fica aqui; fica em cada página e ação (exigirAdmin).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return children;
}
