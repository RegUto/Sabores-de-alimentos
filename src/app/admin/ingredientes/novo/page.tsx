import { exigirAdmin } from "@/auth/dal";
import { CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { FormIngrediente } from "@/componentes/admin/Formularios";
import { banco } from "@/dados/conexao";
import { opcoesDeCombinacao } from "@/dados/consultas/admin";
import { t } from "@/i18n";

async function Conteudo() {
  await exigirAdmin();
  const { fontes } = await opcoesDeCombinacao(banco());
  return <FormIngrediente fontes={fontes} />;
}

export default function NovoIngrediente() {
  return (
    <CascaAdmin titulo={`${t("admin.novo")}: ${t("busca.rotulo").toLowerCase()}`}>
      <Conteudo />
    </CascaAdmin>
  );
}
