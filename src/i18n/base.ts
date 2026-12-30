import { ui } from "@/i18n/ui";
import { clientCases } from "@/data/cases";
import { pricingPlans } from "@/data/pricing";
import { sectors } from "@/data/sectors";
import { servicePages } from "@/data/services";
import { automations } from "@/data/automations";
import { QUIZ_QUESTIONS, QUIZ_TEXT } from "@/data/quiz";
import { PROCESS_STEPS } from "@/data/process";
import { founder } from "@/data/collaborators";
import { towns } from "@/data/towns";

/**
 * Todos los textos de la web pública, en español. Cada idioma parte de aquí: se le aplican
 * su traducción (translations/<idioma>.json) y después los cambios hechos desde el CRM.
 */
export const BASE = {
  ui,
  cases: clientCases,
  pricing: pricingPlans,
  sectors,
  services: servicePages,
  towns,
  automations,
  quiz: { questions: QUIZ_QUESTIONS, text: QUIZ_TEXT },
  process: PROCESS_STEPS,
  founder: { role: founder.role, description: founder.description },
};
