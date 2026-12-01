import Link from "next/link";
import { exigirAdmin } from "@/auth/dal";
import { Aviso, estiloLink } from "@/componentes/admin/campos";
import { CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { banco } from "@/dados/conexao";
import { contagens } from "@/dados/consultas/admin";
import { existeExemplo } from "@/dados/exemplo";
import { t } from "@/i18n";

async function Conteudo() {
  await exigirAdmin();
  const [n, temExemplo] = await Promise.all([contagens(banco()), existeExemplo(banco())]);
  return (
    <>
      {temExemplo && <Aviso tipo="erro">{t("admin.dicaExemplo")}</Aviso>}
      <p className="text-lg">
        {t("admin.resumo", { i: n.ingredientes, c: n.combinacoes, f: n.fontes })}
      </p>
      <ul className="mt-6 space-y-2 text-lg">
        <li>
          <Link href="/admin/ingredientes/novo" className={estiloLink}>
            {t("admin.novo")}: {t("admin.ingredientes").toLowerCase()}
          </Link>
        </li>
        <li>
          <Link href="/admin/combinacoes/nova" className={estiloLink}>
            {t("admin.nova")}: {t("admin.combinacoes").toLowerCase()}
          </Link>
        </li>
        <li>
          <Link href="/admin/fontes/nova" className={estiloLink}>
            {t("admin.nova")}: {t("admin.fontes").toLowerCase()}
          </Link>
        </li>
      </ul>
    </>
  );
}

export default function PainelAdmin() {
  return (
    <CascaAdmin titulo={t("admin.painel")}>
      <Conteudo />
    </CascaAdmin>
  );
}
