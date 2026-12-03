import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAdmin } from "@/auth/dal";
import { estiloLink } from "@/componentes/admin/campos";
import { CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { BotaoApagar, FormIngrediente } from "@/componentes/admin/Formularios";
import { banco } from "@/dados/conexao";
import {
  listarIngredientesAdmin,
  obterIngredienteAdmin,
  opcoesDeCombinacao,
} from "@/dados/consultas/admin";
import { t } from "@/i18n";

async function Conteudo({ params }: PageProps<"/admin/ingredientes/[id]">) {
  await exigirAdmin();
  const id = Number((await params).id) || 0;
  const ingrediente = await obterIngredienteAdmin(banco(), id);
  if (!ingrediente) notFound();
  const usos = (await listarIngredientesAdmin(banco())).find((i) => i.id === id)?.combinacoes ?? 0;
  return (
    <>
      <p className="mb-4">
        <Link href={`/ingrediente/${ingrediente.slug}`} className={estiloLink}>
          {t("admin.verSite")} →
        </Link>
      </p>
      <FormIngrediente
        ingrediente={ingrediente}
        fontes={(await opcoesDeCombinacao(banco())).fontes}
      />
      <BotaoApagar
        qual="ingrediente"
        id={ingrediente.id}
        confirmacao={t("admin.confirmarApagarIngrediente", { nome: ingrediente.nome, n: usos })}
      />
    </>
  );
}

export default function EditarIngrediente(props: PageProps<"/admin/ingredientes/[id]">) {
  return (
    <CascaAdmin titulo={`${t("admin.editar")}: ${t("busca.rotulo").toLowerCase()}`}>
      <Conteudo {...props} />
    </CascaAdmin>
  );
}
