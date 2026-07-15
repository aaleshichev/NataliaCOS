import { AssetPlaceholder } from "@/components/media/asset-placeholder";
import { VideoFacade, type VideoCaptionLink } from "@/components/media/video-facade";
import { getStorefrontCopy, type StorefrontLocale } from "@/content/storefront";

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
          <AssetPlaceholder
            label={copy.about.portraitPlaceholder}
            detail={copy.shared.photoPlaceholder}
            aspect="portrait"
          />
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
          <div className="mt-content grid gap-5 md:grid-cols-3">
            {copy.about.galleryPlaceholders.map((label, index) => (
              <AssetPlaceholder
                key={label}
                label={label}
                detail={copy.shared.photoPlaceholder}
                aspect={index === 0 ? "portrait" : "square"}
                compact
              />
            ))}
          </div>
        </div>
      </section>

      <section className="ps-page pe-page py-section">
        <div className="mx-auto max-w-[90rem]">
          <TrustShelf
            title={copy.about.trustTitle}
            introduction={copy.about.trustIntro}
            shared={copy.shared}
          />
        </div>
      </section>
    </main>
  );
}
