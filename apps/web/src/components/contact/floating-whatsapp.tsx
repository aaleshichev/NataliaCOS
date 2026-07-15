"use client";

import { trackConversionEvent } from "@/lib/analytics/events";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";

type FloatingWhatsAppProps = {
  label: string;
  locale: "he" | "ru";
  message: string;
  pageKey: string;
  phone?: string;
};

export function FloatingWhatsApp({
  label,
  locale,
  message,
  pageKey,
  phone,
}: FloatingWhatsAppProps) {
  const href = buildWhatsAppUrl(phone ?? "", message);

  if (!href) {
    return <span data-whatsapp-page={pageKey} data-whatsapp-state="unconfigured" hidden />;
  }

  return (
    <a
      aria-label={label}
      data-whatsapp-page={pageKey}
      data-whatsapp-state="ready"
      className="fixed end-5 bottom-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#187d42] px-3.5 py-3 text-sm font-semibold text-white shadow-[0_1rem_3rem_rgba(31,51,49,0.26)] transition-transform hover:-translate-y-0.5 hover:bg-[#126b37] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong sm:end-7 sm:bottom-7 sm:px-5"
      href={href}
      onClick={() =>
        trackConversionEvent("whatsapp_click", {
          locale,
          page_key: pageKey,
        })
      }
      rel="noreferrer"
      target="_blank"
    >
      <svg aria-hidden="true" className="size-6 shrink-0" fill="none" viewBox="0 0 24 24">
        <path
          d="M20.2 3.8A11.4 11.4 0 0 0 2.3 17.5L.7 23.3l5.9-1.6a11.4 11.4 0 0 0 13.6-17.9Z"
          fill="currentColor"
        />
        <path
          d="M17.8 14.5c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.3-.7.1a8.8 8.8 0 0 1-2.6-1.6 9.8 9.8 0 0 1-1.8-2.2c-.2-.3 0-.5.1-.7l.5-.6.3-.6c.1-.2 0-.4 0-.6L8.9 6.6c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.5c.2.2 2.4 3.7 5.9 5.2.8.4 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 1.8-.8 2.1-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4Z"
          fill="#187d42"
        />
      </svg>
      <span className="sr-only sm:not-sr-only">{label}</span>
    </a>
  );
}
