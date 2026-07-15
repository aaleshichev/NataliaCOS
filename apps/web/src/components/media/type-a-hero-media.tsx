"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export type TypeACaptionTrack = {
  label: string;
  src: string;
  srcLang: "he" | "ru";
};

type TypeAHeroMediaProps = {
  captions: readonly TypeACaptionTrack[];
  locale: "he" | "ru";
  pauseLabel: string;
  playLabel: string;
  posterSrc: string;
  videoSrc: string;
};

type ConnectionWithSaveData = {
  addEventListener?: (type: "change", listener: () => void) => void;
  removeEventListener?: (type: "change", listener: () => void) => void;
  saveData?: boolean;
};

type NavigatorWithConnection = Navigator & {
  connection?: ConnectionWithSaveData;
};

type IdleDeadlineLike = {
  didTimeout: boolean;
  timeRemaining: () => number;
};

type WindowWithIdleCallback = Window & {
  cancelIdleCallback?: (handle: number) => void;
  requestIdleCallback?: (
    callback: (deadline: IdleDeadlineLike) => void,
    options?: { timeout: number },
  ) => number;
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", callback);

  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function subscribeToSaveData(callback: () => void) {
  const connection = (navigator as NavigatorWithConnection).connection;
  connection?.addEventListener?.("change", callback);

  return () => connection?.removeEventListener?.("change", callback);
}

function getSaveDataSnapshot() {
  return Boolean((navigator as NavigatorWithConnection).connection?.saveData);
}

function subscribeToDocumentVisibility(callback: () => void) {
  document.addEventListener("visibilitychange", callback);

  return () => document.removeEventListener("visibilitychange", callback);
}

function getDocumentVisibilitySnapshot() {
  return document.visibilityState === "visible";
}

function getConservativeServerSnapshot() {
  return true;
}

function getHiddenServerSnapshot() {
  return false;
}

function usePageIdle() {
  const [isIdle, setIsIdle] = useState(false);

  useEffect(() => {
    const idleWindow = window as WindowWithIdleCallback;
    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;

    const scheduleIdle = () => {
      if (idleWindow.requestIdleCallback) {
        idleHandle = idleWindow.requestIdleCallback(() => setIsIdle(true), { timeout: 1_500 });
        return;
      }

      timeoutHandle = window.setTimeout(() => setIsIdle(true), 250);
    };

    if (document.readyState === "complete") {
      scheduleIdle();
    } else {
      window.addEventListener("load", scheduleIdle, { once: true });
    }

    return () => {
      window.removeEventListener("load", scheduleIdle);

      if (idleHandle !== undefined) {
        idleWindow.cancelIdleCallback?.(idleHandle);
      }

      if (timeoutHandle !== undefined) {
        window.clearTimeout(timeoutHandle);
      }
    };
  }, []);

  return isIdle;
}

export function TypeAHeroMedia({
  captions,
  locale,
  pauseLabel,
  playLabel,
  posterSrc,
  videoSrc,
}: TypeAHeroMediaProps) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const isIdle = usePageIdle();
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getConservativeServerSnapshot,
  );
  const saveData = useSyncExternalStore(
    subscribeToSaveData,
    getSaveDataSnapshot,
    getConservativeServerSnapshot,
  );
  const isDocumentVisible = useSyncExternalStore(
    subscribeToDocumentVisibility,
    getDocumentVisibilitySnapshot,
    getHiddenServerSnapshot,
  );
  const sourceAttached =
    isIdle && isInViewport && isDocumentVisible && !prefersReducedMotion && !saveData;

  useEffect(() => {
    const mediaNode = mediaRef.current;

    if (!mediaNode) {
      return;
    }

    const IntersectionObserverConstructor = (
      globalThis as unknown as {
        IntersectionObserver?: typeof IntersectionObserver;
      }
    ).IntersectionObserver;

    if (!IntersectionObserverConstructor) {
      const fallbackHandle = window.setTimeout(() => setIsInViewport(true), 0);
      return () => window.clearTimeout(fallbackHandle);
    }

    const observer = new IntersectionObserverConstructor(
      ([entry]) => setIsInViewport(Boolean(entry?.isIntersecting)),
      { threshold: 0.01 },
    );
    observer.observe(mediaNode);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    video.load();

    if (!sourceAttached) {
      video.pause();
    }
  }, [sourceAttached]);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    if (!sourceAttached || isManuallyPaused) {
      video.pause();
      return;
    }

    void video.play().catch(() => setIsPlaying(false));
  }, [isManuallyPaused, sourceAttached]);

  const togglePlayback = () => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    if (video.paused) {
      setIsManuallyPaused(false);
      void video.play().catch(() => setIsPlaying(false));
      return;
    }

    setIsManuallyPaused(true);
    video.pause();
  };

  const mediaState =
    prefersReducedMotion || saveData ? "poster-only" : sourceAttached ? "ready" : "deferred";

  return (
    <>
      <div className="absolute inset-0" data-type-a-video-state={mediaState} ref={mediaRef}>
        <video
          aria-hidden="true"
          autoPlay={sourceAttached && !isManuallyPaused}
          className="size-full object-cover"
          loop
          muted
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
          playsInline
          poster={posterSrc}
          preload="none"
          ref={videoRef}
        >
          {sourceAttached ? <source src={videoSrc} type="video/mp4" /> : null}
          {sourceAttached
            ? captions.map((caption) => (
                <track
                  default={caption.srcLang === locale}
                  key={caption.srcLang}
                  kind="captions"
                  label={caption.label}
                  src={caption.src}
                  srcLang={caption.srcLang}
                />
              ))
            : null}
        </video>
      </div>

      {sourceAttached ? (
        <button
          className="absolute end-page bottom-8 z-20 inline-flex min-h-11 items-center justify-center rounded-full border border-brand-white/70 bg-black/70 px-4 py-2 text-sm font-semibold text-brand-white shadow-sm backdrop-blur-sm transition-colors hover:bg-brand-white hover:text-brand-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-white"
          onClick={togglePlayback}
          type="button"
        >
          {isPlaying ? pauseLabel : playLabel}
        </button>
      ) : null}
    </>
  );
}
