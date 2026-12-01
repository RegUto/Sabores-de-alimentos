import { ImageResponse } from "next/og";
import { DesenhoDoIcone } from "@/componentes/desenhoDoIcone";

/** Ícone da aba do navegador. */
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icone() {
  return new ImageResponse(<DesenhoDoIcone tamanho={32} />, size);
}
