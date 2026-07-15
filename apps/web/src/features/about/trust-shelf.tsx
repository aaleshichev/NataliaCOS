import type { StorefrontCopy, StorefrontLocale } from "@/content/storefront";
import { verifiedPublicContent } from "@/content/verified-content";

const MESOESTETIC_PROFILE =
  "https://mesoestetic-israel.com/professionals/%D7%A0%D7%98%D7%9C%D7%99%D7%94-%D7%9E%D7%99%D7%9C%D7%A0%D7%A8/";

type TrustShelfProps = {
  locale: StorefrontLocale;
  title: string;
  introduction: string;
  shared: StorefrontCopy["shared"];
};

export function TrustShelf({ locale, title, introduction, shared }: TrustShelfProps) {
  const placeholders = [
    shared.certificatePending,
    shared.trainingPending,
    shared.experiencePending,
  ];
  const numberLocale = locale === "he" ? "he-IL" : "ru-RU";
  const trust = verifiedPublicContent.trust;
  const metrics = [
    {
      label: shared.trustRecommendationLabel,
      value: `${trust.recommendationPercent}%`,
    },
    {
      label: shared.trustReviewsLabel,
      value: new Intl.NumberFormat(numberLocale).format(trust.reviewCount),
    },
    {
      label: shared.trustFollowersLabel,
      value: new Intl.NumberFormat(numberLocale, {
        compactDisplay: "short",
        maximumFractionDigits: 1,
        notation: "compact",
      }).format(trust.followerCount),
    },
  ];
  const verifiedDate = new Intl.DateTimeFormat(numberLocale, {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
    year: "numeric",
  }).format(new Date(`${trust.asOf}T00:00:00Z`));

  return (
    <section aria-labelledby="trust-shelf-title">
      <div className="text-start">
        <h2 id="trust-shelf-title" className="text-heading text-brand-ink">
          {title}
        </h2>
        <p className="mt-cluster max-w-3xl text-body-lg text-brand-ink-muted">{introduction}</p>
      </div>

      <div className="mt-content overflow-hidden rounded-[2rem] border border-brand-turquoise/20 bg-brand-pink/45 p-5 sm:p-7">
        <dl className="grid grid-cols-3 gap-3 text-center">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex min-w-0 flex-col rounded-[1.25rem] bg-brand-white/75 p-3 sm:p-5"
            >
              <dt className="mt-2 text-xs leading-5 text-brand-ink-muted sm:text-sm">
                {metric.label}
              </dt>
              <dd className="order-first text-2xl font-semibold text-brand-ink sm:text-4xl">
                <bdi dir="ltr">{metric.value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-center text-caption text-brand-ink-muted">
          {shared.trustAsOfLabel}
          <bdi dir="ltr">{verifiedDate}</bdi>
          <span aria-hidden="true"> · </span>
          {trust.source}
        </p>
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
