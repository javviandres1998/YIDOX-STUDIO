import Image from "next/image";
import { Eyebrow } from "@/components/Eyebrow";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { YidoxLogo } from "@/components/YidoxLogo";
import { collaborators, founder, type TeamMember } from "@/data/collaborators";

const BARS: Record<TeamMember["tone"], string> = {
  coral: "bg-brand-coral",
  teal: "bg-brand-teal",
  indigo: "bg-brand-indigo",
};

function MemberCard({ member }: { member: TeamMember }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-brand-surface">
      <span className={`h-1.5 w-full ${BARS[member.tone]}`} aria-hidden="true" />

      <div className="flex h-36 items-center justify-center border-b border-black/5 px-8">
        {member.logo ? (
          <Image
            src={member.logo.src}
            alt={`Logo de ${member.name}`}
            width={member.logo.width}
            height={member.logo.height}
            sizes="240px"
            className="max-h-24 w-auto max-w-[220px] object-contain"
          />
        ) : (
          <YidoxLogo variant="light" className="h-16 w-auto" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-muted">{member.label}</p>
        <h3 className="mt-2 font-heading text-xl font-medium leading-snug">{member.name}</h3>
        <p className="mt-4 text-sm font-medium text-brand-ink">{member.role}</p>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-muted">{member.description}</p>

        <a
          href={member.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 self-start text-sm font-semibold text-brand-ink underline decoration-black/20 underline-offset-4 transition-colors hover:text-brand-indigo-deep"
        >
          {member.linkLabel}
        </a>
      </div>
    </article>
  );
}

export function Team() {
  return (
    <section id="equipo" className="bg-brand-paper px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <Eyebrow>Con quién lo hacemos</Eyebrow>
          <h2 className="mt-4 max-w-3xl text-pretty font-heading text-3xl font-medium leading-tight sm:text-4xl">
            Un estudio pequeño, con las personas adecuadas para cada proyecto
          </h2>
          <div className="mt-6 flex max-w-3xl flex-col gap-4 text-base leading-relaxed text-brand-muted sm:text-lg">
            <p>
              Creemos que la IA no debería ser un lujo reservado a las grandes corporaciones.
              Nuestra misión es que cada empresa con la que trabajamos recupere tiempo, reduzca
              errores y pueda crecer sin ampliar el equipo solo para hacer tareas repetitivas.
            </p>
            <p>
              Además del equipo propio, colaboramos de forma habitual con dos empresas cercanas
              con las que compartimos proyectos e ideas.
            </p>
          </div>
        </RevealOnScroll>

        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
          {[founder, ...collaborators].map((member, index) => (
            <RevealOnScroll key={member.name} delay={index * 0.08}>
              <MemberCard member={member} />
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
