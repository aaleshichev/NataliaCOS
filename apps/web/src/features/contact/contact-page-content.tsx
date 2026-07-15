import { MapConsentFacade } from "@/components/contact/map-consent-facade";
import type { StorefrontCopy, StorefrontLocale } from "@/content/storefront";
import type { ContactRuntimeConfig } from "@/lib/contact-config";

type ContactPageContentProps = {
  locale: StorefrontLocale;
  copy: StorefrontCopy;
  runtime: ContactRuntimeConfig;
};

type ContactItemProps = {
  title: string;
  value: string;
  href?: string;
};

function ContactItem({ title, value, href }: ContactItemProps) {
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
          {value}
        </a>
      ) : (
        <p data-contact-config="pending" className="mt-3 leading-7 text-brand-ink-muted">
          {value}
        </p>
      )}
    </article>
  );
}

export function ContactPageContent({ locale, copy, runtime }: ContactPageContentProps) {
  const contact = copy.contact;

  return (
    <main>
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

      <section className="ps-page pe-page py-section">
        <div className="mx-auto grid max-w-[90rem] gap-5 md:grid-cols-2 xl:grid-cols-4">
          <ContactItem title={contact.addressTitle} value={contact.address} />
          <ContactItem title={contact.hoursTitle} value={contact.hours} />
          <ContactItem
            title={contact.phoneTitle}
            value={runtime.phoneLabel ?? contact.phonePending}
            href={runtime.phoneHref}
          />
          <ContactItem
            title={contact.emailTitle}
            value={runtime.emailLabel ?? contact.emailPending}
            href={runtime.emailHref}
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
                      className="inline-flex min-h-11 items-center font-semibold text-brand-turquoise-strong underline underline-offset-4"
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
                      className="inline-flex min-h-11 items-center font-semibold text-brand-turquoise-strong underline underline-offset-4"
                    >
                      Threads
                    </a>
                  ) : (
                    <span className="inline-flex min-h-11 items-center text-brand-ink-muted">
                      {contact.threadsPending}
                    </span>
                  )}
                </li>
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

      <section id="booking" className="scroll-mt-8 bg-brand-ink ps-page pe-page py-section">
        <div
          data-booking-integration="pending-stream-d"
          className="mx-auto max-w-4xl rounded-[2rem] border border-brand-white/20 bg-brand-white/5 p-7 text-start text-brand-white sm:p-10"
        >
          <p className="text-caption font-semibold tracking-[0.16em] text-brand-pink uppercase">
            {locale === "he" ? "חיפה" : "Хайфа"}
          </p>
          <h2 className="mt-3 text-heading">{contact.bookingTitle}</h2>
          <p className="mt-cluster max-w-2xl text-body-lg text-brand-white/75">
            {contact.bookingBody}
          </p>
        </div>
      </section>
    </main>
  );
}
