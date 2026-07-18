import Link from "next/link";

import type { StorefrontLocale } from "@/content/storefront";
import { getLegalNavigationCopy } from "@/content/legal";

type SiteFooterProps = {
  locale: StorefrontLocale;
};

export function SiteFooter({ locale }: SiteFooterProps) {
  const copy = getLegalNavigationCopy(locale);
  const links = [
    { href: `/${locale}/legal/privacy`, label: copy.privacy },
    { href: `/${locale}/legal/medical-disclaimer`, label: copy.medicalDisclaimer },
    { href: `/${locale}/legal/photo-consent`, label: copy.photoConsent },
    { href: `/${locale}/legal/accessibility`, label: copy.accessibility },
    { href: `/${locale}/legal/store-terms`, label: copy.storeTerms },
  ];

  return (
    <footer
      className="mt-auto border-t border-brand-white/15 bg-brand-ink text-brand-white"
      data-focus-surface="dark"
      data-site-footer
    >
      <div className="mx-auto grid w-full max-w-[90rem] gap-5 ps-page pe-page py-8 text-start lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="font-semibold">Natalya Milner</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-brand-white/75">{copy.draftNote}</p>
        </div>
        <nav aria-label={copy.sectionLabel}>
          <ul className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  className="inline-flex min-h-11 items-center underline decoration-brand-turquoise-strong underline-offset-4 hover:text-brand-pink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-white"
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
