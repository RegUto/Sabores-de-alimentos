import { exigirAdmin } from "@/auth/dal";
import { CascaAdmin } from "@/componentes/admin/CascaAdmin";
import { FormImportar } from "@/componentes/admin/FormImportar";
import { t } from "@/i18n";

async function Conteudo() {
  await exigirAdmin();
  return <FormImportar />;
}

export default function Importar() {
  return (
    <CascaAdmin titulo={t("admin.importar")}>
      <Conteudo />
    </CascaAdmin>
  );
}
