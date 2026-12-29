import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { getReviewRequest, getReviewSettings } from "@/lib/reviews";
import { YidoxLogo } from "@/components/YidoxLogo";
import { ReviewForm } from "@/components/site/ReviewForm";

export const metadata: Metadata = {
  title: "Tu opinión · Yidox Studio",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** Página personal para que un cliente deje su opinión (enlace que se le envía al entregar). */
export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const request = await getReviewRequest(token);
  if (!request) notFound();
  if (!request.answered_at) {
    const db = await getDb();
    await db.prepare("UPDATE review_requests SET opened_at = COALESCE(opened_at, datetime('now')) WHERE id = ?").bind(request.id).run();
  }
  const { googleReviewUrl } = await getReviewSettings();
  const first = (request.contact_name || "").split(" ")[0];

  return (
    <main className="flex flex-1 items-start justify-center px-5 py-12 sm:items-center sm:py-20">
      <div className="w-full max-w-xl">
        <YidoxLogo variant="light" layout="horizontal" tagline={false} className="h-8 w-auto" />
        <div className="mt-8 rounded-3xl border border-black/10 bg-brand-surface p-6 shadow-sm sm:p-10">
          {request.answered_at ? (
            <ReviewForm token={token} googleReviewUrl={googleReviewUrl} alreadyAnswered />
          ) : (
            <>
              <h1 className="font-heading text-2xl font-medium leading-tight sm:text-3xl">
                {first ? `${first}, ¿qué` : "¿Qué"} tal ha ido{request.project_name ? ` «${request.project_name}»` : ""}?
              </h1>
              <p className="mt-3 text-brand-muted">
                Tu opinión nos ayuda a mejorar y a que otros negocios nos conozcan. Es solo un minuto.
              </p>
              <ReviewForm token={token} googleReviewUrl={googleReviewUrl} company={request.client_name} />
            </>
          )}
        </div>
      </div>
    </main>
  );
}
