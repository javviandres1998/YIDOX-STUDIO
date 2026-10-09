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
        backgroundColor: "#F5F3EF",
        color: "#1C1C26",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", fontSize: 68, fontWeight: 600, letterSpacing: 6 }}>
        YIDOX STUDIO
      </div>
      <div style={{ display: "flex", marginTop: 28, fontSize: 26, color: "#57534E" }}>
        Agencia de Inteligencia Artificial para Empresas
      </div>
      <div style={{ display: "flex", marginTop: 40 }}>
        <div style={{ display: "flex", width: 56, height: 6, backgroundColor: "#FF6B4A" }} />
        <div style={{ display: "flex", width: 56, height: 6, backgroundColor: "#2DD4BF" }} />
        <div style={{ display: "flex", width: 56, height: 6, backgroundColor: "#6366F1" }} />
      </div>
    </div>
  );
}
