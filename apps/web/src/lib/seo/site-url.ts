export const FALLBACK_SITE_URL = "https://helpful-gumdrop-34d290.netlify.app";

export type SiteUrlEnvironment = {
  [key: string]: string | undefined;
  NATALYA_SITE_URL?: string;
  URL?: string;
};

export function parseSiteUrl(value: string | undefined): URL | null {
  const candidate = value?.trim();

  if (!candidate) {
    return null;
  }

  try {
    const url = new URL(candidate);

    if (url.protocol !== "https:" || url.username || url.password) {
      return null;
    }

    return new URL(url.origin);
  } catch {
    return null;
  }
}

export function getSiteUrl(environment: SiteUrlEnvironment = process.env): URL {
  return (
    parseSiteUrl(environment.NATALYA_SITE_URL) ??
    parseSiteUrl(environment.URL) ??
    new URL(FALLBACK_SITE_URL)
  );
}

export function absoluteSiteUrl(path: string, siteUrl = getSiteUrl()): string {
  return new URL(path, siteUrl).toString();
}
