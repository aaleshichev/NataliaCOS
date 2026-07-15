"use client";

import { useEffect, useRef, useState } from "react";

type MapConsentFacadeProps = {
  title: string;
  body: string;
  buttonLabel: string;
  unavailableLabel: string;
  frameTitle: string;
  embedUrl?: string;
};

export function MapConsentFacade({
  title,
  body,
  buttonLabel,
  unavailableLabel,
  frameTitle,
  embedUrl,
}: MapConsentFacadeProps) {
  const [hasConsent, setHasConsent] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!hasConsent) {
      return;
    }

    const frame = window.requestAnimationFrame(() => iframeRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [hasConsent]);

  if (hasConsent && embedUrl) {
    return (
      <div className="aspect-[4/3] overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-brand-gray shadow-[0_2rem_6rem_rgba(31,51,49,0.08)] sm:aspect-video">
        <iframe
          ref={iframeRef}
          src={embedUrl}
          title={frameTitle}
          className="size-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div
      data-map-facade={embedUrl ? "ready" : "placeholder"}
      className="relative isolate aspect-[4/3] overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-brand-gray p-6 shadow-[0_2rem_6rem_rgba(31,51,49,0.08)] sm:aspect-video sm:p-10"
    >
      <div aria-hidden="true" className="absolute inset-0 opacity-70">
        <div className="absolute -start-[10%] top-[5%] size-[58%] rounded-full bg-brand-pink blur-2xl" />
        <div className="absolute -end-[12%] bottom-[-18%] size-[64%] rounded-full bg-brand-turquoise/25 blur-2xl" />
        <div className="absolute inset-[18%] rotate-[-4deg] rounded-[2rem] border border-brand-white/80 bg-brand-white/45" />
      </div>
      <div className="relative flex size-full items-center justify-center">
        <div className="max-w-lg rounded-[1.5rem] border border-brand-white/70 bg-brand-white/90 p-5 text-center shadow-sm backdrop-blur-sm sm:p-7">
          <h2 className="text-xl font-semibold text-brand-ink">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-brand-ink-muted">{body}</p>
          <button
            type="button"
            onClick={() => setHasConsent(true)}
            disabled={!embedUrl}
            className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-brand-ink px-6 py-3 text-sm font-semibold text-brand-white transition hover:bg-brand-turquoise-strong focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong disabled:cursor-not-allowed disabled:bg-brand-ink/55"
          >
            {embedUrl ? buttonLabel : unavailableLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
