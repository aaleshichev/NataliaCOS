const INSTAGRAM_FALLBACK = "https://www.instagram.com/natalya_milner/";

export type ContactRuntimeConfig = {
  addressLabel?: string;
  phoneLabel?: string;
  phoneHref?: string;
  whatsappPhone?: string;
  emailLabel?: string;
  emailHref?: string;
  mapEmbedUrl?: string;
  instagramUrl: string;
  facebookUrl?: string;
  hoursLabel?: string;
  threadsUrl?: string;
  youtubeUrl?: string;
};

function cleanPhone(value?: string): { dialable: string; label: string; href: string } | undefined {
  const label = value?.trim();

  if (!label) {
    return undefined;
  }

  const dialable = label.replace(/[^+\d]/g, "");

  if (!/^\+?\d{7,15}$/.test(dialable)) {
    return undefined;
  }

  return { dialable, label, href: `tel:${dialable}` };
}

function cleanEmail(value?: string): { label: string; href: string } | undefined {
  const label = value?.trim();

  if (!label || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(label)) {
    return undefined;
  }

  return { label, href: `mailto:${label}` };
}

function safeHttpsUrl(value?: string, allowedHosts?: readonly string[]): string | undefined {
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    const hostAllowed =
      !allowedHosts ||
      allowedHosts.some(
        (allowedHost) => hostname === allowedHost || hostname.endsWith(`.${allowedHost}`),
      );

    if (url.protocol !== "https:" || !hostAllowed || url.username || url.password) {
      return undefined;
    }

    return url.toString();
  } catch {
    return undefined;
  }
}

export function getContactRuntimeConfig(): ContactRuntimeConfig {
  const phone = cleanPhone(process.env.NATALYA_CONTACT_PHONE);
  const email = cleanEmail(process.env.NATALYA_CONTACT_EMAIL);

  return {
    phoneLabel: phone?.label,
    phoneHref: phone?.href,
    whatsappPhone: phone?.dialable,
    emailLabel: email?.label,
    emailHref: email?.href,
    mapEmbedUrl: safeHttpsUrl(process.env.NATALYA_GOOGLE_MAPS_EMBED_URL, ["google.com"]),
    instagramUrl:
      safeHttpsUrl(process.env.NATALYA_INSTAGRAM_URL, ["instagram.com"]) ?? INSTAGRAM_FALLBACK,
    facebookUrl: safeHttpsUrl(process.env.NATALYA_FACEBOOK_URL, ["facebook.com"]),
    threadsUrl: safeHttpsUrl(process.env.NATALYA_THREADS_URL, ["threads.net"]),
  };
}
