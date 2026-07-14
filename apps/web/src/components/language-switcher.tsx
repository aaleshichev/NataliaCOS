"use client";

import { useLocale, useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LanguageSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("LanguageSwitcher");

  return (
    <nav aria-label={t("label")}>
      <ul className="flex items-center gap-2">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              hrefLang={locale}
              lang={locale}
              locale={locale}
              aria-current={locale === activeLocale ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-full border border-current ps-4 pe-4 text-sm font-medium"
            >
              {t(locale)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
