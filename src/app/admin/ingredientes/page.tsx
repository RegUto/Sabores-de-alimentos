import Link from "next/link";
import { exigirAdmin } from "@/auth/dal";
import { estiloBotao, estiloLink } from "@/componentes/admin/campos";
import { AvisoDeSucesso, CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { SeloExemplo } from "@/componentes/SeloExemplo";
import { banco } from "@/dados/conexao";
import { listarIngredientesAdmin } from "@/dados/consultas/admin";
import { nomeCategoria, t } from "@/i18n";

async function Conteudo({ searchParams }: PageProps<"/admin/ingredientes">) {
  await exigirAdmin();
  const lista = await listarIngredientesAdmin(banco());
  return (
    <>
      <AvisoDeSucesso busca={searchParams} />
      <Link href="/admin/ingredientes/novo" className={`${estiloBotao} inline-block`}>
        {t("admin.novo")}
      </Link>
      {lista.length === 0 ? (
        <p className="mt-6">{t("admin.nenhum")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-stone-300 dark:divide-stone-600">
          {lista.map((i) => (
            <li key={i.id} className="flex flex-wrap items-baseline gap-x-3 py-3">
              <Link
                href={`/admin/ingredientes/${i.id}`}
                className={`${estiloLink} text-lg font-medium`}
              >
                {i.nome}
              </Link>
              {i.exemplo && <SeloExemplo />}
              <span className="text-stone-700 dark:text-stone-300">
                {nomeCategoria(i.categoria)} · {t("admin.usos", { n: i.combinacoes })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function Ingredientes(props: PageProps<"/admin/ingredientes">) {
  return (
    <CascaAdmin titulo={t("admin.ingredientes")}>
      <Conteudo {...props} />
    </CascaAdmin>
  );
}
