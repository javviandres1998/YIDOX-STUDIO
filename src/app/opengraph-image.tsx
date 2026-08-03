import { ImageResponse } from "next/og";
import { OgImageContent } from "@/lib/og-image";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Yidox Studio — Agencia de Inteligencia Artificial para Empresas";

export default function Image() {
  return new ImageResponse(<OgImageContent />, { ...size });
}
