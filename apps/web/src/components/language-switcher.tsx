"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";

import type { StorefrontLocale } from "@/content/storefront";

export type LanguageSwitcherCopy = {
  he: string;
  label: string;
  ru: string;
};

type LanguageSwitcherProps = {
  activeLocale: StorefrontLocale;
  copy: LanguageSwitcherCopy;
};

const locales = ["he", "ru"] as const;

function subscribeToHashChange(callback: () => void) {
  window.addEventListener("hashchange", callback);

  return () => window.removeEventListener("hashchange", callback);
}

function getLocationHash() {
  return window.location.hash;
}

function localizePath(pathname: string, locale: StorefrontLocale) {
  const segments = pathname.split("/");

  if (segments[1] === "he" || segments[1] === "ru") {
    segments[1] = locale;
  } else {
    segments.splice(1, 0, locale);
  }

  return segments.join("/") || `/${locale}`;
}

export function LanguageSwitcher({ activeLocale, copy }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const hash = useSyncExternalStore(subscribeToHashChange, getLocationHash, () => "");
  const query = searchParams.toString();

  return (
    <nav aria-label={copy.label}>
      <ul className="flex items-center gap-2">
        {locales.map((locale) => (
          <li key={locale}>
            <Link
              href={`${localizePath(pathname, locale)}${query ? `?${query}` : ""}${hash}`}
              prefetch={false}
              hrefLang={locale}
              lang={locale}
              dir={locale === "he" ? "rtl" : "ltr"}
              aria-current={locale === activeLocale ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-full border border-current ps-4 pe-4 text-sm font-medium focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-turquoise-strong"
            >
              {copy[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
