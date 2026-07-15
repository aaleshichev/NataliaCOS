"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";

import {
  getAnalyticsConsent,
  getServerAnalyticsConsentSnapshot,
  resetAnalyticsConsent,
  setAnalyticsConsent,
  subscribeToAnalyticsConsent,
} from "@/lib/privacy/consent";

export type CookieConsentCopy = {
  acceptLabel: string;
  description: string;
  privacyLabel?: string;
  rejectLabel: string;
  settingsLabel: string;
  title: string;
};

type CookieConsentProps = {
  copy: CookieConsentCopy;
  privacyHref?: string;
};

export function CookieConsent({ copy, privacyHref }: CookieConsentProps) {
  const titleId = useId();
  const bannerTitleRef = useRef<HTMLHeadingElement>(null);
  const settingsButtonRef = useRef<HTMLButtonElement>(null);
  const shouldFocusBannerRef = useRef(false);
  const shouldFocusSettingsRef = useRef(false);
  const consent = useSyncExternalStore(
    subscribeToAnalyticsConsent,
    getAnalyticsConsent,
    getServerAnalyticsConsentSnapshot,
  );
  const safePrivacyHref =
    privacyHref?.startsWith("/") && !privacyHref.startsWith("//") ? privacyHref : null;

  useEffect(() => {
    if (consent === null && shouldFocusBannerRef.current) {
      shouldFocusBannerRef.current = false;
      bannerTitleRef.current?.focus();
    }

    if (consent !== null && shouldFocusSettingsRef.current) {
      shouldFocusSettingsRef.current = false;
      settingsButtonRef.current?.focus();
    }
  }, [consent]);

  const openSettings = () => {
    shouldFocusBannerRef.current = true;
    resetAnalyticsConsent();
  };

  const chooseConsent = (value: "accepted" | "rejected") => {
    shouldFocusSettingsRef.current = true;
    setAnalyticsConsent(value);
  };

  if (consent !== null) {
    return (
      <button
        className="fixed start-5 bottom-5 z-40 inline-flex min-h-11 items-center justify-center rounded-full border border-brand-ink/20 bg-brand-white/95 px-4 py-2 text-xs font-semibold text-brand-ink shadow-[0_0.75rem_2rem_rgba(31,51,49,0.14)] backdrop-blur-sm transition-colors hover:border-brand-turquoise-strong hover:text-brand-turquoise-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong sm:start-7 sm:bottom-7"
        data-consent-settings
        onClick={openSettings}
        ref={settingsButtonRef}
        type="button"
      >
        {copy.settingsLabel}
      </button>
    );
  }

  return (
    <section
      id="analytics-consent-banner"
      aria-labelledby={titleId}
      aria-live="polite"
      data-consent-banner="analytics"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-h-[calc(100dvh-2rem)] max-w-3xl overscroll-contain overflow-y-auto rounded-[1.75rem] border border-brand-turquoise/25 bg-brand-white/95 p-5 text-start shadow-[0_1.5rem_5rem_rgba(31,51,49,0.2)] backdrop-blur-md sm:p-6"
      role="region"
    >
      <div className="grid items-center gap-5 md:grid-cols-[1fr_auto]">
        <div>
          <h2
            className="text-lg font-semibold text-brand-ink"
            id={titleId}
            ref={bannerTitleRef}
            tabIndex={-1}
          >
            {copy.title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-brand-ink-muted">
            {copy.description}{" "}
            {safePrivacyHref && copy.privacyLabel ? (
              <a
                className="font-medium text-brand-turquoise-strong underline decoration-1 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-turquoise-strong"
                href={safePrivacyHref}
              >
                {copy.privacyLabel}
              </a>
            ) : null}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 md:flex-nowrap">
          <button
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-brand-turquoise-strong px-5 py-2.5 text-sm font-semibold text-brand-white transition-colors hover:bg-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-turquoise-strong md:flex-none"
            onClick={() => chooseConsent("accepted")}
            type="button"
          >
            {copy.acceptLabel}
          </button>
          <button
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-brand-ink/25 bg-brand-white px-5 py-2.5 text-sm font-semibold text-brand-ink transition-colors hover:border-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-turquoise-strong md:flex-none"
            onClick={() => chooseConsent("rejected")}
            type="button"
          >
            {copy.rejectLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
