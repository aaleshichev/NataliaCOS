import type { ProductEnrichment } from "./types.ts";

import { getSanityClient } from "../sanity/client.ts";
import { hasSanityContentConfig } from "../sanity/client-config.ts";

type SanityEnrichmentRow = {
  medusaHandle?: string;
  whyIRecommend?: { he?: string; ru?: string };
  crossSellHandles?: string[];
  video?: {
    embedUrl?: string;
    title?: { he?: string; ru?: string };
    posterAlt?: { he?: string; ru?: string };
    posterSrc?: string;
    captions?: Array<{ href?: string; locale?: string; label?: string }>;
  };
};

type PublishedSanityEnrichmentRow = {
  medusaHandle?: string;
  whyIRecommend?: { he?: string; ru?: string };
  crossSellHandles?: string[];
  videoReview?: {
    title?: { he?: string; ru?: string };
    url?: string;
    poster?: { alt?: { he?: string; ru?: string }; asset?: { url?: string } };
    captions?: {
      he?: { asset?: { url?: string } };
      ru?: { asset?: { url?: string } };
    };
  };
};

const enrichmentQuery = `*[_type == "productEnrichment" && medusaHandle in $handles]{
  medusaHandle,
  whyIRecommend,
  crossSellHandles,
  videoReview{
    title,
    url,
    poster{alt, asset->{url}},
    captions{
      he{asset->{url}},
      ru{asset->{url}}
    }
  }
}`;

function completeLocalized(value: SanityEnrichmentRow["whyIRecommend"]) {
  return value?.he?.trim() && value.ru?.trim()
    ? { he: value.he.trim(), ru: value.ru.trim() }
    : null;
}

function safeAssetUrl(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return null;
  const candidate = value.trim();
  if (candidate.startsWith("/") && !candidate.startsWith("//")) return candidate;
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" && !url.username && !url.password ? url.toString() : null;
  } catch {
    return null;
  }
}

function parseRow(row: SanityEnrichmentRow): ProductEnrichment | null {
  const handle = row.medusaHandle?.trim();
  const whyIRecommend = completeLocalized(row.whyIRecommend);

  if (!handle || !whyIRecommend) {
    return null;
  }

  const title = completeLocalized(row.video?.title);
  const posterAlt = completeLocalized(row.video?.posterAlt);
  const posterSrc = safeAssetUrl(row.video?.posterSrc);
  const captions = row.video?.captions
    ?.filter((caption): caption is { href: string; locale: "he" | "ru"; label: string } =>
      Boolean(
        caption.href?.trim() &&
        caption.label?.trim() &&
        (caption.locale === "he" || caption.locale === "ru"),
      ),
    )
    .map((caption) => ({
      href: caption.href.trim(),
      locale: caption.locale,
      label: caption.label.trim(),
    }));
  const hasBilingualCaptions =
    captions?.some((caption) => caption.locale === "he") &&
    captions.some((caption) => caption.locale === "ru");
  const video =
    row.video?.embedUrl?.trim() &&
    title &&
    posterAlt &&
    posterSrc &&
    captions &&
    hasBilingualCaptions
      ? {
          embedUrl: row.video.embedUrl.trim(),
          title,
          posterAlt,
          posterSrc,
          captions,
        }
      : undefined;

  return {
    medusaHandle: handle,
    whyIRecommend,
    crossSellHandles: (row.crossSellHandles ?? []).filter(Boolean),
    ...(video ? { video } : {}),
    source: "sanity",
  };
}

/**
 * Conflict policy: a complete published Sanity enrichment replaces all legacy
 * Medusa editorial fields. Legacy metadata is used only when no valid Sanity
 * document exists, so editors never see two competing recommendations.
 */
export function mergeProductEnrichment({
  handle,
  sanity,
  legacyWhy,
}: {
  handle: string;
  sanity?: SanityEnrichmentRow | null;
  legacyWhy?: { he: string; ru: string };
}): ProductEnrichment | undefined {
  const parsedSanity = sanity ? parseRow(sanity) : null;

  if (parsedSanity) {
    return parsedSanity;
  }

  return legacyWhy
    ? {
        medusaHandle: handle,
        whyIRecommend: legacyWhy,
        crossSellHandles: [],
        source: "medusa-legacy",
      }
    : undefined;
}

export async function getPublishedProductEnrichments(
  handles: readonly string[],
): Promise<Record<string, ProductEnrichment | undefined>> {
  if (!handles.length || !hasSanityContentConfig()) return {};

  try {
    const rows = await getSanityClient().fetch<PublishedSanityEnrichmentRow[]>(
      enrichmentQuery,
      { handles },
      { next: { revalidate: 300, tags: ["productEnrichment"] } },
    );
    return Object.fromEntries(
      rows
        .map((row) => {
          const captions = [
            row.videoReview?.captions?.he?.asset?.url
              ? {
                  href: row.videoReview.captions.he.asset.url,
                  label: "עברית",
                  locale: "he" as const,
                }
              : null,
            row.videoReview?.captions?.ru?.asset?.url
              ? {
                  href: row.videoReview.captions.ru.asset.url,
                  label: "Русский",
                  locale: "ru" as const,
                }
              : null,
          ].filter((caption): caption is NonNullable<typeof caption> => caption !== null);
          const normalized: SanityEnrichmentRow = {
            medusaHandle: row.medusaHandle,
            whyIRecommend: row.whyIRecommend,
            crossSellHandles: row.crossSellHandles,
            video: row.videoReview
              ? {
                  embedUrl: row.videoReview.url,
                  title: row.videoReview.title,
                  posterAlt: row.videoReview.poster?.alt,
                  posterSrc: row.videoReview.poster?.asset?.url,
                  captions,
                }
              : undefined,
          };
          const parsed = normalized.medusaHandle
            ? mergeProductEnrichment({ handle: normalized.medusaHandle, sanity: normalized })
            : undefined;
          return [row.medusaHandle ?? "", parsed] as const;
        })
        .filter(([handle]) => Boolean(handle)),
    );
  } catch {
    return {};
  }
}
