import Link from "next/link";
import type { ReactNode } from "react";

import { BookingCtaLink } from "@/components/integrations/booking-cta-link";
import { TypeAHero, type TypeACaptionTrack } from "@/components/media/type-a-hero";
import { getStorefrontCopy, serviceSlugs, type StorefrontLocale } from "@/content/storefront";
import { verifiedPhotos, verifiedPublicContent } from "@/content/verified-content";
import { TrustShelf } from "@/features/about/trust-shelf";
import { ServiceCard } from "@/features/services/service-card";

type HomePageContentProps = {
  locale: StorefrontLocale;
  fromNatalyaBlock: ReactNode;
  heroCaptions?: readonly TypeACaptionTrack[];
  heroVideoSrc?: string;
  heroPosterSrc?: string;
};

export function HomePageContent({
  locale,
  fromNatalyaBlock,
  heroCaptions,
  heroVideoSrc,
  heroPosterSrc,
}: HomePageContentProps) {
  const copy = getStorefrontCopy(locale);

  return (
    <main data-fragment-focus id="main-content" tabIndex={-1}>
      <TypeAHero
        captions={heroCaptions}
        eyebrow={copy.home.eyebrow}
        fallbackPhoto={verifiedPhotos.p1Portrait}
        title={verifiedPublicContent.tagline[locale]}
        introduction={copy.home.introduction}
        locale={locale}
        pauseLabel={copy.home.heroPause}
        placeholderLabel={copy.home.heroPlaceholder}
        playLabel={copy.home.heroPlay}
        videoSrc={heroVideoSrc}
        posterSrc={heroPosterSrc}
        primaryAction={<BookingCtaLink locale={locale} label={copy.home.primaryCta} tone="light" />}
        secondaryAction={
          <Link
            href={`/${locale}/services`}
            prefetch={false}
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
          <div className="mt-content grid gap-6 md:grid-cols-2 xl:grid-cols-5">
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
            locale={locale}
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
