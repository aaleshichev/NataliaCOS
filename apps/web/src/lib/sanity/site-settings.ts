import { cache } from "react";

import {
  normalizePublishedSeoSiteSettings,
  type PublishedSeoSiteSettings,
} from "@/lib/seo/site-settings-data";

import { getSanityClient } from "./client";
import { hasSanityContentConfig } from "./client-config";

const siteSettingsQuery = `*[_type == "siteSettings" && _id == "siteSettings"][0]{
  schemaOrgType,
  clinicAddress,
  addressLocality,
  addressCountry,
  openingHours[]{label, daysOfWeek, opens, closes},
  phone,
  socialLinks[]{platform, url}
}`;

export const getPublishedSeoSiteSettings = cache(
  async (): Promise<PublishedSeoSiteSettings | null> => {
    if (!hasSanityContentConfig()) {
      return null;
    }

    try {
      const result: unknown = await getSanityClient().fetch(
        siteSettingsQuery,
        {},
        { next: { revalidate: 300, tags: ["siteSettings"] } },
      );

      return result ? normalizePublishedSeoSiteSettings(result) : null;
    } catch {
      return null;
    }
  },
);
