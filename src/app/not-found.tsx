import Link from "next/link";
import { t } from "@/i18n";

/** Página mostrada quando o endereço não existe (ex.: ingrediente apagado). */
export default function NaoEncontrado() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <h1 className="text-2xl font-semibold">{t("ingrediente.naoEncontrado")}</h1>
      <p className="mt-4">
        <Link href="/" className="text-lg underline underline-offset-4">
          ← {t("ingrediente.voltar")}
        </Link>
      </p>
    </main>
  );
}
