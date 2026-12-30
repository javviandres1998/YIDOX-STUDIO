import { ImageResponse } from "next/og";
import { toneColor } from "@/data/blog";
import { getPublishedPost } from "@/lib/blog";

const size = { width: 1200, height: 630 };

/**
 * Portada automática para redes (LinkedIn, WhatsApp…) y para Google: el título sobre los colores de Yidox.
 * Dirección fija: /blog/<slug>/portada
 */
export async function GET(_request: Request, { params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const post = await getPublishedPost(slug, lang).catch(() => null);
  const title = post?.title ?? "Blog de Yidox Studio";
  const color = toneColor(post?.tone ?? "coral");
  const fontSize = title.length > 90 ? 52 : title.length > 60 ? 60 : 68;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#1C1C26",
          backgroundImage: `radial-gradient(circle at 92% 8%, ${color}AA 0%, ${color}00 45%), radial-gradient(circle at 5% 110%, #6366F155 0%, #6366F100 40%)`,
          color: "#F5F3EF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 8, color: "#F5F3EFAA" }}>YIDOX STUDIO · BLOG</div>
        <div style={{ display: "flex", fontSize, fontWeight: 600, lineHeight: 1.15, letterSpacing: -1, maxWidth: 1000 }}>{title}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", width: 64, height: 8, borderRadius: 8, backgroundColor: "#FF6B4A", marginRight: 10 }} />
            <div style={{ display: "flex", width: 64, height: 8, borderRadius: 8, backgroundColor: "#2DD4BF", marginRight: 10 }} />
            <div style={{ display: "flex", width: 64, height: 8, borderRadius: 8, backgroundColor: "#6366F1" }} />
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#F5F3EFAA" }}>yidox-studio.cloud</div>
        </div>
      </div>
    ),
    { ...size, headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } }
  );
}
