import { exigirAdmin } from "@/auth/dal";
import { CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { FormIngrediente } from "@/componentes/admin/Formularios";
import { t } from "@/i18n";

async function Conteudo() {
  await exigirAdmin();
  return <FormIngrediente />;
}

export default function NovoIngrediente() {
  return (
    <CascaAdmin titulo={`${t("admin.novo")}: ${t("busca.rotulo").toLowerCase()}`}>
      <Conteudo />
    </CascaAdmin>
  );
}
