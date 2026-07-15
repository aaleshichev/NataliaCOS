import type { StorefrontCopy } from "@/content/storefront";

const MESOESTETIC_PROFILE =
  "https://mesoestetic-israel.com/professionals/%D7%A0%D7%98%D7%9C%D7%99%D7%94-%D7%9E%D7%99%D7%9C%D7%A0%D7%A8/";

type TrustShelfProps = {
  title: string;
  introduction: string;
  shared: StorefrontCopy["shared"];
};

export function TrustShelf({ title, introduction, shared }: TrustShelfProps) {
  const placeholders = [
    shared.certificatePending,
    shared.trainingPending,
    shared.experiencePending,
  ];

  return (
    <section aria-labelledby="trust-shelf-title">
      <div className="text-start">
        <h2 id="trust-shelf-title" className="text-heading text-brand-ink">
          {title}
        </h2>
        <p className="mt-cluster max-w-3xl text-body-lg text-brand-ink-muted">{introduction}</p>
      </div>

      <ul className="mt-content grid list-none gap-5 md:grid-cols-3">
        {placeholders.map((label, index) => (
          <li
            key={label}
            data-certificate-placeholder="true"
            className="rounded-[2rem] border border-brand-ink/10 bg-brand-white p-6 text-start shadow-[0_1rem_4rem_rgba(31,51,49,0.05)]"
          >
            <div
              role="img"
              aria-label={shared.certificatePlaceholder}
              className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-brand-gray"
            >
              <div
                aria-hidden="true"
                className="absolute inset-[12%] rotate-1 rounded-lg border border-brand-ink/10 bg-brand-white shadow-sm"
              />
              <div
                aria-hidden="true"
                className="absolute start-[23%] end-[23%] top-[31%] h-px bg-brand-ink/15"
              />
              <div
                aria-hidden="true"
                className="absolute start-[23%] end-[31%] top-[46%] h-px bg-brand-ink/10"
              />
              <span className="absolute end-[18%] bottom-[14%] flex size-10 items-center justify-center rounded-full border border-brand-turquoise/50 bg-brand-pink text-xs font-semibold text-brand-turquoise-strong">
                <bdi dir="ltr">{index + 1}</bdi>
              </span>
            </div>
            <p className="mt-5 font-semibold text-brand-ink">{label}</p>
            <p className="mt-2 text-caption text-brand-ink-muted">
              {shared.certificatePlaceholder}
            </p>
          </li>
        ))}
      </ul>

      <a
        href={MESOESTETIC_PROFILE}
        rel="noreferrer"
        className="mt-6 inline-flex min-h-11 items-center rounded-full border border-brand-turquoise-strong px-5 py-2.5 text-sm font-semibold text-brand-turquoise-strong transition hover:bg-brand-turquoise-strong hover:text-brand-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise"
      >
        {shared.verifiedProfile}
      </a>
    </section>
  );
}
