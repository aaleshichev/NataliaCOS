import type { ProductEnrichment } from "./types.ts";

type SanityEnrichmentRow = {
  medusaHandle?: string;
  whyIRecommend?: { he?: string; ru?: string };
  crossSellHandles?: string[];
  video?: {
    embedUrl?: string;
    title?: { he?: string; ru?: string };
    posterAlt?: { he?: string; ru?: string };
    captions?: Array<{ href?: string; locale?: string; label?: string }>;
  };
};

function completeLocalized(value: SanityEnrichmentRow["whyIRecommend"]) {
  return value?.he?.trim() && value.ru?.trim()
    ? { he: value.he.trim(), ru: value.ru.trim() }
    : null;
}

function parseRow(row: SanityEnrichmentRow): ProductEnrichment | null {
  const handle = row.medusaHandle?.trim();
  const whyIRecommend = completeLocalized(row.whyIRecommend);

  if (!handle || !whyIRecommend) {
    return null;
  }

  const title = completeLocalized(row.video?.title);
  const posterAlt = completeLocalized(row.video?.posterAlt);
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
    row.video?.embedUrl?.trim() && title && posterAlt && captions && hasBilingualCaptions
      ? {
          embedUrl: row.video.embedUrl.trim(),
          title,
          posterAlt,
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
