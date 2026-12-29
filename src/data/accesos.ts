/** Tipos de acceso que se guardan en la ficha de cada cliente. */
export const ACCESS_KINDS = [
  { id: "dominio", label: "Dominio" },
  { id: "hosting", label: "Hosting / servidor" },
  { id: "web", label: "Panel de la web" },
  { id: "correo", label: "Correo" },
  { id: "google", label: "Google (Business, Analytics…)" },
  { id: "redes", label: "Redes sociales" },
  { id: "pagos", label: "Pagos (Stripe, TPV…)" },
  { id: "otro", label: "Otro" },
] as const;

export type AccessKind = (typeof ACCESS_KINDS)[number]["id"];

export function accessKind(id: string) {
  return ACCESS_KINDS.find((kind) => kind.id === id) ?? ACCESS_KINDS[ACCESS_KINDS.length - 1];
}
