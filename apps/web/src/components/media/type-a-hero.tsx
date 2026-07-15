import type { ReactNode } from "react";

import { TypeAHeroMedia, type TypeACaptionTrack } from "@/components/media/type-a-hero-media";
import { VerifiedPhoto } from "@/components/media/verified-photo";
import type { VerifiedPhotoAsset } from "@/content/verified-content";

export type { TypeACaptionTrack } from "@/components/media/type-a-hero-media";

type TypeAHeroProps = {
  captions?: readonly TypeACaptionTrack[];
  eyebrow: string;
  fallbackPhoto?: VerifiedPhotoAsset;
  introduction: string;
  locale: "he" | "ru";
  pauseLabel: string;
  placeholderLabel: string;
  playLabel: string;
  posterSrc?: string;
  primaryAction: ReactNode;
  secondaryAction: ReactNode;
  title: string;
  videoSrc?: string;
};

type CompleteTypeAMedia = {
  captions: readonly [TypeACaptionTrack, TypeACaptionTrack];
  posterSrc: string;
  videoSrc: string;
};

function getCompleteMedia(
  videoSrc: string | undefined,
  posterSrc: string | undefined,
  captions: readonly TypeACaptionTrack[],
): CompleteTypeAMedia | null {
  const normalizedVideoSrc = videoSrc?.trim();
  const normalizedPosterSrc = posterSrc?.trim();
  const hebrewCaption = captions.find((caption) => caption.srcLang === "he" && caption.src.trim());
  const russianCaption = captions.find((caption) => caption.srcLang === "ru" && caption.src.trim());

  if (!normalizedVideoSrc || !normalizedPosterSrc || !hebrewCaption || !russianCaption) {
    return null;
  }

  return {
    captions: [
      { ...hebrewCaption, src: hebrewCaption.src.trim() },
      { ...russianCaption, src: russianCaption.src.trim() },
    ],
    posterSrc: normalizedPosterSrc,
    videoSrc: normalizedVideoSrc,
  };
}

export function TypeAHero({
  captions = [],
  eyebrow,
  fallbackPhoto,
  introduction,
  locale,
  pauseLabel,
  placeholderLabel,
  playLabel,
  posterSrc,
  primaryAction,
  secondaryAction,
  title,
  videoSrc,
}: TypeAHeroProps) {
  const media = getCompleteMedia(videoSrc, posterSrc, captions);

  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate min-h-[calc(100svh-5rem)] overflow-hidden bg-brand-ink"
      data-focus-surface="dark"
      data-type-a-video={media ? "connected" : fallbackPhoto ? "photo-fallback" : "placeholder"}
    >
      {media ? (
        <TypeAHeroMedia
          captions={media.captions}
          locale={locale}
          pauseLabel={pauseLabel}
          playLabel={playLabel}
          posterSrc={media.posterSrc}
          videoSrc={media.videoSrc}
        />
      ) : fallbackPhoto ? (
        <div
          className="absolute inset-0 overflow-hidden bg-[#ece4dc] lg:start-[39%]"
          data-hero-photo="verified"
        >
          <VerifiedPhoto
            asset={fallbackPhoto}
            className="object-cover"
            locale={locale}
            preload
            quality={86}
            sizes="(min-width: 1024px) 61vw, 100vw"
          />
        </div>
      ) : (
        <div
          aria-label={placeholderLabel}
          className="absolute inset-0 overflow-hidden bg-brand-gray"
          role="img"
        >
          <div
            aria-hidden="true"
            className="absolute -end-[8%] top-[5%] size-[72vmin] rounded-full bg-brand-pink"
          />
          <div
            aria-hidden="true"
            className="absolute end-[8%] top-[20%] h-[62%] w-[32%] rotate-6 rounded-[46%] border border-brand-white/70 bg-brand-white/35 shadow-[0_3rem_8rem_rgba(31,51,49,0.18)]"
          />
          <div
            aria-hidden="true"
            className="absolute -end-[14%] bottom-[-24%] size-[62vmin] rounded-full bg-brand-turquoise/50 blur-xl"
          />
        </div>
      )}

      {media ? <div aria-hidden="true" className="absolute inset-0 bg-black/60" /> : null}

      {!media && fallbackPhoto ? (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_top,rgba(31,51,49,0.98)_2%,rgba(31,51,49,0.82)_38%,rgba(31,51,49,0.12)_72%)] lg:hidden"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden lg:block"
            style={{
              background:
                locale === "he"
                  ? "linear-gradient(to left, rgb(31 51 49) 0%, rgb(31 51 49) 42%, rgb(31 51 49 / 0.82) 50%, transparent 72%)"
                  : "linear-gradient(to right, rgb(31 51 49) 0%, rgb(31 51 49) 42%, rgb(31 51 49 / 0.82) 50%, transparent 72%)",
            }}
          />
        </>
      ) : null}

      {!media && !fallbackPhoto ? (
        <p className="absolute end-page bottom-8 z-10 max-w-xs rounded-full border border-brand-white/50 bg-black/70 px-4 py-2 text-caption font-medium text-brand-white shadow-sm backdrop-blur-sm">
          {placeholderLabel}
        </p>
      ) : null}

      <div className="relative mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-[90rem] items-end ps-page pe-page py-section lg:items-center">
        <div className="max-w-3xl text-start text-brand-white lg:w-[48%]">
          <p className="text-caption font-semibold tracking-[0.18em] uppercase">{eyebrow}</p>
          <h1 id="home-hero-title" className="mt-cluster text-display text-balance">
            {title}
          </h1>
          <p className="mt-content max-w-2xl text-body-lg text-brand-white/90">{introduction}</p>
          <div className="mt-content flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap">
            {primaryAction}
            {secondaryAction}
          </div>
        </div>
      </div>
    </section>
  );
}
