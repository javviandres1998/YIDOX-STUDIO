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

// Direcciones que NO son páginas en español: otros idiomas, CRM, API, archivos y metadatos.
const SPANISH_PATHS =
  "(?!(?:en|ca|es|crm|api|opinion|_next|opengraph-image|twitter-image|icon|apple-icon|favicon\\.ico|robots\\.txt|sitemap\\.xml)(?:/|$))(?!.*\\.[a-zA-Z0-9]{2,5}$).+";

// La cabecera Accept-Language empieza por el idioma preferido: "en-US,en;q=0.9,es;q=0.8".
const LANGUAGE_REDIRECTS = [
  { source: "/", has: [{ type: "cookie" as const, key: "yx-lang", value: "en" }], destination: "/en", permanent: false },
  { source: "/", has: [{ type: "cookie" as const, key: "yx-lang", value: "ca" }], destination: "/ca", permanent: false },
  {
    source: "/",
    has: [{ type: "header" as const, key: "accept-language", value: "en(?:[-_][a-zA-Z0-9]+)?(?:[,;].*)?" }],
    missing: [{ type: "cookie" as const, key: "yx-lang" }],
    destination: "/en",
    permanent: false,
  },
  {
    source: "/",
    has: [{ type: "header" as const, key: "accept-language", value: "ca(?:[-_][a-zA-Z0-9]+)?(?:[,;].*)?" }],
    missing: [{ type: "cookie" as const, key: "yx-lang" }],
    destination: "/ca",
    permanent: false,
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
      // El español va sin prefijo: /es/... lleva a la dirección de siempre.
      { source: "/es", destination: "/", permanent: true },
      { source: "/es/:path*", destination: "/:path*", permanent: true },
      // Idioma al entrar en la portada: primero el que eligió en el selector (cookie),
      // si no, el idioma del móvil u ordenador. Google (sin cookie ni idioma) ve el español.
      ...LANGUAGE_REDIRECTS,
    ];
  },
  async rewrites() {
    return {
      // Las páginas en español viven en /[lang]=es: se sirven sin el prefijo.
      beforeFiles: [
        { source: "/", destination: "/es" },
        { source: `/:path(${SPANISH_PATHS})`, destination: "/es/:path" },
      ],
      afterFiles: [],
      fallback: [],
    };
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
