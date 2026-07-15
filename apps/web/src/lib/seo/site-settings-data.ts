import type { StorefrontLocale } from "@/content/storefront";

export type BusinessSchemaType = "LocalBusiness" | "MedicalBusiness";

export type SchemaDay =
  "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";

export type SocialPlatform = "facebook" | "instagram" | "threads" | "youtube";

export type PublishedSeoSiteSettings = {
  addressCountry?: string;
  addressLocality?: Partial<Record<StorefrontLocale, string>>;
  clinicAddress?: Partial<Record<StorefrontLocale, string>>;
  openingHours: Array<{
    closes: string;
    daysOfWeek: SchemaDay[];
    label: Record<StorefrontLocale, string>;
    opens: string;
  }>;
  phone?: {
    dialable: string;
    href: string;
    label: string;
  };
  schemaOrgType: BusinessSchemaType;
  socialLinks: Array<{ platform: SocialPlatform; url: string }>;
};

export type PublishedContactOverrides = {
  addressLabel?: string;
  facebookUrl?: string;
  hoursLabel?: string;
  instagramUrl?: string;
  phoneHref?: string;
  phoneLabel?: string;
  threadsUrl?: string;
  whatsappPhone?: string;
  youtubeUrl?: string;
};

const validDays = new Set<SchemaDay>([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]);

const socialHosts: Record<SocialPlatform, readonly string[]> = {
  facebook: ["facebook.com"],
  instagram: ["instagram.com"],
  threads: ["threads.net"],
  youtube: ["youtube.com"],
};

function cleanText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function cleanLocalizedText(value: unknown): Partial<Record<StorefrontLocale, string>> | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  const record = value as Record<string, unknown>;
  const he = cleanText(record.he);
  const ru = cleanText(record.ru);

  return he || ru ? { ...(he ? { he } : {}), ...(ru ? { ru } : {}) } : undefined;
}

function cleanPhone(value: unknown): PublishedSeoSiteSettings["phone"] {
  const label = cleanText(value);

  if (!label) {
    return undefined;
  }

  const dialable = label.replace(/[^+\d]/g, "");

  if (!/^\+?\d{7,15}$/.test(dialable)) {
    return undefined;
  }

  return { dialable, href: `tel:${dialable}`, label };
}

function cleanOpeningHours(value: unknown): PublishedSeoSiteSettings["openingHours"] {
  if (!Array.isArray(value)) {
    return [];
  }

  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

  return value.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }

    const record = item as Record<string, unknown>;
    const opens = cleanText(record.opens);
    const closes = cleanText(record.closes);
    const label = cleanLocalizedText(record.label);
    const daysOfWeek = Array.isArray(record.daysOfWeek)
      ? record.daysOfWeek.filter(
          (day): day is SchemaDay => typeof day === "string" && validDays.has(day as SchemaDay),
        )
      : [];

    if (
      !opens ||
      !closes ||
      opens === closes ||
      !timePattern.test(opens) ||
      !timePattern.test(closes) ||
      daysOfWeek.length === 0 ||
      !label?.he ||
      !label.ru
    ) {
      return [];
    }

    return [
      {
        closes,
        daysOfWeek: [...new Set(daysOfWeek)],
        label: { he: label.he, ru: label.ru },
        opens,
      },
    ];
  });
}

function isSocialPlatform(value: string): value is SocialPlatform {
  return Object.hasOwn(socialHosts, value);
}

function cleanSocialLinks(value: unknown): PublishedSeoSiteSettings["socialLinks"] {
  if (!Array.isArray(value)) {
    return [];
  }

  const seenPlatforms = new Set<SocialPlatform>();

  return value.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }

    const record = item as Record<string, unknown>;
    const platform = cleanText(record.platform);
    const urlValue = cleanText(record.url);

    if (!platform || !isSocialPlatform(platform) || !urlValue || seenPlatforms.has(platform)) {
      return [];
    }

    try {
      const url = new URL(urlValue);
      const hostname = url.hostname.toLowerCase();
      const allowed = socialHosts[platform].some(
        (host) => hostname === host || hostname.endsWith(`.${host}`),
      );

      if (url.protocol !== "https:" || url.username || url.password || !allowed) {
        return [];
      }

      seenPlatforms.add(platform);
      return [{ platform, url: url.toString() }];
    } catch {
      return [];
    }
  });
}

export function normalizeBusinessSchemaType(value: unknown): BusinessSchemaType {
  return value === "MedicalBusiness" ? "MedicalBusiness" : "LocalBusiness";
}

export function normalizePublishedSeoSiteSettings(value: unknown): PublishedSeoSiteSettings {
  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const addressCountry = cleanText(record.addressCountry)?.toUpperCase();

  return {
    addressCountry:
      addressCountry && /^[A-Z]{2}$/.test(addressCountry) ? addressCountry : undefined,
    addressLocality: cleanLocalizedText(record.addressLocality),
    clinicAddress: cleanLocalizedText(record.clinicAddress),
    openingHours: cleanOpeningHours(record.openingHours),
    phone: cleanPhone(record.phone),
    schemaOrgType: normalizeBusinessSchemaType(record.schemaOrgType),
    socialLinks: cleanSocialLinks(record.socialLinks),
  };
}

export function getPublishedContactOverrides(
  settings: PublishedSeoSiteSettings | null,
  locale: StorefrontLocale,
): PublishedContactOverrides {
  if (!settings) {
    return {};
  }

  const addressLabel = settings.clinicAddress?.[locale];
  const hoursLabel = settings.openingHours
    .map((entry) => `${entry.label[locale]} · ${entry.opens}–${entry.closes}`)
    .join("; ");
  const socialByPlatform = new Map(
    settings.socialLinks.map((link) => [link.platform, link.url] as const),
  );

  return {
    ...(addressLabel ? { addressLabel } : {}),
    ...(socialByPlatform.get("facebook") ? { facebookUrl: socialByPlatform.get("facebook") } : {}),
    ...(hoursLabel ? { hoursLabel } : {}),
    ...(socialByPlatform.get("instagram")
      ? { instagramUrl: socialByPlatform.get("instagram") }
      : {}),
    ...(settings.phone
      ? {
          phoneHref: settings.phone.href,
          phoneLabel: settings.phone.label,
          whatsappPhone: settings.phone.dialable,
        }
      : {}),
    ...(socialByPlatform.get("threads") ? { threadsUrl: socialByPlatform.get("threads") } : {}),
    ...(socialByPlatform.get("youtube") ? { youtubeUrl: socialByPlatform.get("youtube") } : {}),
  };
}
