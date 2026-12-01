import { t } from "@/i18n";

export default function Inicio() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <h1 className="text-3xl font-semibold">{t("inicio.titulo")}</h1>
      <p className="mt-2 text-lg">{t("inicio.subtitulo")}</p>
    </main>
  );
}
