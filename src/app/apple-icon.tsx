import { ImageResponse } from "next/og";
import { DesenhoDoIcone } from "@/componentes/desenhoDoIcone";

/** Ícone usado pelo iPhone ao "Adicionar à Tela de Início". */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function IconeApple() {
  return new ImageResponse(<DesenhoDoIcone tamanho={180} />, size);
}
