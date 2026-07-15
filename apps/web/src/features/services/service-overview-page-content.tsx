import { BookingCtaLink } from "@/components/integrations/booking-cta-link";
import { VerifiedPhoto } from "@/components/media/verified-photo";
import { getStorefrontCopy, serviceSlugs, type StorefrontLocale } from "@/content/storefront";
import { verifiedPhotos } from "@/content/verified-content";

import { ServiceCard } from "./service-card";

type ServiceOverviewPageContentProps = {
  locale: StorefrontLocale;
};

export function ServiceOverviewPageContent({ locale }: ServiceOverviewPageContentProps) {
  const copy = getStorefrontCopy(locale);

  return (
    <main data-fragment-focus id="main-content" tabIndex={-1}>
      <section className="relative isolate overflow-hidden bg-brand-pink/40 ps-page pe-page py-section">
        <div
          aria-hidden="true"
          className="absolute -start-28 -top-24 -z-10 size-80 rounded-full bg-brand-white/80 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -end-28 bottom-[-35%] -z-10 size-96 rounded-full bg-brand-turquoise/15 blur-3xl"
        />
        <div className="mx-auto max-w-5xl text-start">
          <p className="text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
            {copy.shared.servicesEyebrow}
          </p>
          <h1 className="mt-cluster text-display text-brand-ink text-balance">
            {copy.shared.servicesTitle}
          </h1>
          <p className="mt-content max-w-3xl text-body-lg text-brand-ink-muted">
            {copy.shared.servicesIntro}
          </p>
        </div>
      </section>

      <section className="ps-page pe-page py-section" aria-label={copy.shared.servicesTitle}>
        <div className="mx-auto grid max-w-[90rem] gap-6 md:grid-cols-2 xl:grid-cols-3">
          {serviceSlugs.map((slug) => (
            <ServiceCard
              key={slug}
              locale={locale}
              service={copy.services[slug]}
              linkLabel={copy.shared.serviceDetails}
            />
          ))}
        </div>
      </section>

      <section className="bg-brand-pink/35 ps-page pe-page py-section">
        <div className="mx-auto grid max-w-5xl items-center gap-content lg:grid-cols-[0.82fr_1.18fr]">
          <figure className="relative aspect-[4/5] overflow-hidden rounded-[2.25rem] bg-brand-gray shadow-[0_1.5rem_5rem_rgba(31,51,49,0.12)]">
            <VerifiedPhoto
              asset={verifiedPhotos.p2FirstVisitSafeCrop}
              locale={locale}
              sizes="(min-width: 1024px) 41vw, 100vw"
            />
          </figure>
          <div className="text-start">
            <p className="text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
              {copy.shared.servicesEyebrow}
            </p>
            <h2 className="mt-cluster text-heading text-brand-ink">
              {copy.shared.firstVisitTitle}
            </h2>
            <p className="mt-content text-body-lg text-brand-ink-muted">
              {copy.shared.firstVisitBody}
            </p>
            <ol className="mt-content grid list-none gap-3">
              {copy.shared.firstVisitSteps.map((step, index) => (
                <li
                  key={step}
                  className="flex items-center gap-4 rounded-[1.25rem] border border-brand-white bg-brand-white/75 px-5 py-4 text-brand-ink shadow-sm"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-turquoise text-sm font-semibold text-brand-white">
                    <bdi dir="ltr">{index + 1}</bdi>
                  </span>
                  <span className="font-medium">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-brand-gray ps-page pe-page py-section">
        <div className="mx-auto flex max-w-4xl flex-col items-start gap-content rounded-[2rem] border border-brand-white bg-brand-white/75 p-7 text-start shadow-[0_2rem_6rem_rgba(31,51,49,0.06)] sm:p-10">
          <h2 className="text-heading text-brand-ink">{copy.home.contactTitle}</h2>
          <p className="max-w-2xl text-body-lg text-brand-ink-muted">{copy.home.contactBody}</p>
          <BookingCtaLink locale={locale} label={copy.shared.bookConsultation} />
        </div>
      </section>
    </main>
  );
}
