"use client";

import { useEffect, useId, useRef, useState } from "react";

export type VideoCaptionLink = {
  href: string;
  label: string;
  lang: "he" | "ru";
};

type VideoFacadeProps = {
  captions?: readonly VideoCaptionLink[];
  captionsPlaceholder: string;
  embedUrl?: string;
  placeholderLabel: string;
  playLabel: string;
  title: string;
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

function safeCaptionUrl(value: string): string | undefined {
  if (value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }

  try {
    const url = new URL(value);

    if (url.protocol !== "https:" || url.username || url.password) {
      return undefined;
    }

    return url.toString();
  } catch {
    return undefined;
  }
}

export function VideoFacade({
  captions = [],
  captionsPlaceholder,
  embedUrl,
  placeholderLabel,
  playLabel,
  title,
}: VideoFacadeProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const statusId = useId();
  const safeUrl = safeEmbedUrl(embedUrl);
  const safeCaptions = (["he", "ru"] as const)
    .map((lang) => {
      const caption = captions.find((item) => item.lang === lang);
      const href = caption ? safeCaptionUrl(caption.href) : undefined;

      return caption && href ? { ...caption, href } : null;
    })
    .filter((caption): caption is VideoCaptionLink => caption !== null);
  const isReady = Boolean(safeUrl && safeCaptions.length === 2);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const frame = window.requestAnimationFrame(() => iframeRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [isPlaying]);

  return (
    <figure
      data-caption-state={safeCaptions.length === 2 ? "ready" : "missing"}
      data-video-facade={isReady ? "ready" : "placeholder"}
    >
      <div className="relative aspect-video overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-brand-gray shadow-[0_2rem_6rem_rgba(31,51,49,0.08)]">
        {isPlaying && isReady && safeUrl ? (
          <iframe
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
            loading="lazy"
            ref={iframeRef}
            referrerPolicy="strict-origin-when-cross-origin"
            src={safeUrl}
            title={title}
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
                aria-describedby={statusId}
                className="inline-flex min-h-12 items-center gap-3 rounded-full bg-brand-ink px-5 py-3 text-sm font-semibold text-brand-white shadow-lg transition hover:bg-brand-turquoise-strong focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong disabled:cursor-not-allowed disabled:bg-brand-ink/70"
                disabled={!isReady}
                onClick={() => setIsPlaying(true)}
                type="button"
              >
                <span aria-hidden="true" className="text-base">
                  ▶
                </span>
                {playLabel}
              </button>
              <p
                className="max-w-md rounded-full bg-brand-white/85 px-4 py-2 text-caption font-medium text-brand-ink backdrop-blur-sm"
                id={statusId}
              >
                {isReady ? title : placeholderLabel}
              </p>
            </div>
          </>
        )}
      </div>
      <figcaption className="mt-3 text-caption text-brand-ink-muted">
        <span>{captionsPlaceholder}</span>
        {isReady ? (
          <span className="ms-2 inline-flex flex-wrap gap-2">
            {safeCaptions.map((caption) => (
              <a
                className="font-semibold text-brand-turquoise-strong underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-turquoise-strong"
                href={caption.href}
                hrefLang={caption.lang}
                key={caption.lang}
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
