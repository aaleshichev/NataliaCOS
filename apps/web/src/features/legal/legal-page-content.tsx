import Link from "next/link";

import type { StorefrontLocale } from "@/content/storefront";
import type { LegalDraft } from "@/content/legal";

type LegalPageContentProps = {
  copy: LegalDraft;
  locale: StorefrontLocale;
};

export function LegalPageContent({ copy, locale }: LegalPageContentProps) {
  return (
    <main>
      <section className="bg-brand-pink/40 ps-page pe-page py-section">
        <div className="mx-auto max-w-4xl text-start">
          <p className="rounded-2xl border border-brand-turquoise-strong/30 bg-brand-white/80 p-4 text-sm font-semibold leading-6 text-brand-ink">
            {copy.draftLabel}
          </p>
          <h1 className="mt-content text-display text-brand-ink text-balance">{copy.title}</h1>
          <p className="mt-content text-body-lg text-brand-ink-muted">{copy.introduction}</p>
        </div>
      </section>

      <section className="ps-page pe-page py-section">
        <div className="mx-auto grid max-w-4xl gap-8 text-start">
          {copy.sections.map((section) => (
            <article
              className="rounded-[2rem] border border-brand-ink/10 bg-brand-white p-6 sm:p-8"
              key={section.title}
            >
              <h2 className="text-heading text-brand-ink">{section.title}</h2>
              <div className="mt-4 grid gap-3 leading-7 text-brand-ink-muted">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
          <Link
            className="inline-flex min-h-11 w-fit items-center justify-center rounded-full bg-brand-turquoise-strong px-6 py-3 font-semibold text-brand-white hover:bg-brand-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
            href={`/${locale}/contact#booking`}
          >
            {copy.backLabel}
          </Link>
        </div>
      </section>
    </main>
  );
}
