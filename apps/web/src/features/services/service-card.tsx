import Link from "next/link";

import type { ServiceCopy, StorefrontLocale } from "@/content/storefront";

type ServiceCardProps = {
  locale: StorefrontLocale;
  service: ServiceCopy;
  linkLabel: string;
};

export function ServiceCard({ locale, service, linkLabel }: ServiceCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-brand-white shadow-[0_1.5rem_5rem_rgba(31,51,49,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_2rem_6rem_rgba(31,51,49,0.12)]">
      <div aria-hidden="true" className="relative aspect-[16/9] overflow-hidden bg-brand-gray">
        <div className="absolute -start-[10%] -top-[30%] size-[72%] rounded-full bg-brand-pink blur-xl transition duration-500 group-hover:scale-110" />
        <div className="absolute -end-[10%] bottom-[-40%] size-[76%] rounded-full bg-brand-turquoise/25 blur-xl transition duration-500 group-hover:scale-110" />
        <div className="absolute start-[34%] top-[18%] h-[64%] w-[32%] rotate-6 rounded-[44%] border border-brand-white/80 bg-brand-white/55" />
      </div>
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
