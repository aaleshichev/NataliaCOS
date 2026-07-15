import Link from "next/link";

import type { Locale } from "@/i18n/routing";

export type SiteNavigationLabels = {
  label: string;
  home: string;
  services: string;
  about: string;
  contact: string;
  shop?: string;
};

type SiteNavigationProps = {
  locale: Locale;
  labels: SiteNavigationLabels;
};

export function SiteNavigation({ locale, labels }: SiteNavigationProps) {
  const items = [
    { href: `/${locale}`, label: labels.home },
    { href: `/${locale}/services`, label: labels.services },
    { href: `/${locale}/about`, label: labels.about },
    { href: `/${locale}/contact`, label: labels.contact },
    ...(labels.shop ? [{ href: `/${locale}/shop`, label: labels.shop }] : []),
  ];

  return (
    <nav
      aria-label={labels.label}
      className="order-3 col-span-2 overflow-x-auto md:order-none md:col-span-1"
    >
      <ul className="flex min-w-max items-center gap-1 md:justify-center">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              prefetch={false}
              className="inline-flex min-h-11 items-center rounded-full px-3 py-2 text-sm font-medium text-brand-ink transition hover:bg-brand-gray focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-turquoise"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
