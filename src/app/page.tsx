import { Suspense } from "react";
import { connection } from "next/server";
import { CaixaDeBusca } from "@/componentes/CaixaDeBusca";
import { banco } from "@/dados/conexao";
import { carregarIndice } from "@/dados/consultas/indice";
import { t } from "@/i18n";

/** Lê a lista de ingredientes do banco a cada visita (e não na hora de montar o site). */
async function BuscaComDados() {
  await connection();
  const indice = await carregarIndice(banco());
  return <CaixaDeBusca indice={indice} />;
}

export default function Inicio() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <h1 className="text-3xl font-semibold">{t("inicio.titulo")}</h1>
      <p className="mt-2 text-lg">{t("inicio.subtitulo")}</p>
      <Suspense fallback={<p className="mt-6">{t("app.carregando")}</p>}>
        <BuscaComDados />
      </Suspense>
    </main>
  );
}
