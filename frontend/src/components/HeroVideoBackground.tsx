"use client";

import { useEffect, useRef, useState } from "react";

interface HeroVideoBackgroundProps {
  src?: string;
  mobileSrc?: string;
  poster?: string;
}

export function HeroVideoBackground({
  src = "/media/hero-coffee-loop.mp4",
  mobileSrc = "/media/hero-coffee-loop-mobile.mp4",
  poster = "/media/hero-poster.jpg",
}: HeroVideoBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [disableVideo, setDisableVideo] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const disableVideoRef = useRef(false);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const isInViewRef = useRef(true);

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia("(max-width: 767px)");
    const navConn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;

    const syncMediaConfig = () => {
      setReducedMotion(mqMotion.matches);
      const shouldDisable = mqMotion.matches || Boolean(navConn?.saveData);
      disableVideoRef.current = shouldDisable;
      setDisableVideo(shouldDisable);
      if (shouldDisable) {
        setActiveSrc(null);
        setVideoReady(false);
        return;
      }
      const nextSrc = mqMobile.matches ? mobileSrc : src;
      setActiveSrc((prev) => {
        if (prev !== nextSrc) {
          setVideoReady(false);
        }
        return nextSrc;
      });
    };

    // Yield one animation frame so the crisp LCP hero poster paints uncontested first
    const rafId = window.requestAnimationFrame(syncMediaConfig);
    mqMotion.addEventListener("change", syncMediaConfig);
    mqMobile.addEventListener("change", syncMediaConfig);

    return () => {
      window.cancelAnimationFrame(rafId);
      mqMotion.removeEventListener("change", syncMediaConfig);
      mqMobile.removeEventListener("change", syncMediaConfig);
    };
  }, [mobileSrc, src]);

  useEffect(() => {
    if (disableVideo || !activeSrc) return;
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    let unmounted = false;
    let stallTimer: number | null = null;
    let retryInteractionAttached = false;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    video.load();

    const shouldPlayNow = () =>
      !unmounted &&
      !disableVideoRef.current &&
      !document.hidden &&
      isInViewRef.current;

    const tryPlay = async () => {
      if (!shouldPlayNow()) return;
      video.muted = true;
      try {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          await playPromise;
        }
        if (!unmounted && isInViewRef.current) {
          setVideoReady(true);
        }
      } catch {
        attachInteractionRetry();
      }
    };

    const onUserGesture = () => {
      if (!shouldPlayNow()) return;
      if (video.paused) {
        void tryPlay();
      }
    };

    const attachInteractionRetry = () => {
      if (retryInteractionAttached) return;
      retryInteractionAttached = true;
      window.addEventListener("pointerdown", onUserGesture, { passive: true });
      window.addEventListener("touchstart", onUserGesture, { passive: true });
      window.addEventListener("click", onUserGesture, { passive: true });
      window.addEventListener("keydown", onUserGesture, { passive: true });
    };

    const detachInteractionRetry = () => {
      if (!retryInteractionAttached) return;
      retryInteractionAttached = false;
      window.removeEventListener("pointerdown", onUserGesture);
      window.removeEventListener("touchstart", onUserGesture);
      window.removeEventListener("click", onUserGesture);
      window.removeEventListener("keydown", onUserGesture);
    };

    const handlePlaying = () => {
      if (!unmounted) {
        setVideoReady(true);
        detachInteractionRetry();
      }
    };

    const handlePause = () => {
      if (!shouldPlayNow()) return;
      window.requestAnimationFrame(() => {
        if (shouldPlayNow()) {
          void tryPlay();
        }
      });
    };

    const handleStalledOrWaiting = () => {
      if (!shouldPlayNow()) return;
      if (video.paused) {
        void tryPlay();
      }
      if (stallTimer !== null) window.clearTimeout(stallTimer);
      stallTimer = window.setTimeout(() => {
        if (shouldPlayNow() && video.paused) {
          void tryPlay();
        }
      }, 280);
    };

    const handleEnded = () => {
      if (!shouldPlayNow()) return;
      video.currentTime = 0;
      void tryPlay();
    };

    const handleVisibilityOrFocus = () => {
      if (document.hidden || !isInViewRef.current) {
        if (!video.paused) video.pause();
        return;
      }
      void tryPlay();
    };

    // Pause video decoder automatically when hero scrolls completely off-screen
    // so WebGL (#craft-cup) & GSAP (#journey) get 100% of GPU/decoder budget.
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(entry?.isIntersecting);
        isInViewRef.current = visible;
        if (visible) {
          void tryPlay();
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    // Always arm interaction retry in case iOS Low Power Mode rejects autoplay silently
    attachInteractionRetry();
    void tryPlay();

    video.addEventListener("playing", handlePlaying);
    video.addEventListener("canplay", handleVisibilityOrFocus);
    video.addEventListener("loadeddata", handleVisibilityOrFocus);
    video.addEventListener("pause", handlePause);
    video.addEventListener("stalled", handleStalledOrWaiting);
    video.addEventListener("waiting", handleStalledOrWaiting);
    video.addEventListener("ended", handleEnded);

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);
    window.addEventListener("pageshow", handleVisibilityOrFocus);

    const watchdog = window.setInterval(() => {
      if (shouldPlayNow() && video.paused) {
        void tryPlay();
      }
    }, 3000);

    return () => {
      unmounted = true;
      io.disconnect();
      if (stallTimer !== null) window.clearTimeout(stallTimer);
      window.clearInterval(watchdog);
      detachInteractionRetry();
      video.removeEventListener("playing", handlePlaying);
      video.removeEventListener("canplay", handleVisibilityOrFocus);
      video.removeEventListener("loadeddata", handleVisibilityOrFocus);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("stalled", handleStalledOrWaiting);
      video.removeEventListener("waiting", handleStalledOrWaiting);
      video.removeEventListener("ended", handleEnded);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      window.removeEventListener("pageshow", handleVisibilityOrFocus);
    };
  }, [disableVideo, activeSrc]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Always-present crisp poster fallback for instant LCP paint, Low Power Mode, & prefers-reduced-motion */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt="LD Coffee Works roasting and espresso extraction showcase"
        width={1280}
        height={720}
        fetchPriority="high"
        decoding="async"
        className={`h-full w-full object-cover object-center ${
          !reducedMotion && (!videoReady || disableVideo)
            ? "animate-hero-poster-drift"
            : ""
        }`}
      />

      {!disableVideo && activeSrc && (
        <video
          ref={videoRef}
          src={activeSrc}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          controls={false}
          aria-hidden="true"
          tabIndex={-1}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
