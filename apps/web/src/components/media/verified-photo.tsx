import Image from "next/image";

import type { StorefrontLocale } from "@/content/storefront";
import type { VerifiedPhotoAsset } from "@/content/verified-content";

type VerifiedPhotoProps = {
  asset: VerifiedPhotoAsset;
  className?: string;
  locale: StorefrontLocale;
  preload?: boolean;
  quality?: number;
  sizes: string;
};

export function VerifiedPhoto({
  asset,
  className = "object-cover",
  locale,
  preload = false,
  quality = 84,
  sizes,
}: VerifiedPhotoProps) {
  return (
    <Image
      alt={asset.alt[locale]}
      className={className}
      fill
      preload={preload}
      quality={quality}
      sizes={sizes}
      src={asset.src}
      style={{ objectPosition: `${asset.focalPoint.x * 100}% ${asset.focalPoint.y * 100}%` }}
    />
  );
}
