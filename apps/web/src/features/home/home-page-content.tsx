import Link from "next/link";
import type { ReactNode } from "react";

import { BookingCtaLink } from "@/components/integrations/booking-cta-link";
import { TypeAHero } from "@/components/media/type-a-hero";
import { getStorefrontCopy, serviceSlugs, type StorefrontLocale } from "@/content/storefront";
import { TrustShelf } from "@/features/about/trust-shelf";
import { ServiceCard } from "@/features/services/service-card";

type HomePageContentProps = {
  locale: StorefrontLocale;
  fromNatalyaBlock: ReactNode;
  heroVideoSrc?: string;
  heroPosterSrc?: string;
};

export function HomePageContent({
  locale,
  fromNatalyaBlock,
  heroVideoSrc,
  heroPosterSrc,
}: HomePageContentProps) {
  const copy = getStorefrontCopy(locale);

  return (
    <main>
      <TypeAHero
        eyebrow={copy.home.eyebrow}
        title={copy.home.title}
        introduction={copy.home.introduction}
        placeholderLabel={copy.home.heroPlaceholder}
        videoSrc={heroVideoSrc}
        posterSrc={heroPosterSrc}
        primaryAction={<BookingCtaLink locale={locale} label={copy.home.primaryCta} tone="light" />}
        secondaryAction={
          <Link
            href={`/${locale}/services`}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-brand-white/65 bg-transparent px-6 py-3 text-sm font-semibold text-brand-white transition hover:bg-brand-white hover:text-brand-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise"
          >
            {copy.home.secondaryCta}
          </Link>
        }
      />

      <section className="ps-page pe-page py-section">
        <div className="mx-auto grid max-w-[90rem] items-start gap-content lg:grid-cols-[0.8fr_1.2fr]">
          <div className="text-start">
            <p className="text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
              {copy.home.philosophyEyebrow}
            </p>
            <h2 className="mt-cluster text-heading text-brand-ink text-balance">
              {copy.home.philosophyTitle}
            </h2>
            <p className="mt-content text-body-lg text-brand-ink-muted">
              {copy.home.philosophyBody}
            </p>
            <Link
              href={`/${locale}/about`}
              className="mt-content inline-flex min-h-11 items-center rounded-full border border-brand-ink px-5 py-2.5 text-sm font-semibold text-brand-ink transition hover:bg-brand-ink hover:text-brand-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise"
            >
              {copy.about.eyebrow}
            </Link>
          </div>
          {fromNatalyaBlock}
        </div>
      </section>

      <section className="bg-brand-gray ps-page pe-page py-section">
        <div className="mx-auto max-w-[90rem]">
          <div className="max-w-3xl text-start">
            <h2 className="text-heading text-brand-ink">{copy.home.servicesTitle}</h2>
            <p className="mt-cluster text-body-lg text-brand-ink-muted">
              {copy.home.servicesIntro}
            </p>
          </div>
          <div className="mt-content grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {serviceSlugs.map((slug) => (
              <ServiceCard
                key={slug}
                locale={locale}
                service={copy.services[slug]}
                linkLabel={copy.shared.serviceDetails}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="ps-page pe-page py-section">
        <div className="mx-auto max-w-[90rem]">
          <TrustShelf
            title={copy.home.trustTitle}
            introduction={copy.home.trustIntro}
            shared={copy.shared}
          />
        </div>
      </section>

      <section className="bg-brand-pink/40 ps-page pe-page py-section">
        <div className="mx-auto flex max-w-4xl flex-col items-start gap-content text-start">
          <h2 className="text-heading text-brand-ink">{copy.home.contactTitle}</h2>
          <p className="max-w-2xl text-body-lg text-brand-ink-muted">{copy.home.contactBody}</p>
          <Link
            href={`/${locale}/contact`}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-brand-ink bg-brand-ink px-6 py-3 text-sm font-semibold text-brand-white transition hover:border-brand-turquoise-strong hover:bg-brand-turquoise-strong focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise"
          >
            {copy.home.contactCta}
          </Link>
        </div>
      </section>
    </main>
  );
}
