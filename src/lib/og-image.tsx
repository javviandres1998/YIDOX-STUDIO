/**
 * Contenido visual compartido por opengraph-image.tsx y twitter-image.tsx.
 * Se renderiza con Satori (next/og), que exige `display: flex` explícito en
 * cada nodo en lugar del `block` por defecto del navegador.
 */
export function OgImageContent() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0A0A0A",
        color: "#FFFFFF",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", fontSize: 68, fontWeight: 600, letterSpacing: 6 }}>
        YIDOX STUDIO
      </div>
      <div style={{ display: "flex", marginTop: 28, fontSize: 26, color: "#22C55E" }}>
        Agencia de Inteligencia Artificial para Empresas
      </div>
      <div style={{ display: "flex", marginTop: 40, width: 120, height: 4, backgroundColor: "#22C55E" }} />
    </div>
  );
}
