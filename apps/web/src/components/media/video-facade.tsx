"use client";

import { useId, useState } from "react";

type CaptionLink = {
  href: string;
  label: string;
  lang: "he" | "ru";
};

type VideoFacadeProps = {
  title: string;
  placeholderLabel: string;
  playLabel: string;
  captionsPlaceholder: string;
  embedUrl?: string;
  captions?: readonly CaptionLink[];
};

function safeEmbedUrl(value?: string): string | undefined {
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    const isAllowedHost =
      hostname === "www.youtube.com" ||
      hostname === "www.youtube-nocookie.com" ||
      hostname === "player.vimeo.com" ||
      hostname.endsWith(".mediadelivery.net") ||
      hostname.endsWith(".videodelivery.net");

    if (url.protocol !== "https:" || !isAllowedHost || url.username || url.password) {
      return undefined;
    }

    return url.toString();
  } catch {
    return undefined;
  }
}

export function VideoFacade({
  title,
  placeholderLabel,
  playLabel,
  captionsPlaceholder,
  embedUrl,
  captions = [],
}: VideoFacadeProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const statusId = useId();
  const safeUrl = safeEmbedUrl(embedUrl);

  return (
    <figure data-video-facade={safeUrl ? "ready" : "placeholder"}>
      <div className="relative aspect-video overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-brand-gray shadow-[0_2rem_6rem_rgba(31,51,49,0.08)]">
        {isPlaying && safeUrl ? (
          <iframe
            src={safeUrl}
            title={title}
            className="absolute inset-0 size-full border-0"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <>
            <div aria-hidden="true" className="absolute inset-0 bg-brand-gray">
              <div className="absolute -start-[8%] -top-[24%] size-[65%] rounded-full bg-brand-pink blur-2xl" />
              <div className="absolute -end-[8%] bottom-[-35%] size-[72%] rounded-full bg-brand-turquoise/30 blur-2xl" />
              <div className="absolute start-[35%] top-[18%] h-[62%] w-[30%] rotate-6 rounded-[42%] border border-brand-white/80 bg-brand-white/55" />
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                disabled={!safeUrl}
                aria-describedby={statusId}
                className="inline-flex min-h-12 items-center gap-3 rounded-full bg-brand-ink px-5 py-3 text-sm font-semibold text-brand-white shadow-lg transition hover:bg-brand-turquoise-strong focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise disabled:cursor-not-allowed disabled:bg-brand-ink/70"
              >
                <span aria-hidden="true" className="text-base">
                  ▶
                </span>
                {playLabel}
              </button>
              <p
                id={statusId}
                className="max-w-md rounded-full bg-brand-white/85 px-4 py-2 text-caption font-medium text-brand-ink backdrop-blur-sm"
              >
                {safeUrl ? title : placeholderLabel}
              </p>
            </div>
          </>
        )}
      </div>
      <figcaption className="mt-3 text-caption text-brand-ink-muted">
        <span>{captionsPlaceholder}</span>
        {captions.length > 0 ? (
          <span className="ms-2 inline-flex flex-wrap gap-2">
            {captions.map((caption) => (
              <a
                key={caption.lang}
                href={caption.href}
                hrefLang={caption.lang}
                className="font-semibold text-brand-turquoise-strong underline underline-offset-4"
              >
                {caption.label}
              </a>
            ))}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
