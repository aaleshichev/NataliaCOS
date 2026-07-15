import { getTranslations } from "next-intl/server";

import type { FromNatalyaLabels, FromNatalyaPlacement } from "@/components/from-natalya";
import type { StorefrontLocale } from "@/content/storefront";

export async function getFromNatalyaLabels(
  locale: StorefrontLocale,
  placement: FromNatalyaPlacement,
): Promise<FromNatalyaLabels> {
  const t = await getTranslations({ locale, namespace: "FromNatalya" });

  return {
    eyebrow: t(`contexts.${placement}.eyebrow`),
    name: t("name"),
    role: t("role"),
    portraitPlaceholder: t("portraitPlaceholder"),
    placeholderBadge: t("placeholderBadge"),
    signaturePlaceholder: t("signaturePlaceholder"),
    playVideo: t("playVideo"),
    closeVideo: t("closeVideo"),
    videoTitle: t("videoTitle"),
    videoPlaceholder: t("videoPlaceholder"),
    captionSlot: t("captionSlot"),
    videoFallback: t("videoFallback"),
  };
}
