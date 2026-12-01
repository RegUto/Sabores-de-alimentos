import { exigirAdmin } from "@/auth/dal";
import { CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { FormCombinacao } from "@/componentes/admin/Formularios";
import { banco } from "@/dados/conexao";
import { opcoesDeCombinacao } from "@/dados/consultas/admin";
import { t } from "@/i18n";

async function Conteudo() {
  await exigirAdmin();
  const opcoes = await opcoesDeCombinacao(banco());
  return <FormCombinacao {...opcoes} />;
}

export default function NovaCombinacao() {
  return (
    <CascaAdmin titulo={`${t("admin.nova")}: ${t("admin.combinacoes").toLowerCase()}`}>
      <Conteudo />
    </CascaAdmin>
  );
}
