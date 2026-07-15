import { BookingModule, type BookingModuleCopy } from "@/components/booking/booking-module";
import { MapConsentFacade } from "@/components/contact/map-consent-facade";
import type { StorefrontCopy, StorefrontLocale } from "@/content/storefront";
import type {
  BookingProviderMode,
  BookingServiceId,
  BookingServiceOption,
} from "@/lib/booking/types";
import type { ContactRuntimeConfig } from "@/lib/contact-config";

type ContactPageContentProps = {
  booking: {
    copy: BookingModuleCopy;
    initialServiceId?: BookingServiceId;
    maximumDate: string;
    minimumDate: string;
    privacyHref: string;
    providerMode: BookingProviderMode;
    services: BookingServiceOption[];
  };
  copy: StorefrontCopy;
  locale: StorefrontLocale;
  runtime: ContactRuntimeConfig;
};

type ContactItemProps = {
  title: string;
  value: string;
  href?: string;
  valueDirection?: "ltr";
  pending?: boolean;
};

function ContactItem({ title, value, href, valueDirection, pending = false }: ContactItemProps) {
  return (
    <article className="rounded-[1.5rem] border border-brand-ink/10 bg-brand-white p-5 text-start shadow-[0_1rem_3rem_rgba(31,51,49,0.05)]">
      <h2 className="text-caption font-semibold tracking-[0.12em] text-brand-turquoise-strong uppercase">
        {title}
      </h2>
      {href ? (
        <a
          href={href}
          className="mt-3 inline-flex min-h-11 items-center font-semibold text-brand-ink underline decoration-brand-turquoise/50 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise"
        >
          <bdi dir={valueDirection}>{value}</bdi>
        </a>
      ) : (
        <p
          data-contact-config={pending ? "pending" : undefined}
          className="mt-3 leading-7 text-brand-ink-muted"
        >
          {value}
        </p>
      )}
    </article>
  );
}

export function ContactPageContent({ booking, locale, copy, runtime }: ContactPageContentProps) {
  const contact = copy.contact;

  return (
    <main data-fragment-focus id="main-content" tabIndex={-1}>
      <section className="relative isolate overflow-hidden bg-brand-pink/40 ps-page pe-page py-section">
        <div
          aria-hidden="true"
          className="absolute -start-28 top-[-40%] -z-10 size-96 rounded-full bg-brand-white/85 blur-3xl"
        />
        <div className="mx-auto max-w-5xl text-start">
          <p className="text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
            {contact.eyebrow}
          </p>
          <h1 className="mt-cluster text-display text-brand-ink text-balance">{contact.title}</h1>
          <p className="mt-content max-w-3xl text-body-lg text-brand-ink-muted">
            {contact.introduction}
          </p>
        </div>
      </section>

      <section
        className="scroll-mt-8 ps-page pe-page py-section"
        data-fragment-focus
        id="contact-details"
        tabIndex={-1}
      >
        <div className="mx-auto grid max-w-[90rem] gap-5 md:grid-cols-2 xl:grid-cols-4">
          <ContactItem
            title={contact.addressTitle}
            value={runtime.addressLabel ?? contact.address}
            pending={!runtime.addressLabel}
          />
          <ContactItem
            title={contact.hoursTitle}
            value={runtime.hoursLabel ?? contact.hours}
            pending={!runtime.hoursLabel}
          />
          <ContactItem
            title={contact.phoneTitle}
            value={runtime.phoneLabel ?? contact.phonePending}
            href={runtime.phoneHref}
            valueDirection={runtime.phoneLabel ? "ltr" : undefined}
            pending={!runtime.phoneHref}
          />
          <ContactItem
            title={contact.emailTitle}
            value={runtime.emailLabel ?? contact.emailPending}
            href={runtime.emailHref}
            valueDirection={runtime.emailLabel ? "ltr" : undefined}
            pending={!runtime.emailHref}
          />
        </div>
      </section>

      <section className="bg-brand-gray ps-page pe-page py-section">
        <div className="mx-auto grid max-w-[90rem] items-start gap-content lg:grid-cols-[0.7fr_1.3fr]">
          <div className="text-start">
            <h2 className="text-heading text-brand-ink">{contact.mapTitle}</h2>
            <p className="mt-cluster text-body-lg text-brand-ink-muted">{contact.mapBody}</p>
            <div className="mt-content">
              <h3 className="text-xl font-semibold text-brand-ink">{contact.socialTitle}</h3>
              <ul className="mt-3 grid gap-2 text-sm">
                <li>
                  <a
                    href={runtime.instagramUrl}
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center font-semibold text-brand-turquoise-strong underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise"
                  >
                    {contact.instagramLabel}
                  </a>
                </li>
                <li>
                  {runtime.facebookUrl ? (
                    <a
                      href={runtime.facebookUrl}
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center font-semibold text-brand-turquoise-strong underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-turquoise-strong"
                    >
                      Facebook
                    </a>
                  ) : (
                    <span className="inline-flex min-h-11 items-center text-brand-ink-muted">
                      {contact.facebookPending}
                    </span>
                  )}
                </li>
                <li>
                  {runtime.threadsUrl ? (
                    <a
                      href={runtime.threadsUrl}
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center font-semibold text-brand-turquoise-strong underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-turquoise-strong"
                    >
                      Threads
                    </a>
                  ) : (
                    <span className="inline-flex min-h-11 items-center text-brand-ink-muted">
                      {contact.threadsPending}
                    </span>
                  )}
                </li>
                {runtime.youtubeUrl ? (
                  <li>
                    <a
                      href={runtime.youtubeUrl}
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center font-semibold text-brand-turquoise-strong underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise"
                    >
                      YouTube
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
          <MapConsentFacade
            title={contact.mapTitle}
            body={contact.mapBody}
            buttonLabel={contact.mapButton}
            unavailableLabel={contact.mapUnavailable}
            frameTitle={contact.mapFrameTitle}
            embedUrl={runtime.mapEmbedUrl}
          />
        </div>
      </section>

      <section
        className="scroll-mt-8 bg-brand-ink ps-page pe-page py-section"
        data-fragment-focus
        data-focus-self-dark
        id="booking"
        tabIndex={-1}
      >
        <div className="mx-auto max-w-5xl">
          <BookingModule
            copy={booking.copy}
            initialServiceId={booking.initialServiceId}
            locale={locale}
            maximumDate={booking.maximumDate}
            minimumDate={booking.minimumDate}
            privacyHref={booking.privacyHref}
            providerMode={booking.providerMode}
            services={booking.services}
          />
        </div>
      </section>
    </main>
  );
}
