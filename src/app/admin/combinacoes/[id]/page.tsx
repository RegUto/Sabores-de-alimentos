import { notFound } from "next/navigation";
import { exigirAdmin } from "@/auth/dal";
import { CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { BotaoApagar, FormCombinacao } from "@/componentes/admin/Formularios";
import { banco } from "@/dados/conexao";
import { obterCombinacao, opcoesDeCombinacao } from "@/dados/consultas/admin";
import { t } from "@/i18n";

async function Conteudo({ params }: PageProps<"/admin/combinacoes/[id]">) {
  await exigirAdmin();
  const combinacao = await obterCombinacao(banco(), Number((await params).id) || 0);
  if (!combinacao) notFound();
  const opcoes = await opcoesDeCombinacao(banco());
  const nome = (id: number) => opcoes.ingredientes.find((i) => i.id === id)?.nome ?? "";
  return (
    <>
      <FormCombinacao combinacao={combinacao} {...opcoes} />
      <BotaoApagar
        qual="combinacao"
        id={combinacao.id}
        confirmacao={t("admin.confirmarApagar", {
          nome: `${nome(combinacao.ingredienteAId)} + ${nome(combinacao.ingredienteBId)}`,
        })}
      />
    </>
  );
}

export default function EditarCombinacao(props: PageProps<"/admin/combinacoes/[id]">) {
  return (
    <CascaAdmin titulo={`${t("admin.editar")}: ${t("admin.combinacoes").toLowerCase()}`}>
      <Conteudo {...props} />
    </CascaAdmin>
  );
}
