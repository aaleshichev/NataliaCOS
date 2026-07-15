import type { Locale } from "@/i18n/routing";

export const fromNatalyaPlacements = [
  "hero",
  "service",
  "product",
  "case",
  "cart",
  "thankYou",
  "notFound",
] as const;

export type FromNatalyaPlacement = (typeof fromNatalyaPlacements)[number];

export type LocalizedValue<T> = Record<Locale, T>;

/**
 * URL-resolved view of a Sanity image. The field names intentionally mirror
 * the T1.1 `circularMedia` schema; a data adapter only needs to resolve the
 * Sanity asset reference into `src` before rendering.
 */
export type FromNatalyaImage = {
  src?: string;
  alt: LocalizedValue<string>;
  focalPoint?: {
    x: number;
    y: number;
  };
};

/** URL-resolved view of a Sanity file asset. */
export type FromNatalyaFile = {
  src?: string;
  mimeType?: string;
};

export type FromNatalyaMedia = {
  kind: "photo" | "video";
  photo?: FromNatalyaImage;
  video?: FromNatalyaFile;
  poster?: FromNatalyaImage;
  captions?: Partial<LocalizedValue<FromNatalyaFile>>;
  durationSeconds?: number;
};

/**
 * Render contract aligned with Sanity's `fromNatalyaBlock` document.
 * `internalTitle` remains editorial metadata and is never shown publicly.
 */
export type FromNatalyaBlockData = {
  _type?: "fromNatalyaBlock";
  internalTitle?: string;
  placement: FromNatalyaPlacement;
  media: FromNatalyaMedia;
  text: LocalizedValue<string>;
};

export type FromNatalyaLabels = {
  eyebrow: string;
  name: string;
  role: string;
  portraitPlaceholder: string;
  placeholderBadge: string;
  signaturePlaceholder: string;
  playVideo: string;
  closeVideo: string;
  videoTitle: string;
  videoPlaceholder: string;
  captionSlot: string;
  videoFallback: string;
};
