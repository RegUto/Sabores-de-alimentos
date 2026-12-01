/**
 * Ícones do app para a tela inicial do celular: /icones/192 e /icones/512.
 * Gerados na hora de montar o site (não precisam de arquivo de imagem).
 */
import { ImageResponse } from "next/og";
import { DesenhoDoIcone } from "@/componentes/desenhoDoIcone";

const TAMANHOS = ["192", "512"];

export function generateStaticParams() {
  return TAMANHOS.map((tamanho) => ({ tamanho }));
}

export async function GET(_pedido: Request, ctx: RouteContext<"/icones/[tamanho]">) {
  const { tamanho } = await ctx.params;
  if (!TAMANHOS.includes(tamanho)) return new Response("Não encontrado", { status: 404 });
  const n = Number(tamanho);
  return new ImageResponse(<DesenhoDoIcone tamanho={n} />, { width: n, height: n });
}
