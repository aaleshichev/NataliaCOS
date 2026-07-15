import type { Metadata } from "next";
import { Rubik } from "next/font/google";
import Link from "next/link";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ConsentAnalytics } from "@/components/analytics/consent-analytics";
import { FragmentFocus } from "@/components/accessibility/fragment-focus";
import { RouteAwareWhatsApp } from "@/components/contact/route-aware-whatsapp";
import { LanguageSwitcher } from "@/components/language-switcher";
import { CookieConsent } from "@/components/privacy/cookie-consent";
import { JsonLd } from "@/components/seo/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavigation } from "@/components/site-navigation";
import { routing } from "@/i18n/routing";
import { getContactRuntimeConfig } from "@/lib/contact-config";
import { isIndexingAllowed } from "@/lib/seo/indexing";
import { getPublishedContactOverrides } from "@/lib/seo/site-settings-data";
import { getSiteUrl } from "@/lib/seo/site-url";
import { buildBusinessJsonLd } from "@/lib/seo/structured-data";
import { getPublishedSeoSiteSettings } from "@/lib/sanity/site-settings";

import "../globals.css";

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["hebrew", "cyrillic", "latin"],
  display: "swap",
});

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const indexingAllowed = isIndexingAllowed();

  return {
    alternates: {
      languages: {
        he: "/he",
        ru: "/ru",
        "x-default": "/he",
      },
    },
    description: t("description"),
    metadataBase: getSiteUrl(),
    robots: {
      follow: indexingAllowed,
      index: indexingAllowed,
    },
    title: t("title"),
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const [messages, navigation, consent, seoSettings] = await Promise.all([
    getMessages(),
    getTranslations("Navigation"),
    getTranslations("CookieConsent"),
    getPublishedSeoSiteSettings(),
  ]);
  const contactRuntime = {
    ...getContactRuntimeConfig(),
    ...getPublishedContactOverrides(seoSettings, locale),
  };
  const direction = locale === "he" ? "rtl" : "ltr";
  const businessJsonLd = buildBusinessJsonLd({
    locale,
    siteSettings: seoSettings,
  });
  const clientMessages = {
    LanguageSwitcher: messages.LanguageSwitcher,
    WhatsApp: messages.WhatsApp,
  };

  return (
    <html
      lang={locale}
      dir={direction}
      className={`${rubik.variable} ${rubik.className} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <JsonLd data={businessJsonLd} id="business-json-ld" />
        <NextIntlClientProvider messages={clientMessages}>
          <a
            className="fixed start-4 top-4 z-[100] -translate-y-[200%] rounded-full bg-brand-white px-5 py-3 font-semibold text-brand-ink shadow-lg focus:translate-y-0"
            href="#main-content"
          >
            {navigation("skipToContent")}
          </a>
          <FragmentFocus />
          <header className="border-b border-brand-ink/10 bg-brand-white">
            <div className="mx-auto grid w-full max-w-[90rem] grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 ps-page pe-page py-3 md:grid-cols-[auto_1fr_auto]">
              <Link
                href={`/${locale}`}
                className="text-lg font-semibold tracking-[-0.02em] text-brand-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise"
              >
                <bdi dir="ltr">Natalya Milner</bdi>
              </Link>
              <SiteNavigation
                locale={locale}
                labels={{
                  label: navigation("label"),
                  home: navigation("home"),
                  services: navigation("services"),
                  about: navigation("about"),
                  contact: navigation("contact"),
                }}
              />
              <Suspense fallback={null}>
                <LanguageSwitcher />
              </Suspense>
            </div>
          </header>
          {children}
          <SiteFooter locale={locale} />
          <Suspense fallback={null}>
            <RouteAwareWhatsApp locale={locale} phone={contactRuntime.whatsappPhone} />
          </Suspense>
          <Suspense fallback={null}>
            <ConsentAnalytics />
          </Suspense>
          <CookieConsent
            copy={{
              acceptLabel: consent("acceptLabel"),
              description: consent("description"),
              privacyLabel: consent("privacyLabel"),
              rejectLabel: consent("rejectLabel"),
              settingsLabel: consent("settingsLabel"),
              title: consent("title"),
            }}
            privacyHref={`/${locale}/legal/privacy`}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
