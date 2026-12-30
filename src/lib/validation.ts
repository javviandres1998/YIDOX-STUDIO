import { z } from "zod";

// Sin "JIT": zod no intenta usar Function(), que la política de seguridad (CSP) de la web prohíbe.
z.config({ jitless: true });
import { INTEREST_VALUES } from "@/data/pricing";

/**
 * Esquema compartido entre el formulario (cliente) y el endpoint /api/contact
 * (servidor), para que la validación sea siempre la misma en ambos sitios.
 *
 * `website` es un campo honeypot: un campo oculto que un usuario real nunca
 * rellena, pero que los bots de spam suelen completar automáticamente.
 */
export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Escribe tu nombre completo.")
    .max(100, "El nombre es demasiado largo."),
  email: z
    .string()
    .trim()
    .min(1, "Introduce tu email.")
    .email("Introduce un email válido.")
    .max(200, "El email es demasiado largo."),
  company: z
    .string()
    .trim()
    .max(150, "El nombre de la empresa es demasiado largo.")
    .optional()
    .or(z.literal("")),
  interest: z.enum(INTEREST_VALUES).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Cuéntanos un poco más (mínimo 10 caracteres).")
    .max(3000, "El mensaje es demasiado largo (máximo 3000 caracteres)."),
  // Sin `.max(0)` a propósito: si lo rechazáramos aquí, un bot recibiría un
  // 400 (una pista de que algo falló). En su lugar, dejamos que pase la
  // validación y es /api/contact quien, al ver este campo relleno, responde
  // `{ ok: true }` sin enviar ningún email — de cara al bot, parece que ha
  // funcionado.
  website: z.string().max(500).optional().or(z.literal("")),
  /** Idioma de la página desde la que se envía. */
  lang: z.enum(["es", "ca", "en"]).optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const contactFormDefaultValues: ContactFormValues = {
  name: "",
  email: "",
  company: "",
  interest: "",
  message: "",
  website: "",
};
