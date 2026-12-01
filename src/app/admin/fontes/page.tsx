import Link from "next/link";
import { exigirAdmin } from "@/auth/dal";
import { estiloBotao, estiloLink } from "@/componentes/admin/campos";
import { AvisoDeSucesso, CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { SeloExemplo } from "@/componentes/SeloExemplo";
import { banco } from "@/dados/conexao";
import { listarFontesAdmin } from "@/dados/consultas/admin";
import { t } from "@/i18n";

async function Conteudo({ searchParams }: PageProps<"/admin/fontes">) {
  await exigirAdmin();
  const lista = await listarFontesAdmin(banco());
  return (
    <>
      <AvisoDeSucesso busca={searchParams} />
      <Link href="/admin/fontes/nova" className={`${estiloBotao} inline-block`}>
        {t("admin.nova")}
      </Link>
      {lista.length === 0 ? (
        <p className="mt-6">{t("admin.nenhum")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-stone-300 dark:divide-stone-600">
          {lista.map((f) => (
            <li key={f.id} className="py-3">
              <Link href={`/admin/fontes/${f.id}`} className={`${estiloLink} text-lg font-medium`}>
                {f.nome}
              </Link>{" "}
              {f.exemplo && <SeloExemplo />}
              <p className="text-stone-700 dark:text-stone-300">
                {t(`tipoFonte.${f.tipo}`)} · {t("campo.licenca")}: {f.licenca} ·{" "}
                {t("campo.usoComercial")} {t(`usoComercial.${f.usoComercial}`)} ·{" "}
                {t("admin.usos", { n: f.usos })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function Fontes(props: PageProps<"/admin/fontes">) {
  return (
    <CascaAdmin titulo={t("admin.fontes")}>
      <Conteudo {...props} />
    </CascaAdmin>
  );
}
