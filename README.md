# Yidox Studio — web corporativa

Landing de una sola página para **Yidox Studio**, agencia de inteligencia
artificial para pequeñas y medianas empresas. Next.js 16 (App Router) +
TypeScript + Tailwind CSS v4 + Framer Motion.

## Requisitos

- Node.js 20+ (recomendado usar la versión indicada en `.nvmrc` si la añades,
  o cualquier Node 20/22 LTS).
- npm.

## Puesta en marcha

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # build de producción
npm run start   # sirve el build de producción en local
npm run lint    # ESLint
```

## Variables de entorno

Copia `.env.example` a `.env.local` y rellena lo necesario para que el
formulario de contacto envíe emails de verdad (vía [Resend](https://resend.com)):

```bash
cp .env.example .env.local
```

| Variable | Para qué sirve | Obligatoria |
|---|---|---|
| `RESEND_API_KEY` | API key de Resend para poder enviar el email del formulario. | Sí, para que el envío de email funcione. Sin ella, `/api/contact` responde con un error controlado. |
| `RESEND_FROM_EMAIL` | Remitente verificado en Resend. Por defecto usa el remitente de pruebas `onboarding@resend.dev` (solo te lo envía a ti mismo). | No (tiene valor por defecto) |
| `CONTACT_TO_EMAIL` | Email al que llegan los mensajes del formulario. Por defecto `yidox.studio@gmail.com`. | No (tiene valor por defecto) |

`.env` y `.env.local` ya están en `.gitignore`: nunca los subas al repositorio.

## Dónde editar cada placeholder

Todo lo que falta por rellenar está marcado explícitamente con `TODO` en el
código para que sea fácil de encontrar (`grep -rn "TODO" src`).

| Qué | Dónde | Notas |
|---|---|---|
| Teléfono de contacto | `src/lib/site-config.ts` → `contact.phone` / `contact.phoneHref` | Ya configurado (`+34 717 12 82 99`). |
| Instagram | `src/lib/site-config.ts` → `social.instagram` | Ya configurado (`@yidox.studio`). |
| X (Twitter) | — | No se usa a propósito (decisión del negocio); no hay icono ni campo para ello. Si en el futuro se crea una cuenta, añade un campo `social.x` en `site-config.ts` y un icono en `Footer.tsx` siguiendo el patrón de Instagram/LinkedIn. |
| Enlace de Calendly | `src/lib/site-config.ts` → `booking.url` | Ya apunta a la cuenta de Calendly conectada. Cámbialo si usas otra. |
| Páginas legales | `src/app/aviso-legal/`, `src/app/privacidad/`, `src/app/cookies/` | Ya existen con contenido (RGPD/LSSI-CE estándar). Faltan por rellenar la razón social/NIF y la dirección fiscal completa (marcados como "pendiente de completar" en el propio texto). Recomendable que un profesional legal las revise antes de un lanzamiento serio. |
| **Capturas de las automatizaciones n8n** | `public/images/automations/` + `src/data/automations.ts` | Cada automatización tiene un `imagePath` (p. ej. `/images/automations/leads-formulario-crm.png`) y un `imageHint` que describe qué debería mostrar la captura. Mientras el archivo no exista, la galería muestra automáticamente una tarjeta de "captura pendiente". Para activar la imagen real: sube el archivo a `public/images/automations/`, y en `src/components/AutomationsGallery.tsx` sustituye el bloque del placeholder (marcado con un comentario) por un `<Image src={automation.imagePath} alt={automation.imageAlt} width={640} height={360} className="aspect-video w-full object-cover" loading="lazy" />`. |
| Ejemplos de automatizaciones | `src/data/automations.ts` | Los 7 casos son ejemplos editables pensados para ilustrar el tipo de trabajo que hace Yidox Studio. Sustitúyelos por casos reales de clientes cuando los tengas. |

## Seguridad

- Cabeceras HTTP de seguridad (HSTS, `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`) en `next.config.ts`.
- `Content-Security-Policy` con nonce por petición en `src/proxy.ts` (convención
  `proxy` de Next.js 16, antes `middleware`). En desarrollo se añade
  `'unsafe-eval'` solo porque React lo necesita para las herramientas de
  depuración; en producción no se incluye.
- Formulario de contacto: validación con Zod compartida entre cliente y
  servidor (`src/lib/validation.ts`), honeypot anti-bot y rate limiting básico
  en memoria (`src/lib/rate-limit.ts` — 5 solicitudes / 10 min por IP; para un
  límite robusto entre instancias serverless, sustituir por un store
  compartido tipo Upstash Redis cuando el tráfico lo justifique).
- Sin `dangerouslySetInnerHTML` en ningún componente. El JSON-LD
  (`src/components/JsonLd.tsx`) se renderiza como texto plano escapado, no
  como HTML.
- Ningún secreto se expone al cliente: `RESEND_API_KEY` solo se usa en
  `src/lib/email.ts`, importado únicamente desde el Route Handler del
  servidor (`src/app/api/contact/route.ts`).
- `npm audit` sin vulnerabilidades conocidas (se fuerzan versiones parcheadas
  de `postcss` y `sharp` vía `overrides` en `package.json`, ya que Next.js
  incluye internamente versiones antiguas de esas dependencias).

## Despliegue en Vercel

1. Sube el proyecto a un repositorio de GitHub/GitLab/Bitbucket.
2. Importa el repositorio en [vercel.com/new](https://vercel.com/new).
3. Configura las variables de entorno (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`,
   `CONTACT_TO_EMAIL`) en **Project Settings → Environment Variables**.
4. Añade el dominio `yidox-studio.cloud` en **Project Settings → Domains**.
5. Despliega. Verifica también el dominio remitente en
   [resend.com/domains](https://resend.com/domains) para poder enviar desde
   una dirección `@yidox-studio.cloud` en lugar del remitente de pruebas.

## Estructura

```
src/
  app/
    layout.tsx          Metadata base, fuentes, JSON-LD Organization, Nav + Footer
    page.tsx             Ensambla todas las secciones + generateMetadata
    sitemap.ts / robots.ts
    opengraph-image.tsx / twitter-image.tsx   Imagen OG generada por código
    api/contact/route.ts Endpoint del formulario (validación + honeypot + rate limit + Resend)
  components/
    Nav, Hero, HeroWordmarkReveal, Services, WhyAI, AutomationsGallery,
    Process, About, Contact, Footer, RevealOnScroll, JsonLd
  data/automations.ts    Ejemplos editables de automatizaciones n8n
  lib/                   site-config, validation, email, rate-limit, jsonld, og-image
  proxy.ts               CSP con nonce por petición
```

## Nota sobre la animación del Hero

La animación de entrada del wordmark "YIDOX STUDIO" (letra a letra, con
Framer Motion `staggerChildren`) es una primera versión deliberadamente
sencilla, tal y como se pidió: reproduce el texto del wordmark con la
tipografía de titulares en lugar de animar directamente los trazos del SVG
de marca (que usa formas abstractas difíciles de separar por letra sin
redibujarlo). Los archivos de logo originales (`yidox_studio_logo.svg` y
`yidox_studio_logo_dark.svg`) se usan tal cual en el Nav y el Footer.
