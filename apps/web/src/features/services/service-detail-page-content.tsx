import Link from "next/link";
import type { ReactNode } from "react";

import { BookingCtaLink } from "@/components/integrations/booking-cta-link";
import { VerifiedPhoto } from "@/components/media/verified-photo";
import { VideoFacade, type VideoCaptionLink } from "@/components/media/video-facade";
import type { ServiceCopy, StorefrontCopy, StorefrontLocale } from "@/content/storefront";
import { verifiedServiceVisuals, type VerifiedServiceVisual } from "@/content/verified-content";
import { getLegalNavigationCopy } from "@/content/legal";

type ServiceDetailPageContentProps = {
  locale: StorefrontLocale;
  service: ServiceCopy;
  shared: StorefrontCopy["shared"];
  fromNatalyaBlock: ReactNode;
  videoCaptions?: readonly VideoCaptionLink[];
  videoEmbedUrl?: string;
};

export function ServiceDetailPageContent({
  locale,
  service,
  shared,
  fromNatalyaBlock,
  videoCaptions,
  videoEmbedUrl,
}: ServiceDetailPageContentProps) {
  const legalCopy = getLegalNavigationCopy(locale);
  const visual: VerifiedServiceVisual = verifiedServiceVisuals[service.slug];
  const sections = [
    { title: shared.whoTitle, body: service.who },
    { title: shared.howTitle, body: service.how },
    { title: shared.whatTitle, body: service.what },
  ];

  return (
    <main data-fragment-focus id="main-content" tabIndex={-1}>
      <section className="relative isolate overflow-hidden bg-brand-pink/40 ps-page pe-page py-section">
        <div
          aria-hidden="true"
          className="absolute -end-24 -top-32 -z-10 size-96 rounded-full bg-brand-white/80 blur-3xl"
        />
        <div className="mx-auto grid max-w-[90rem] items-center gap-content lg:grid-cols-[minmax(0,1.08fr)_minmax(19rem,0.92fr)]">
          <div className="text-start">
            <Link
              href={`/${locale}/services`}
              prefetch={false}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-turquoise-strong underline decoration-brand-turquoise/50 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise"
            >
              {shared.backToServices}
            </Link>
            <p className="mt-content text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
              {service.eyebrow}
            </p>
            <h1 className="mt-cluster text-display text-brand-ink text-balance">{service.name}</h1>
            <p className="mt-content max-w-3xl text-body-lg text-brand-ink-muted">
              {service.summary}
            </p>
            <div className="mt-content flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <BookingCtaLink locale={locale} label={shared.bookService} service={service.slug} />
              <p className="rounded-full bg-brand-white px-5 py-3 text-sm font-semibold text-brand-ink shadow-sm">
                <bdi>{shared.priceFrom}</bdi>
              </p>
            </div>
            <Link
              className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-brand-turquoise-strong underline decoration-brand-turquoise-strong/45 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
              href={`/${locale}/legal/medical-disclaimer`}
              prefetch={false}
            >
              {legalCopy.medicalDisclaimer}
            </Link>
          </div>
          <figure className="relative aspect-[4/3] overflow-hidden rounded-[2.5rem] bg-brand-white shadow-[0_2rem_7rem_rgba(31,51,49,0.15)]">
            <VerifiedPhoto
              asset={visual.hero}
              locale={locale}
              preload={service.slug === "laser-hair-removal"}
              sizes="(min-width: 1024px) 46vw, 100vw"
            />
          </figure>
        </div>
      </section>

      <section className="ps-page pe-page py-section" aria-label={service.videoTitle}>
        <div className="mx-auto max-w-5xl">
          <VideoFacade
            captions={videoCaptions}
            title={service.videoTitle}
            placeholderLabel={shared.videoPlaceholder}
            playLabel={shared.playVideo}
            captionsPlaceholder={shared.captionsPending}
            embedUrl={videoEmbedUrl}
          />
        </div>
      </section>

      <section className="bg-brand-gray ps-page pe-page py-section">
        <div className="mx-auto grid max-w-[90rem] gap-5 lg:grid-cols-3">
          {sections.map((section, index) => (
            <article
              key={section.title}
              className="rounded-[2rem] border border-brand-white bg-brand-white/80 p-6 text-start shadow-[0_1rem_4rem_rgba(31,51,49,0.05)] sm:p-8"
            >
              <p className="text-caption font-semibold text-brand-turquoise-strong">
                <bdi dir="ltr">0{index + 1}</bdi>
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-brand-ink">{section.title}</h2>
              <p className="mt-4 leading-7 text-brand-ink-muted">{section.body}</p>
            </article>
          ))}
        </div>
      </section>

      {visual.supporting ? (
        <section className="ps-page pe-page pb-section" aria-label={service.name}>
          <figure className="relative mx-auto aspect-[16/8] max-w-6xl overflow-hidden rounded-[2.5rem] bg-brand-gray shadow-[0_1.5rem_5rem_rgba(31,51,49,0.12)]">
            <VerifiedPhoto
              asset={visual.supporting}
              locale={locale}
              sizes="(min-width: 1024px) 75vw, 100vw"
            />
          </figure>
        </section>
      ) : null}

      <section className="ps-page pe-page py-section">
        <div className="mx-auto max-w-5xl">{fromNatalyaBlock}</div>
      </section>

      <section className="bg-brand-pink/35 ps-page pe-page py-section">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-heading text-brand-ink">{shared.faqTitle}</h2>
          <div className="mt-content divide-y divide-brand-ink/10 overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-brand-white">
            {service.faq.map((item) => (
              <details key={item.question} className="group p-6 text-start sm:p-7">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="text-brand-turquoise-strong group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-3xl leading-7 text-brand-ink-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section
        className="bg-brand-ink ps-page pe-page py-section text-brand-white"
        data-focus-surface="dark"
      >
        <div className="mx-auto flex max-w-4xl flex-col items-start gap-content text-start">
          <h2 className="text-heading">{service.name}</h2>
          <p className="max-w-2xl text-body-lg text-brand-white/80">{service.summary}</p>
          <BookingCtaLink
            locale={locale}
            label={shared.bookService}
            service={service.slug}
            tone="light"
          />
        </div>
      </section>
    </main>
  );
}
