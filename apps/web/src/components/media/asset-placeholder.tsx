type AssetPlaceholderProps = {
  label: string;
  detail?: string;
  aspect?: "landscape" | "portrait" | "square";
  compact?: boolean;
};

const aspectClasses = {
  landscape: "aspect-[16/10]",
  portrait: "aspect-[4/5]",
  square: "aspect-square",
} as const;

export function AssetPlaceholder({
  label,
  detail,
  aspect = "landscape",
  compact = false,
}: AssetPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={[label, detail].filter(Boolean).join(". ")}
      data-asset-placeholder="true"
      className={`relative isolate overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-brand-gray ${aspectClasses[aspect]}`}
    >
      <div
        aria-hidden="true"
        className="absolute -start-[12%] top-[12%] size-[58%] rounded-full bg-brand-pink blur-2xl"
      />
      <div
        aria-hidden="true"
        className="absolute -end-[8%] bottom-[5%] size-[52%] rounded-full bg-brand-turquoise/25 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="absolute start-[23%] top-[20%] h-[56%] w-[44%] rotate-6 rounded-[45%] border border-brand-white/80 bg-brand-white/45 shadow-[0_1rem_4rem_rgba(31,51,49,0.08)]"
      />

      <div
        className={`absolute inset-x-4 bottom-4 rounded-2xl border border-brand-white/70 bg-brand-white/85 text-start shadow-sm backdrop-blur-sm ${compact ? "p-3" : "p-4 sm:p-5"}`}
      >
        <p className="text-caption font-semibold text-brand-ink">{label}</p>
        {detail ? <p className="mt-1 text-xs leading-5 text-brand-ink-muted">{detail}</p> : null}
      </div>
    </div>
  );
}
