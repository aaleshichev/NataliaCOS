import type { ReactNode } from "react";

type CaptionTrack = {
  src: string;
  srcLang: "he" | "ru";
  label: string;
};

type TypeAHeroProps = {
  eyebrow: string;
  title: string;
  introduction: string;
  placeholderLabel: string;
  primaryAction: ReactNode;
  secondaryAction: ReactNode;
  videoSrc?: string;
  posterSrc?: string;
  captions?: readonly CaptionTrack[];
};

export function TypeAHero({
  eyebrow,
  title,
  introduction,
  placeholderLabel,
  primaryAction,
  secondaryAction,
  videoSrc,
  posterSrc,
  captions = [],
}: TypeAHeroProps) {
  return (
    <section
      aria-labelledby="home-hero-title"
      data-type-a-video={videoSrc ? "connected" : "placeholder"}
      className="relative isolate min-h-[calc(100svh-5rem)] overflow-hidden bg-brand-ink"
    >
      {videoSrc ? (
        <video
          className="absolute inset-0 size-full object-cover"
          muted
          autoPlay
          loop
          playsInline
          preload="metadata"
          poster={posterSrc}
          aria-hidden="true"
        >
          <source src={videoSrc} type="video/mp4" />
          {captions.map((caption) => (
            <track
              key={caption.srcLang}
              src={caption.src}
              kind="captions"
              srcLang={caption.srcLang}
              label={caption.label}
            />
          ))}
        </video>
      ) : (
        <div
          role="img"
          aria-label={placeholderLabel}
          className="absolute inset-0 overflow-hidden bg-brand-gray"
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

      <div aria-hidden="true" className="absolute inset-0 bg-black/60" />

      {!videoSrc ? (
        <p className="absolute end-page bottom-8 z-10 max-w-xs rounded-full border border-brand-white/50 bg-black/70 px-4 py-2 text-caption font-medium text-brand-white shadow-sm backdrop-blur-sm">
          {placeholderLabel}
        </p>
      ) : null}

      <div className="relative mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-[90rem] items-center ps-page pe-page py-section">
        <div className="max-w-3xl text-start text-brand-white">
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
