import type { Metadata } from "next";
import { Rubik } from "next/font/google";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ConsentAnalytics } from "@/components/analytics/consent-analytics";
import { FragmentFocus } from "@/components/accessibility/fragment-focus";
import { FloatingWhatsApp } from "@/components/contact/floating-whatsapp";
import { RouteAwareWhatsApp } from "@/components/contact/route-aware-whatsapp";
import { LanguageSwitcher } from "@/components/language-switcher";
import { CookieConsent } from "@/components/privacy/cookie-consent";
import { JsonLd } from "@/components/seo/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavigation } from "@/components/site-navigation";
import { getCommerceCopy } from "@/content/commerce";
import { routing } from "@/i18n/routing";
import { getValidGaMeasurementId, getValidMetaPixelId } from "@/lib/analytics/config";
import { getContactRuntimeConfig } from "@/lib/contact-config";
import { commerceIsEnabled } from "@/lib/commerce";
import { isIndexingAllowed } from "@/lib/seo/indexing";
import { getSiteUrl } from "@/lib/seo/site-url";
import { buildBusinessJsonLd } from "@/lib/seo/structured-data";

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
  const [navigation, consent, languageSwitcher, whatsapp] = await Promise.all([
    getTranslations("Navigation"),
    getTranslations("CookieConsent"),
    getTranslations("LanguageSwitcher"),
    getTranslations("WhatsApp"),
  ]);
  const contactRuntime = getContactRuntimeConfig();
  const direction = locale === "he" ? "rtl" : "ltr";
  const businessJsonLd = buildBusinessJsonLd({
    locale,
  });
  const gaMeasurementId = getValidGaMeasurementId(process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID);
  const metaPixelId = getValidMetaPixelId(process.env.NEXT_PUBLIC_META_PIXEL_ID);
  return (
    <html
      lang={locale}
      dir={direction}
      className={`${rubik.variable} ${rubik.className} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <JsonLd data={businessJsonLd} id="business-json-ld" />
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
              prefetch={false}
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
                ...(commerceIsEnabled() ? { shop: getCommerceCopy(locale).shopNavHome } : {}),
              }}
            />
            <Suspense fallback={null}>
              <LanguageSwitcher
                activeLocale={locale}
                copy={{
                  he: languageSwitcher("he"),
                  label: languageSwitcher("label"),
                  ru: languageSwitcher("ru"),
                }}
              />
            </Suspense>
          </div>
        </header>
        {children}
        <SiteFooter locale={locale} />
        {contactRuntime.whatsappPhone ? (
          <Suspense
            fallback={
              <FloatingWhatsApp
                label={whatsapp("label")}
                locale={locale}
                message={whatsapp("messages.generic")}
                pageKey="generic"
                phone={contactRuntime.whatsappPhone}
              />
            }
          >
            <RouteAwareWhatsApp
              copy={{
                label: whatsapp("label"),
                messages: {
                  about: whatsapp("messages.about"),
                  booking: whatsapp("messages.booking"),
                  contact: whatsapp("messages.contact"),
                  generic: whatsapp("messages.generic"),
                  home: whatsapp("messages.home"),
                  service: whatsapp("messages.service"),
                  services: whatsapp("messages.services"),
                  serviceWithName: whatsapp("messages.serviceWithName", {
                    service: "{service}",
                  }),
                },
                serviceNames: {
                  acne: whatsapp("serviceNames.acne"),
                  laser: whatsapp("serviceNames.laser"),
                  "laser-hair-removal": whatsapp("serviceNames.laserHairRemoval"),
                  longevity: whatsapp("serviceNames.longevity"),
                  pigmentation: whatsapp("serviceNames.pigmentation"),
                },
              }}
              locale={locale}
              phone={contactRuntime.whatsappPhone}
            />
          </Suspense>
        ) : null}
        <Suspense fallback={null}>
          <ConsentAnalytics
            gaMeasurementId={gaMeasurementId ?? undefined}
            metaPixelId={metaPixelId ?? undefined}
          />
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
      </body>
    </html>
  );
}
