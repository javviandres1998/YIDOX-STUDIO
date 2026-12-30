import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { Quiz } from "@/components/quiz/Quiz";
import { toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/que-necesito">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const { ui } = await getContent(lang);
  return pageMetadata({ lang, path: "/que-necesito", title: ui.quizPage.title, description: ui.quizPage.description });
}

export default async function QueNecesitoPage({ params }: Props) {
  const lang = toLocale((await params).lang);
  const t = await getContent(lang);
  const u = t.ui.quizPage;
  return (
    <section className="bg-brand-mist px-6 pb-24 pt-32 sm:pb-32 sm:pt-40">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">{u.eyebrow}</Eyebrow>
          <h1 className="mt-4 text-balance font-heading text-4xl font-medium leading-tight sm:text-5xl">{u.h1}</h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-brand-muted sm:text-lg">{u.lead}</p>
        </div>
        <div className="mt-12">
          <Quiz
            lang={lang}
            questions={t.quiz.questions}
            quizText={t.quiz.text}
            plans={t.pricing}
            t={t.ui.quiz}
            common={t.ui.common}
            maintenance={t.ui.common.maintenance}
          />
        </div>
      </div>
    </section>
  );
}
