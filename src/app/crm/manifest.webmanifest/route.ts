/** Manifiesto de la app del CRM (instalable en el móvil y el ordenador). Solo cubre /crm. */
export const dynamic = "force-static";

export function GET() {
  return Response.json(
    {
      id: "/crm",
      name: "Yidox CRM",
      short_name: "Yidox CRM",
      description: "Clientes, embudo, proyectos y cobros de Yidox Studio.",
      start_url: "/crm",
      scope: "/crm/",
      display: "standalone",
      orientation: "any",
      background_color: "#1c1c26",
      theme_color: "#1c1c26",
      lang: "es",
      icons: [
        { src: "/crm/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/crm/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "/crm/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
      shortcuts: [
        { name: "Embudo", url: "/crm/embudo" },
        { name: "Clientes", url: "/crm/clientes" },
        { name: "Cobros", url: "/crm/cobros" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } }
  );
}
