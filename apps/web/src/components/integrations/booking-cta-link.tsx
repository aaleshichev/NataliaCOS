import Link from "next/link";

import type { StorefrontLocale } from "@/content/storefront";

type BookingCtaLinkProps = {
  locale: StorefrontLocale;
  label: string;
  service?: string;
  tone?: "light" | "dark";
};

export function BookingCtaLink({ locale, label, service, tone = "dark" }: BookingCtaLinkProps) {
  const search = service ? `?service=${encodeURIComponent(service)}` : "";
  const toneClass =
    tone === "light"
      ? "border-brand-white/70 bg-brand-white/10 text-brand-white hover:bg-brand-white hover:text-brand-ink"
      : "border-brand-ink bg-brand-ink text-brand-white hover:border-brand-turquoise-strong hover:bg-brand-turquoise-strong";

  return (
    <Link
      href={`/${locale}/contact${search}#booking`}
      data-booking-integration="pending-provider"
      className={`inline-flex min-h-12 items-center justify-center rounded-full border px-6 py-3 text-sm font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise ${toneClass}`}
    >
      {label}
    </Link>
  );
}
