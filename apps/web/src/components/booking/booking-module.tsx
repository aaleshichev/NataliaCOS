"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { trackConversionEvent } from "@/lib/analytics/events";
import type {
  BookingProviderMode,
  BookingServiceId,
  BookingServiceOption,
  BookingSlot,
} from "@/lib/booking/types";

export type BookingModuleCopy = {
  bookingFailed: string;
  commentHint: string;
  commentLabel: string;
  conflictError: string;
  dateLabel: string;
  description: string;
  disclosure: string;
  honeypotLabel: string;
  invalidError: string;
  locationLabel: string;
  mockDescription: string;
  mockTitle: string;
  nameLabel: string;
  noSlots: string;
  phoneLabel: string;
  privacyLabel: string;
  privacyPrefix: string;
  privacySuffix: string;
  providerUnavailable: string;
  rateLimitError: string;
  requiredHint: string;
  selectService: string;
  serviceLabel: string;
  slotLegend: string;
  slotsError: string;
  slotsLoading: string;
  slotsReady: string;
  submitLabel: string;
  submittingLabel: string;
  successDescription: string;
  successServiceLabel: string;
  successTimeLabel: string;
  successTitle: string;
  thankYouLabel: string;
  title: string;
};

type BookingModuleProps = {
  copy: BookingModuleCopy;
  initialServiceId?: BookingServiceId;
  locale: "he" | "ru";
  maximumDate: string;
  minimumDate: string;
  privacyHref: string;
  providerMode: BookingProviderMode;
  services: BookingServiceOption[];
};

type SlotsStatus = "error" | "idle" | "loading" | "ready";

type BookingSuccess = {
  providerMode: BookingProviderMode;
  serviceId: BookingServiceId;
  start: string;
};

function isBookingSlot(value: unknown): value is BookingSlot {
  if (!value || typeof value !== "object") {
    return false;
  }

  const slot = value as Record<string, unknown>;
  return (
    typeof slot.end === "string" && typeof slot.label === "string" && typeof slot.start === "string"
  );
}

function getBookingErrorMessage(errorCode: unknown, copy: BookingModuleCopy): string {
  switch (errorCode) {
    case "invalid_request":
      return copy.invalidError;
    case "provider_unavailable":
      return copy.providerUnavailable;
    case "rate_limited":
      return copy.rateLimitError;
    case "slot_unavailable":
      return copy.conflictError;
    default:
      return copy.bookingFailed;
  }
}

export function BookingModule({
  copy,
  initialServiceId,
  locale,
  maximumDate,
  minimumDate,
  privacyHref,
  providerMode: initialProviderMode,
  services,
}: BookingModuleProps) {
  const titleId = useId();
  const statusId = useId();
  const bookingKeyRef = useRef("");
  const submitErrorRef = useRef<HTMLParagraphElement>(null);
  const successTitleRef = useRef<HTMLHeadingElement>(null);
  const [serviceId, setServiceId] = useState<BookingServiceId | "">(initialServiceId ?? "");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<BookingSlot[]>([]);
  const [slotsStatus, setSlotsStatus] = useState<SlotsStatus>("idle");
  const [selectedStart, setSelectedStart] = useState("");
  const [hasOpenedDetails, setHasOpenedDetails] = useState(false);
  const [providerMode, setProviderMode] = useState<BookingProviderMode>(initialProviderMode);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState<BookingSuccess | null>(null);
  const selectedService = useMemo(
    () => services.find((service) => service.id === serviceId),
    [serviceId, services],
  );

  useEffect(() => {
    if (success) {
      successTitleRef.current?.focus();
    }
  }, [success]);

  useEffect(() => {
    if (submitError) {
      submitErrorRef.current?.focus();
    }
  }, [submitError]);

  useEffect(() => {
    if (!serviceId || !date) {
      return;
    }

    const controller = new AbortController();
    const loadSlots = async () => {
      try {
        const query = new URLSearchParams({ date, locale, service: serviceId });
        const response = await fetch(`/api/booking/slots?${query.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();

        if (!payload || typeof payload !== "object") {
          throw new Error("Availability request failed.");
        }

        if (!response.ok) {
          const errorCode = (payload as { error?: unknown }).error;
          setSlots([]);
          setSlotsStatus("error");
          setSubmitError(getBookingErrorMessage(errorCode, copy));
          return;
        }

        const data = payload as { providerMode?: unknown; slots?: unknown };
        const nextSlots = Array.isArray(data.slots) ? data.slots.filter(isBookingSlot) : null;

        if (!nextSlots) {
          throw new Error("Availability response is invalid.");
        }

        if (data.providerMode === "google" || data.providerMode === "mock") {
          setProviderMode(data.providerMode);
        }
        setSlots(nextSlots);
        setSlotsStatus("ready");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setSlots([]);
        setSlotsStatus("error");
      }
    };

    void loadSlots();
    return () => controller.abort();
  }, [copy, date, locale, refreshVersion, serviceId]);

  if (success) {
    const service = services.find((item) => item.id === success.serviceId);
    const formattedStart = new Intl.DateTimeFormat(locale === "he" ? "he-IL" : "ru-RU", {
      day: "numeric",
      hour: "2-digit",
      hourCycle: "h23",
      minute: "2-digit",
      month: "long",
      timeZone: "Asia/Jerusalem",
      year: "numeric",
    }).format(new Date(success.start));
    const thankYouQuery = new URLSearchParams({ service: success.serviceId });

    return (
      <section
        aria-labelledby={titleId}
        className="rounded-[2rem] border border-brand-turquoise/25 bg-brand-white p-6 text-start shadow-[0_1.5rem_5rem_rgba(31,51,49,0.08)] sm:p-8"
        data-booking-mode={success.providerMode}
        data-booking-state="confirmed"
      >
        <p className="text-caption font-semibold tracking-[0.16em] text-brand-turquoise-strong uppercase">
          {copy.locationLabel}
        </p>
        <h2
          className="mt-3 text-heading text-brand-ink"
          id={titleId}
          ref={successTitleRef}
          tabIndex={-1}
        >
          {copy.successTitle}
        </h2>
        <p className="mt-4 max-w-2xl text-body-lg text-brand-ink-muted">
          {copy.successDescription}
        </p>
        <dl className="mt-6 grid gap-4 rounded-3xl bg-brand-gray p-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-brand-ink-muted">
              {copy.successServiceLabel}
            </dt>
            <dd className="mt-1 font-semibold text-brand-ink">{service?.name}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-brand-ink-muted">{copy.successTimeLabel}</dt>
            <dd className="mt-1 font-semibold text-brand-ink">
              <bdi>{formattedStart}</bdi>
            </dd>
          </div>
        </dl>
        {success.providerMode === "mock" ? (
          <div className="mt-6 rounded-2xl border border-brand-turquoise-strong/30 bg-brand-pink/40 p-4">
            <h3 className="font-semibold text-brand-ink">{copy.mockTitle}</h3>
            <p className="mt-1 text-sm leading-6 text-brand-ink-muted">{copy.mockDescription}</p>
          </div>
        ) : null}
        <Link
          className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-brand-turquoise-strong px-7 py-3 font-semibold text-brand-white transition-colors hover:bg-brand-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
          href={`/${locale}/booking/thank-you?${thankYouQuery.toString()}`}
        >
          {copy.thankYouLabel}
        </Link>
      </section>
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!serviceId || !selectedStart) {
      setSubmitError(copy.invalidError);
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    bookingKeyRef.current ||= crypto.randomUUID();
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/booking", {
        body: JSON.stringify({
          bookingKey: bookingKeyRef.current,
          comment: formData.get("comment"),
          locale,
          name: formData.get("name"),
          phone: formData.get("phone"),
          privacyAccepted: formData.get("privacyAccepted") === "on",
          serviceId,
          start: selectedStart,
          website: formData.get("website"),
        }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const payload: unknown = await response.json();

      if (!response.ok || !payload || typeof payload !== "object") {
        const errorCode =
          payload && typeof payload === "object"
            ? (payload as { error?: unknown }).error
            : undefined;
        setSubmitError(getBookingErrorMessage(errorCode, copy));

        if (response.status === 409) {
          bookingKeyRef.current = "";
          setSelectedStart("");
          setSlotsStatus("loading");
          setRefreshVersion((version) => version + 1);
        }
        return;
      }

      const booking = (payload as { booking?: unknown }).booking;

      if (!booking || typeof booking !== "object") {
        setSubmitError(copy.bookingFailed);
        return;
      }

      const confirmation = booking as { providerMode?: unknown; start?: unknown };

      if (
        typeof confirmation.start !== "string" ||
        (confirmation.providerMode !== "google" && confirmation.providerMode !== "mock")
      ) {
        setSubmitError(copy.bookingFailed);
        return;
      }

      trackConversionEvent("booking_click", {
        locale,
        page_key: "contact:booking-confirmed",
        service_slug: serviceId,
      });
      setSuccess({
        providerMode: confirmation.providerMode,
        serviceId,
        start: confirmation.start,
      });
    } catch {
      setSubmitError(copy.bookingFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby={titleId}
      className="overflow-hidden rounded-[2rem] border border-brand-turquoise/20 bg-brand-white shadow-[0_1.5rem_5rem_rgba(31,51,49,0.08)]"
      data-booking-mode={providerMode}
      data-booking-service={serviceId || "unselected"}
      data-booking-state="form"
    >
      <div className="bg-brand-pink/35 p-6 text-start sm:p-8">
        <p className="text-caption font-semibold tracking-[0.16em] text-brand-turquoise-strong uppercase">
          {copy.locationLabel}
        </p>
        <h2 className="mt-3 text-heading text-brand-ink" id={titleId}>
          {copy.title}
        </h2>
        <p className="mt-4 max-w-3xl text-body-lg text-brand-ink-muted">{copy.description}</p>
      </div>

      <form className="grid gap-7 p-6 text-start sm:p-8" onSubmit={handleSubmit}>
        {providerMode === "mock" ? (
          <div
            className="rounded-2xl border border-brand-turquoise-strong/30 bg-brand-gray p-4"
            data-booking-demo-notice
          >
            <h3 className="font-semibold text-brand-ink">{copy.mockTitle}</h3>
            <p className="mt-1 text-sm leading-6 text-brand-ink-muted">{copy.mockDescription}</p>
          </div>
        ) : null}

        <p className="text-sm text-brand-ink-muted">{copy.requiredHint}</p>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 font-semibold text-brand-ink">
            {copy.serviceLabel}
            <select
              className="min-h-12 rounded-2xl border border-brand-ink/20 bg-brand-white px-4 py-3 font-normal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-turquoise-strong"
              onChange={(event) => {
                bookingKeyRef.current = "";
                setServiceId(event.target.value as BookingServiceId | "");
                setDate("");
                setSelectedStart("");
                setHasOpenedDetails(false);
                setSubmitError("");
                setSlots([]);
                setSlotsStatus("idle");
              }}
              required
              value={serviceId}
            >
              <option value="">{copy.selectService}</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 font-semibold text-brand-ink">
            {copy.dateLabel}
            <input
              className="min-h-12 rounded-2xl border border-brand-ink/20 bg-brand-white px-4 py-3 font-normal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-turquoise-strong disabled:cursor-not-allowed disabled:opacity-60"
              dir="ltr"
              disabled={!serviceId}
              max={maximumDate}
              min={minimumDate}
              onChange={(event) => {
                bookingKeyRef.current = "";
                const nextDate = event.target.value;
                setDate(nextDate);
                setSelectedStart("");
                setHasOpenedDetails(false);
                setSubmitError("");
                setSlots([]);
                setSlotsStatus(nextDate ? "loading" : "idle");
              }}
              required
              type="date"
              value={date}
            />
          </label>
        </div>

        {serviceId && date ? (
          <fieldset
            aria-busy={slotsStatus === "loading"}
            aria-describedby={statusId}
            className="grid gap-3"
          >
            <legend className="font-semibold text-brand-ink">{copy.slotLegend}</legend>
            <div aria-live="polite" className="min-h-6 text-sm text-brand-ink-muted" id={statusId}>
              {slotsStatus === "loading" ? copy.slotsLoading : null}
              {slotsStatus === "error" ? copy.slotsError : null}
              {slotsStatus === "ready" && slots.length === 0 ? copy.noSlots : null}
              {slotsStatus === "ready" && slots.length > 0
                ? copy.slotsReady.replace(
                    "{count}",
                    new Intl.NumberFormat(locale === "he" ? "he-IL" : "ru-RU").format(slots.length),
                  )
                : null}
            </div>
            {slots.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {slots.map((slot) => (
                  <label key={slot.start}>
                    <input
                      checked={selectedStart === slot.start}
                      className="peer sr-only"
                      name="slot"
                      onChange={() => {
                        bookingKeyRef.current = "";
                        setSelectedStart(slot.start);
                        setHasOpenedDetails(true);
                        setSubmitError("");
                      }}
                      required
                      type="radio"
                      value={slot.start}
                    />
                    <span className="inline-flex min-h-11 min-w-20 cursor-pointer items-center justify-center rounded-full border border-brand-ink/20 bg-brand-white px-4 py-2 font-semibold text-brand-ink transition-colors hover:border-brand-turquoise-strong peer-checked:border-brand-turquoise-strong peer-checked:bg-brand-turquoise-strong peer-checked:text-brand-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-brand-turquoise-strong">
                      <bdi dir="ltr">{slot.label}</bdi>
                    </span>
                  </label>
                ))}
              </div>
            ) : null}
          </fieldset>
        ) : null}

        {submitError ? (
          <p
            className="rounded-2xl border border-red-800/25 bg-red-50 p-4 text-sm font-semibold text-red-900"
            ref={submitErrorRef}
            role="alert"
            tabIndex={-1}
          >
            {submitError}
          </p>
        ) : null}

        {hasOpenedDetails && selectedService ? (
          <div className="grid gap-5 border-t border-brand-ink/10 pt-7">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 font-semibold text-brand-ink">
                {copy.nameLabel}
                <input
                  autoComplete="name"
                  className="min-h-12 rounded-2xl border border-brand-ink/20 px-4 py-3 font-normal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-turquoise-strong"
                  maxLength={80}
                  minLength={2}
                  name="name"
                  required
                />
              </label>
              <label className="grid gap-2 font-semibold text-brand-ink">
                {copy.phoneLabel}
                <input
                  autoComplete="tel"
                  className="min-h-12 rounded-2xl border border-brand-ink/20 px-4 py-3 text-start font-normal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-turquoise-strong"
                  dir="ltr"
                  inputMode="tel"
                  maxLength={30}
                  name="phone"
                  pattern={"[+0-9 \\(\\)\\.\\-]{7,30}"}
                  required
                  type="tel"
                />
              </label>
            </div>

            <label className="grid gap-2 font-semibold text-brand-ink">
              {copy.commentLabel}
              <textarea
                className="min-h-28 rounded-2xl border border-brand-ink/20 px-4 py-3 font-normal focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-turquoise-strong"
                maxLength={500}
                name="comment"
              />
              <span className="text-sm font-normal text-brand-ink-muted">{copy.commentHint}</span>
            </label>

            <div className="rounded-2xl bg-brand-gray p-4 text-sm leading-6 text-brand-ink-muted">
              <p>{copy.disclosure}</p>
              <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3 font-semibold text-brand-ink">
                <input
                  className="mt-1 size-5 shrink-0 accent-brand-turquoise-strong focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-turquoise-strong"
                  name="privacyAccepted"
                  required
                  type="checkbox"
                />
                <span>
                  {copy.privacyPrefix}{" "}
                  <Link
                    className="underline decoration-brand-turquoise-strong underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-turquoise-strong"
                    href={privacyHref}
                  >
                    {copy.privacyLabel}
                  </Link>{" "}
                  {copy.privacySuffix}
                </span>
              </label>
            </div>

            <label
              aria-hidden="true"
              className="pointer-events-none absolute -start-[10000px] top-auto size-px overflow-hidden"
            >
              {copy.honeypotLabel}
              <input autoComplete="off" name="website" tabIndex={-1} />
            </label>

            <button
              className="inline-flex min-h-12 w-fit items-center justify-center rounded-full bg-brand-turquoise-strong px-7 py-3 font-semibold text-brand-white shadow-[0_0.75rem_2rem_rgba(33,111,106,0.2)] transition-colors hover:bg-brand-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong disabled:cursor-wait disabled:opacity-60"
              disabled={isSubmitting || !selectedStart}
              type="submit"
            >
              {isSubmitting ? copy.submittingLabel : copy.submitLabel}
            </button>
          </div>
        ) : null}
      </form>
    </section>
  );
}
