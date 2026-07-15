import Link from "next/link";

import type { StorefrontLocale } from "@/content/storefront";
import type { LegalDraft } from "@/content/legal";

type LegalPageContentProps = {
  copy: LegalDraft;
  locale: StorefrontLocale;
};

export function LegalPageContent({ copy, locale }: LegalPageContentProps) {
  return (
    <main data-fragment-focus data-legal-status="draft" id="main-content" tabIndex={-1}>
      <section className="bg-brand-pink/40 ps-page pe-page py-section">
        <div className="mx-auto max-w-4xl text-start">
          <aside
            aria-label={copy.versionLabel}
            className="rounded-2xl border-2 border-amber-800/35 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
          >
            <p className="font-bold">{copy.draftLabel}</p>
            <p className="mt-1">
              {copy.versionLabel} · {copy.lastUpdatedLabel}
            </p>
          </aside>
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
