import { notFound } from "next/navigation";
import { exigirAdmin } from "@/auth/dal";
import { CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { BotaoApagar, FormFonte } from "@/componentes/admin/Formularios";
import { banco } from "@/dados/conexao";
import { obterFonte } from "@/dados/consultas/admin";
import { t } from "@/i18n";

async function Conteudo({ params }: PageProps<"/admin/fontes/[id]">) {
  await exigirAdmin();
  const fonte = await obterFonte(banco(), Number((await params).id) || 0);
  if (!fonte) notFound();
  return (
    <>
      <FormFonte fonte={fonte} />
      <BotaoApagar
        qual="fonte"
        id={fonte.id}
        confirmacao={t("admin.confirmarApagar", { nome: fonte.nome })}
      />
    </>
  );
}

export default function EditarFonte(props: PageProps<"/admin/fontes/[id]">) {
  return (
    <CascaAdmin titulo={`${t("admin.editar")}: ${t("campo.fonte").toLowerCase()}`}>
      <Conteudo {...props} />
    </CascaAdmin>
  );
}
