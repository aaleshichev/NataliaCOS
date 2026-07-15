"use client";

import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

function subscribeToHashChange(callback: () => void) {
  window.addEventListener("hashchange", callback);

  return () => window.removeEventListener("hashchange", callback);
}

function getLocationHash() {
  return window.location.hash;
}

export function LanguageSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("LanguageSwitcher");
  const hash = useSyncExternalStore(subscribeToHashChange, getLocationHash, () => "");
  const query = searchParams.toString();
  const localizedHref = `${pathname}${query ? `?${query}` : ""}${hash}`;

  return (
    <nav aria-label={t("label")}>
      <ul className="flex items-center gap-2">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={localizedHref}
              hrefLang={locale}
              lang={locale}
              dir={locale === "he" ? "rtl" : "ltr"}
              locale={locale}
              aria-current={locale === activeLocale ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-full border border-current ps-4 pe-4 text-sm font-medium focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-turquoise-strong"
            >
              {t(locale)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
