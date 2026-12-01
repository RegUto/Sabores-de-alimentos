import Link from "next/link";
import { exigirAdmin } from "@/auth/dal";
import { estiloBotao, estiloLink } from "@/componentes/admin/campos";
import { AvisoDeSucesso, CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { Intensidade } from "@/componentes/Intensidade";
import { SeloExemplo } from "@/componentes/SeloExemplo";
import { SeloStatus } from "@/componentes/SeloStatus";
import { banco } from "@/dados/conexao";
import { listarCombinacoesAdmin } from "@/dados/consultas/admin";
import { t } from "@/i18n";

async function Conteudo({ searchParams }: PageProps<"/admin/combinacoes">) {
  await exigirAdmin();
  const lista = await listarCombinacoesAdmin(banco());
  return (
    <>
      <AvisoDeSucesso busca={searchParams} />
      <Link href="/admin/combinacoes/nova" className={`${estiloBotao} inline-block`}>
        {t("admin.nova")}
      </Link>
      {lista.length === 0 ? (
        <p className="mt-6">{t("admin.nenhum")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-stone-300 dark:divide-stone-600">
          {lista.map((c) => (
            <li key={c.id} className="py-3">
              <Link
                href={`/admin/combinacoes/${c.id}`}
                className={`${estiloLink} text-lg font-medium`}
              >
                {c.nomeA} + {c.nomeB}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-base">
                <span>{t(`tipo.${c.tipo}`)}</span>
                <Intensidade valor={c.intensidade} />
                <SeloStatus status={c.status} />
                {c.exemplo && <SeloExemplo />}
                <span className="text-stone-700 dark:text-stone-300">
                  {t("campo.fonte")}: {c.fonte}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function Combinacoes(props: PageProps<"/admin/combinacoes">) {
  return (
    <CascaAdmin titulo={t("admin.combinacoes")}>
      <Conteudo {...props} />
    </CascaAdmin>
  );
}
