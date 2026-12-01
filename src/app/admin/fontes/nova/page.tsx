import { exigirAdmin } from "@/auth/dal";
import { CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { FormFonte } from "@/componentes/admin/Formularios";
import { t } from "@/i18n";

async function Conteudo() {
  await exigirAdmin();
  return <FormFonte />;
}

export default function NovaFonte() {
  return (
    <CascaAdmin titulo={`${t("admin.nova")}: ${t("campo.fonte").toLowerCase()}`}>
      <Conteudo />
    </CascaAdmin>
  );
}
