import type { Locale } from "@/i18n/routing";

import { FromNatalyaMediaView } from "./from-natalya-media";
import { NatalyaSignature } from "./natalya-signature";
import type { FromNatalyaBlockData, FromNatalyaLabels } from "./types";

export type FromNatalyaBlockProps = {
  block: FromNatalyaBlockData;
  labels: FromNatalyaLabels;
  locale: Locale;
  className?: string;
};

export function FromNatalyaBlock({ block, className, labels, locale }: FromNatalyaBlockProps) {
  return (
    <aside
      aria-label={labels.eyebrow}
      className={[
        "relative isolate overflow-hidden rounded-[2rem] border border-brand-turquoise/20 bg-brand-pink/55 px-6 py-8 shadow-[0_1.5rem_5rem_rgba(31,51,49,0.08)] sm:rounded-[2.5rem] sm:px-10 sm:py-10",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      data-from-natalya-placement={block.placement}
    >
      <span
        aria-hidden="true"
        className="absolute -end-20 -top-20 -z-10 size-56 rounded-full bg-brand-white/70 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-28 -start-16 -z-10 size-64 rounded-full bg-brand-turquoise/10 blur-2xl"
      />

      <div className="grid items-start justify-items-center gap-6 text-center sm:grid-cols-[8rem_minmax(0,1fr)] sm:justify-items-start sm:gap-8 sm:text-start">
        <FromNatalyaMediaView labels={labels} locale={locale} media={block.media} />

        <div className="min-w-0">
          <p className="text-caption font-semibold tracking-[0.16em] text-brand-turquoise-strong uppercase">
            {labels.eyebrow}
          </p>
          <blockquote className="mt-3">
            <p className="text-body-lg font-medium text-brand-ink">{block.text[locale]}</p>
          </blockquote>

          <div className="mt-5 flex flex-col items-center gap-2 sm:items-start">
            <NatalyaSignature label={labels.signaturePlaceholder} />
            <p className="text-caption text-brand-ink-muted">
              <span className="font-semibold text-brand-ink">{labels.name}</span>
              <span aria-hidden="true"> · </span>
              {labels.role}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
