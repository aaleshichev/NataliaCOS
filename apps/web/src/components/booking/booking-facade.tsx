"use client";

import { useEffect, useId, useRef, useState } from "react";

import { trackConversionEvent } from "@/lib/analytics/events";
import { getSafeBookingFallbackHref, getValidBookingEmbed } from "@/lib/booking/embed-url";

export type BookingFacadeCopy = {
  description: string;
  fallbackDescription: string;
  fallbackLabel?: string;
  fallbackTitle: string;
  iframeTitle: string;
  loadLabel: string;
  loadingLabel: string;
  locationLabel: string;
  selectedServiceLabel: string;
  title: string;
};

export type BookingServiceContext = {
  name: string;
  slug: string;
};

type BookingFacadeProps = {
  copy: BookingFacadeCopy;
  embedUrl?: string;
  fallbackHref?: string;
  locale: "he" | "ru";
  pageKey: string;
  selectedService?: BookingServiceContext;
};

export function BookingFacade({
  copy,
  embedUrl = process.env.NEXT_PUBLIC_BOOKING_EMBED_URL,
  fallbackHref,
  locale,
  pageKey,
  selectedService,
}: BookingFacadeProps) {
  const titleId = useId();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isActivated, setIsActivated] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const bookingEmbed = getValidBookingEmbed(embedUrl);
  const safeFallbackHref = getSafeBookingFallbackHref(fallbackHref);

  useEffect(() => {
    if (isLoaded) {
      iframeRef.current?.focus();
    }
  }, [isLoaded]);

  const activateBooking = () => {
    if (!bookingEmbed) {
      return;
    }

    trackConversionEvent("booking_click", {
      locale,
      page_key: pageKey,
      ...(selectedService ? { service_slug: selectedService.slug } : {}),
    });
    setIsActivated(true);
  };

  return (
    <section
      aria-labelledby={titleId}
      data-booking-provider={bookingEmbed?.provider ?? "unconfigured"}
      data-booking-service={selectedService?.slug ?? "general-consultation"}
      data-booking-state={!bookingEmbed ? "unconfigured" : isActivated ? "activated" : "facade"}
      className="overflow-hidden rounded-[2rem] border border-brand-turquoise/20 bg-brand-white shadow-[0_1.5rem_5rem_rgba(31,51,49,0.08)]"
    >
      <div className="grid gap-6 bg-brand-pink/35 p-6 sm:p-8 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)] lg:items-center">
        <div>
          <p className="text-caption font-semibold tracking-[0.16em] text-brand-turquoise-strong uppercase">
            {copy.locationLabel}
          </p>
          <h2 className="mt-3 text-heading text-brand-ink" id={titleId}>
            {copy.title}
          </h2>
          <p className="mt-4 text-body-lg text-brand-ink-muted">{copy.description}</p>
          {selectedService ? (
            <p
              className="mt-5 rounded-2xl border border-brand-turquoise/25 bg-brand-white/75 px-4 py-3 text-sm text-brand-ink"
              data-booking-service-context={selectedService.slug}
            >
              <span className="text-brand-ink-muted">{copy.selectedServiceLabel}: </span>
              <strong>{selectedService.name}</strong>
            </p>
          ) : null}
        </div>

        <div
          className="relative flex min-h-80 items-center justify-center overflow-hidden rounded-[1.5rem] border border-brand-white/80 bg-brand-gray/80 p-6 text-center sm:min-h-96"
          aria-busy={isActivated && !isLoaded}
          aria-labelledby={titleId}
          data-booking-panel
          role="region"
        >
          {!bookingEmbed ? (
            <div className="max-w-md">
              <h3 className="text-xl font-semibold text-brand-ink">{copy.fallbackTitle}</h3>
              <p className="mt-3 text-brand-ink-muted">{copy.fallbackDescription}</p>
              {safeFallbackHref && copy.fallbackLabel ? (
                <a
                  className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-brand-turquoise-strong px-6 py-3 font-semibold text-brand-white transition-colors hover:bg-brand-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
                  href={safeFallbackHref}
                >
                  {copy.fallbackLabel}
                </a>
              ) : null}
            </div>
          ) : isActivated ? (
            <>
              {!isLoaded ? (
                <p className="text-sm font-medium text-brand-ink-muted" role="status">
                  {copy.loadingLabel}
                </p>
              ) : null}
              <iframe
                aria-hidden={isLoaded ? undefined : true}
                className={`absolute inset-0 size-full border-0 transition-opacity focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-brand-turquoise-strong ${isLoaded ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
                data-booking-frame-state={isLoaded ? "loaded" : "loading"}
                loading="lazy"
                onLoad={() => setIsLoaded(true)}
                ref={iframeRef}
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox="allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
                src={bookingEmbed.url}
                tabIndex={isLoaded ? 0 : -1}
                title={copy.iframeTitle}
              />
            </>
          ) : (
            <button
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-brand-turquoise-strong px-7 py-3 font-semibold text-brand-white shadow-[0_0.75rem_2rem_rgba(33,111,106,0.2)] transition-transform hover:-translate-y-0.5 hover:bg-brand-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
              onClick={activateBooking}
              type="button"
            >
              {copy.loadLabel}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
