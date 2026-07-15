import Link from "next/link";

import { VerifiedPhoto } from "@/components/media/verified-photo";
import type { ServiceCopy, StorefrontLocale } from "@/content/storefront";
import { verifiedServiceVisuals } from "@/content/verified-content";

type ServiceCardProps = {
  locale: StorefrontLocale;
  service: ServiceCopy;
  linkLabel: string;
};

export function ServiceCard({ locale, service, linkLabel }: ServiceCardProps) {
  const visual = verifiedServiceVisuals[service.slug].card;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-brand-white shadow-[0_1.5rem_5rem_rgba(31,51,49,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_2rem_6rem_rgba(31,51,49,0.12)]">
      <figure className="relative aspect-[4/3] overflow-hidden bg-brand-gray">
        <VerifiedPhoto
          asset={visual}
          className="object-cover transition duration-700 group-hover:scale-[1.025]"
          locale={locale}
          sizes="(min-width: 1280px) 20vw, (min-width: 768px) 50vw, 100vw"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-brand-ink/25 to-transparent"
        />
      </figure>
      <div className="flex flex-1 flex-col p-6 text-start sm:p-7">
        <p className="text-caption font-semibold tracking-[0.16em] text-brand-turquoise-strong uppercase">
          {service.eyebrow}
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-brand-ink">{service.name}</h2>
        <p className="mt-4 flex-1 leading-7 text-brand-ink-muted">{service.summary}</p>
        <Link
          href={`/${locale}/services/${service.slug}`}
          className="mt-6 inline-flex min-h-11 items-center self-start rounded-full border border-brand-ink px-5 py-2.5 text-sm font-semibold text-brand-ink transition hover:border-brand-turquoise-strong hover:bg-brand-turquoise-strong hover:text-brand-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise"
        >
          {linkLabel}
        </Link>
      </div>
    </article>
  );
}
