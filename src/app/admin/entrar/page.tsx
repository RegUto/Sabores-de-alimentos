import { FormEntrar } from "@/componentes/admin/Formularios";
import { t } from "@/i18n";

export const metadata = { robots: { index: false } };

export default function Entrar() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold">{t("entrar.titulo")}</h1>
      <FormEntrar />
    </main>
  );
}
