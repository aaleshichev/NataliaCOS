import Image, { type ImageLoaderProps } from "next/image";

import type { CommerceProductVisual } from "@/lib/commerce/types";

function directRemoteImageLoader({ src }: ImageLoaderProps) {
  return src;
}

export function ProductVisualPlaceholder({
  visual,
  locale,
  preload = false,
  sizes = "(min-width: 1024px) 40vw, 100vw",
}: {
  visual: CommerceProductVisual;
  locale: "he" | "ru";
  preload?: boolean;
  sizes?: string;
}) {
  const isRemote = visual.src?.startsWith("http://") || visual.src?.startsWith("https://");

  return (
    <div
      className="relative grid aspect-square place-items-center overflow-hidden rounded-[1.75rem] border border-brand-ink/10 bg-brand-white"
      {...(!visual.src ? { "aria-label": visual.alt[locale], role: "img" } : {})}
    >
      {visual.src ? (
        <Image
          alt={visual.alt[locale]}
          className="object-cover"
          fill
          loading={preload ? undefined : "lazy"}
          preload={preload}
          sizes={sizes}
          src={visual.src}
          {...(isRemote ? { loader: directRemoteImageLoader, unoptimized: true } : {})}
        />
      ) : (
        <>
          <span
            aria-hidden="true"
            className="absolute -start-10 top-4 size-36 rounded-full bg-brand-pink"
          />
          <span
            aria-hidden="true"
            className="absolute -end-8 bottom-2 size-32 rounded-full bg-brand-turquoise/20"
          />
          <span
            aria-hidden="true"
            className="relative block h-3/5 w-2/5 rounded-[1.3rem] border border-brand-ink/15 bg-brand-white/90 shadow-[0_1rem_3rem_rgba(31,51,49,0.12)]"
          />
          <span className="absolute bottom-4 rounded-full bg-brand-ink px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-white uppercase">
            TEST
          </span>
        </>
      )}
    </div>
  );
}
