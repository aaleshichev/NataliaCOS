"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";

import type { Locale } from "@/i18n/routing";

import type { FromNatalyaLabels, FromNatalyaMedia } from "./types";

type FromNatalyaMediaProps = {
  labels: FromNatalyaLabels;
  locale: Locale;
  media: FromNatalyaMedia;
};

function hasBilingualCaptions(media: FromNatalyaMedia) {
  return Boolean(media.captions?.he?.src?.trim() && media.captions?.ru?.src?.trim());
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
      <path d="m9 7 8 5-8 5V7Z" fill="currentColor" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
      <path d="m7 7 10 10M17 7 7 17" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function GeometricPortraitPlaceholder({ badge, label }: { badge: string; label: string }) {
  return (
    <div
      aria-label={label}
      className="relative size-full overflow-hidden rounded-full bg-brand-gray"
      data-placeholder="natalya-portrait"
      role="img"
    >
      <span
        aria-hidden="true"
        className="absolute -start-3 -top-3 size-20 rounded-full bg-brand-pink"
      />
      <span
        aria-hidden="true"
        className="absolute -end-5 bottom-0 size-20 rounded-full bg-brand-turquoise/35"
      />
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[1rem] border border-brand-white/90 bg-brand-white/70"
      />
      <span className="absolute left-1/2 top-1 -translate-x-1/2 rounded-full border border-brand-turquoise/20 bg-brand-white/90 px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.08em] text-brand-turquoise-strong uppercase">
        {badge}
      </span>
    </div>
  );
}

function CircularPreview({ labels, locale, media }: FromNatalyaMediaProps) {
  const preview = media.kind === "video" ? (media.poster ?? media.photo) : media.photo;

  if (!preview?.src) {
    return (
      <GeometricPortraitPlaceholder
        badge={labels.placeholderBadge}
        label={media.kind === "video" ? labels.videoPlaceholder : labels.portraitPlaceholder}
      />
    );
  }

  const objectPosition = preview.focalPoint
    ? `${preview.focalPoint.x * 100}% ${preview.focalPoint.y * 100}%`
    : "50% 50%";

  return (
    <Image
      alt={preview.alt[locale]}
      className="object-cover"
      fill
      sizes="(min-width: 640px) 128px, 96px"
      src={preview.src}
      style={{ objectPosition }}
    />
  );
}

export function FromNatalyaMediaView({ labels, locale, media }: FromNatalyaMediaProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const isVideoReady = Boolean(
    media.kind === "video" &&
    media.video?.src?.trim() &&
    media.poster?.src?.trim() &&
    hasBilingualCaptions(media),
  );

  const openVideo = () => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    dialog.showModal();
    setIsDialogOpen(true);
  };

  const closeVideo = () => {
    dialogRef.current?.close();
  };

  const handleDialogClose = () => {
    videoRef.current?.pause();
    setIsDialogOpen(false);
  };

  const preview = (
    <div className="relative size-full overflow-hidden rounded-full bg-brand-white">
      <CircularPreview labels={labels} locale={locale} media={media} />
    </div>
  );

  return (
    <>
      <div
        className="size-24 shrink-0 rounded-full border-[3px] border-brand-turquoise bg-brand-white p-1 shadow-[0_1rem_3rem_rgba(31,51,49,0.12)] sm:size-32"
        data-from-natalya-video={
          media.kind === "video" ? (isVideoReady ? "ready" : "placeholder") : "not-video"
        }
      >
        {isVideoReady ? (
          <button
            aria-haspopup="dialog"
            aria-label={labels.playVideo}
            className="group relative size-full cursor-pointer rounded-full focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
            onClick={openVideo}
            type="button"
          >
            {preview}
            <span
              aria-hidden="true"
              className="absolute bottom-0 end-0 grid size-9 place-items-center rounded-full border-2 border-brand-white bg-brand-turquoise-strong text-brand-white shadow-md transition-transform group-hover:scale-105 sm:size-10"
            >
              <PlayIcon />
            </span>
          </button>
        ) : (
          preview
        )}
      </div>

      {isVideoReady ? (
        <dialog
          aria-describedby={descriptionId}
          aria-labelledby={titleId}
          className="m-auto max-h-[calc(100dvh-2rem)] w-[min(92vw,34rem)] overflow-y-auto rounded-[2rem] border border-brand-turquoise/25 bg-brand-white p-0 text-brand-ink shadow-[0_2rem_8rem_rgba(31,51,49,0.28)] backdrop:bg-brand-ink/55"
          onClose={handleDialogClose}
          ref={dialogRef}
        >
          <div className="flex items-center justify-between gap-4 border-b border-brand-gray px-5 py-4">
            <h2 className="text-lg font-semibold" id={titleId}>
              {labels.videoTitle}
            </h2>
            <button
              aria-label={labels.closeVideo}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-brand-ink/15 transition-colors hover:bg-brand-gray focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-turquoise-strong"
              onClick={closeVideo}
              type="button"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="p-5">
            {isDialogOpen && media.video?.src ? (
              <video
                className="mx-auto max-h-[60dvh] w-full rounded-[1.5rem] bg-brand-ink object-contain"
                controls
                playsInline
                poster={media.poster?.src}
                preload="metadata"
                ref={videoRef}
              >
                <source src={media.video.src} type={media.video.mimeType} />
                {(["he", "ru"] as const).map((captionLocale) => {
                  const caption = media.captions?.[captionLocale];

                  return caption?.src ? (
                    <track
                      default={captionLocale === locale}
                      key={captionLocale}
                      kind="captions"
                      label={captionLocale === "he" ? "עברית" : "Русский"}
                      src={caption.src}
                      srcLang={captionLocale}
                    />
                  ) : null;
                })}
                {labels.videoFallback}
              </video>
            ) : (
              <div
                aria-label={labels.videoPlaceholder}
                className="relative mx-auto grid aspect-[9/14] max-h-[55dvh] place-items-center overflow-hidden rounded-[1.5rem] bg-brand-gray p-8 text-center"
                data-placeholder="natalya-video"
                role="img"
              >
                <span
                  aria-hidden="true"
                  className="absolute -start-16 top-10 size-48 rounded-full bg-brand-pink/80 blur-sm"
                />
                <span
                  aria-hidden="true"
                  className="absolute -end-14 bottom-10 size-44 rounded-full bg-brand-turquoise/25 blur-sm"
                />
                <p className="relative max-w-xs text-body-lg font-medium">
                  {labels.videoPlaceholder}
                </p>
              </div>
            )}
            <p className="mt-4 text-caption text-brand-ink-muted" id={descriptionId}>
              {labels.captionSlot}
            </p>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
