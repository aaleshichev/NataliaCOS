import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { getStorefrontCopy, isStorefrontLocale } from "@/content/storefront";
import { ContactPageContent } from "@/features/contact/contact-page-content";
import { getContactRuntimeConfig } from "@/lib/contact-config";
import { localizedAlternates } from "@/lib/localized-metadata";

type ContactPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    return {};
  }

  const copy = getStorefrontCopy(locale);

  return {
    title: `${copy.contact.title} — Natalya Milner`,
    description: copy.contact.introduction,
    alternates: localizedAlternates(locale, "/contact"),
  };
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <ContactPageContent
      locale={locale}
      copy={getStorefrontCopy(locale)}
      runtime={getContactRuntimeConfig()}
    />
  );
}
