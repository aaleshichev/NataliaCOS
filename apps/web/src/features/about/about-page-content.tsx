import { VerifiedPhoto } from "@/components/media/verified-photo";
import { VideoFacade, type VideoCaptionLink } from "@/components/media/video-facade";
import { getStorefrontCopy, type StorefrontLocale } from "@/content/storefront";
import { verifiedPhotos } from "@/content/verified-content";

import { TrustShelf } from "./trust-shelf";

type AboutPageContentProps = {
  locale: StorefrontLocale;
  journeyVideoCaptions?: readonly VideoCaptionLink[];
  journeyVideoEmbedUrl?: string;
};

export function AboutPageContent({
  locale,
  journeyVideoCaptions,
  journeyVideoEmbedUrl,
}: AboutPageContentProps) {
  const copy = getStorefrontCopy(locale);

  return (
    <main data-fragment-focus id="main-content" tabIndex={-1}>
      <section className="ps-page pe-page py-section">
        <div className="mx-auto grid max-w-[90rem] items-center gap-content lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.85fr)]">
          <figure className="relative aspect-[4/5] min-h-[28rem] overflow-hidden rounded-[2.5rem] bg-brand-gray shadow-[0_2rem_7rem_rgba(31,51,49,0.14)]">
            <VerifiedPhoto
              asset={verifiedPhotos.p1Portrait}
              locale={locale}
              sizes="(min-width: 1024px) 57vw, 100vw"
            />
          </figure>
          <div className="text-start">
            <p className="text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
              {copy.about.eyebrow}
            </p>
            <h1 className="mt-cluster text-display text-brand-ink text-balance">
              {copy.about.title}
            </h1>
            <p className="mt-content text-body-lg text-brand-ink-muted">
              {copy.about.introduction}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-brand-pink/35 ps-page pe-page py-section">
        <div className="mx-auto max-w-5xl text-start">
          <h2 className="text-heading text-brand-ink">{copy.about.storyTitle}</h2>
          <ol className="mt-content grid list-none gap-5 md:grid-cols-3">
            {copy.about.storyParagraphs.map((paragraph, index) => (
              <li
                key={paragraph}
                className="rounded-[2rem] border border-brand-white bg-brand-white/75 p-6 shadow-[0_1rem_4rem_rgba(31,51,49,0.05)]"
              >
                <p
                  aria-hidden="true"
                  className="text-caption font-semibold text-brand-turquoise-strong"
                >
                  <bdi dir="ltr">0{index + 1}</bdi>
                </p>
                <p className="mt-4 leading-7 text-brand-ink-muted">{paragraph}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ps-page pe-page py-section">
        <div className="mx-auto grid max-w-[90rem] items-start gap-content lg:grid-cols-[0.75fr_1.25fr]">
          <div className="text-start">
            <h2 className="text-heading text-brand-ink">{copy.about.journeyTitle}</h2>
            <p className="mt-cluster text-body-lg text-brand-ink-muted">{copy.about.journeyBody}</p>
          </div>
          <VideoFacade
            captions={journeyVideoCaptions}
            title={copy.about.journeyTitle}
            placeholderLabel={copy.shared.videoPlaceholder}
            playLabel={copy.shared.playVideo}
            captionsPlaceholder={copy.shared.captionsPending}
            embedUrl={journeyVideoEmbedUrl}
          />
        </div>
      </section>

      <section className="bg-brand-gray ps-page pe-page py-section">
        <div className="mx-auto max-w-[90rem]">
          <div className="max-w-3xl text-start">
            <h2 className="text-heading text-brand-ink">{copy.about.galleryTitle}</h2>
            <p className="mt-cluster text-body-lg text-brand-ink-muted">
              {copy.about.galleryIntro}
            </p>
          </div>
          <div className="mt-content grid gap-5 md:grid-cols-12">
            <figure className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-brand-white shadow-[0_1.5rem_5rem_rgba(31,51,49,0.1)] md:col-span-7">
              <VerifiedPhoto
                asset={verifiedPhotos.p4PersonalAttention}
                locale={locale}
                sizes="(min-width: 768px) 58vw, 100vw"
              />
            </figure>
            <figure className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-brand-white shadow-[0_1.5rem_5rem_rgba(31,51,49,0.1)] md:col-span-5 md:row-span-2">
              <VerifiedPhoto
                asset={verifiedPhotos.facialPortrait}
                locale={locale}
                sizes="(min-width: 768px) 42vw, 100vw"
              />
            </figure>
            <figure className="relative aspect-[16/8] overflow-hidden rounded-[2rem] bg-brand-white shadow-[0_1.5rem_5rem_rgba(31,51,49,0.1)] md:col-span-7">
              <VerifiedPhoto
                asset={verifiedPhotos.facialWide}
                locale={locale}
                sizes="(min-width: 768px) 58vw, 100vw"
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="ps-page pe-page py-section">
        <div className="mx-auto max-w-[90rem]">
          <TrustShelf
            locale={locale}
            title={copy.about.trustTitle}
            introduction={copy.about.trustIntro}
            shared={copy.shared}
          />
        </div>
      </section>
    </main>
  );
}
