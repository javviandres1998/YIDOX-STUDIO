import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Sin nonce a propósito: un nonce por petición exige renderizado dinámico
// (Next.js no puede inyectar el nonce en páginas generadas de forma estática
// en build time). Esta landing es estática por rendimiento/SEO, así que
// usamos la política "sin nonce" que la propia documentación de Next.js
// recomienda para ese caso: https://nextjs.org/docs/app/guides/content-security-policy
const isDev = process.env.NODE_ENV !== "production";

const cspHeader = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Solo en producción: en local (http://localhost) Safari intentaría pedir el CSS por https y la web saldría sin estilos.
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: cspHeader,
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // www.yidox-studio.cloud → yidox-studio.cloud (una sola dirección para Google).
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.yidox-studio.cloud" }],
        destination: "https://yidox-studio.cloud/:path*",
        permanent: true,
      },
      // Las antiguas "Solicitudes" del CRM ahora son oportunidades del embudo.
      { source: "/crm/solicitudes", destination: "/crm/embudo", permanent: false },
      { source: "/crm/solicitudes/:id", destination: "/crm/embudo/:id", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;

// En `next dev`, da acceso a la base de datos D1 local (getCloudflareContext).
initOpenNextCloudflareForDev();
