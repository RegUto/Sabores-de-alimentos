import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { sair } from "@/app/admin/acoes";
import { t } from "@/i18n";
import { Aviso } from "./campos";

const MENU = [
  ["/admin", "admin.painel"],
  ["/admin/ingredientes", "admin.ingredientes"],
  ["/admin/combinacoes", "admin.combinacoes"],
  ["/admin/fontes", "admin.fontes"],
  ["/admin/importar", "admin.importar"],
] as const;

/** Moldura das páginas do admin: menu no topo e o conteúdo (que carrega depois). */
export function CascaAdmin({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
      <nav
        aria-label={t("admin.titulo")}
        className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-stone-300 pb-3 dark:border-stone-600"
      >
        {MENU.map(([href, chave]) => (
          <Link key={href} href={href} className="underline-offset-4 hover:underline">
            {t(chave)}
          </Link>
        ))}
        <span className="ml-auto flex items-center gap-4">
          <Link href="/" className="underline-offset-4 hover:underline">
            {t("admin.verSite")}
          </Link>
          <form action={sair}>
            <button type="submit" className="underline underline-offset-4">
              {t("admin.sair")}
            </button>
          </form>
        </span>
      </nav>
      <h1 className="mt-6 mb-4 text-3xl font-semibold">{titulo}</h1>
      <Suspense fallback={<p>{t("app.carregando")}</p>}>{children}</Suspense>
    </main>
  );
}

/** Mostra "Salvo." / "Apagado." depois de uma ação (vem no endereço: ?ok=salvo). */
export async function AvisoDeSucesso({
  busca,
}: {
  busca: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { ok } = await busca;
  if (ok === "salvo") return <Aviso tipo="ok">{t("admin.salvo")}</Aviso>;
  if (ok === "apagado") return <Aviso tipo="ok">{t("admin.apagado")}</Aviso>;
  return null;
}
