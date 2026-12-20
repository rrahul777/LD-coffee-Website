"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface BrandIntroOverlayProps {
  logoUrl?: string;
  brandName: string;
}

export function BrandIntroOverlay({
  logoUrl = "/media/logo-transparent.png",
  brandName,
}: BrandIntroOverlayProps) {
  const displayLogoUrl =
    !logoUrl || logoUrl === "/media/logo-transparent.png"
      ? "/media/logo-light-ui.webp"
      : logoUrl;
  const [phase, setPhase] = useState<"idle" | "show" | "fly" | "done">("idle");
  const [flyTarget, setFlyTarget] = useState({ x: 0, y: 0, scale: 0.56 });
  const logoRef = useRef<HTMLImageElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const shouldPlay = document.documentElement.dataset.ldIntro === "1";

    if (!shouldPlay) {
      delete document.documentElement.dataset.ldIntro;
      setPhase("done");
      return;
    }

    setPhase("show");
  }, []);

  useEffect(() => {
    if (phase !== "show") return;

    if (prefersReducedMotion) {
      const doneTimer = window.setTimeout(() => {
        delete document.documentElement.dataset.ldIntro;
        setPhase("done");
      }, 500);
      return () => window.clearTimeout(doneTimer);
    }

    const flyTimer = window.setTimeout(() => {
      window.requestAnimationFrame(() => {
        const navLogo = document.querySelector<HTMLElement>(
          '[data-navbar-logo="true"]'
        );
        const centerLogo = logoRef.current;

        if (navLogo && centerLogo) {
          const navRect = navLogo.getBoundingClientRect();
          const centerRect = centerLogo.getBoundingClientRect();
          if (centerRect.height > 0 && navRect.height > 0) {
            const dx =
              navRect.left +
              navRect.width / 2 -
              (centerRect.left + centerRect.width / 2);
            const dy =
              navRect.top +
              navRect.height / 2 -
              (centerRect.top + centerRect.height / 2);
            const scale = Math.max(
              0.35,
              Math.min(1, navRect.height / centerRect.height)
            );
            setFlyTarget({ x: dx, y: dy, scale });
          }
        }

        delete document.documentElement.dataset.ldIntro;
        setPhase("fly");
      });
    }, 950);

    return () => window.clearTimeout(flyTimer);
  }, [phase, prefersReducedMotion]);

  useEffect(() => {
    if (phase !== "fly") return;
    const finishTimer = window.setTimeout(() => {
      delete document.documentElement.dataset.ldIntro;
      setPhase("done");
    }, 700);
    return () => window.clearTimeout(finishTimer);
  }, [phase]);

  if (phase === "done") return null;

  const isFlying = phase === "fly";

  return (
    <motion.div
      aria-hidden={isFlying}
      onClick={() => {
        if (phase === "show" || phase === "idle") {
          delete document.documentElement.dataset.ldIntro;
          setPhase("fly");
        }
      }}
      initial={false}
      animate={{ opacity: isFlying ? 0 : 1 }}
      transition={{
        duration: isFlying ? 0.62 : 0.2,
        delay: isFlying ? 0.22 : 0,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`${
        phase === "idle" ? "ld-intro-curtain" : "flex"
      } fixed inset-0 z-[60] flex-col items-center justify-center overflow-hidden bg-[var(--theme-bg-canvas)] px-4 select-none ${
        isFlying ? "pointer-events-none" : "cursor-pointer"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(122,75,46,0.10),transparent_56%)]"
      />

      <div className="relative flex max-w-full items-center justify-center gap-2.5 sm:gap-5">
        <motion.span
          initial={false}
          animate={{
            opacity: isFlying ? 0 : 1,
            x: isFlying ? -16 : 0,
          }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial whitespace-nowrap text-lg tracking-wide text-[var(--theme-ink)] sm:text-3xl md:text-4xl"
        >
          The house
        </motion.span>

        <motion.div
          initial={false}
          animate={
            isFlying
              ? {
                  opacity: 0.98,
                  x: flyTarget.x,
                  y: flyTarget.y,
                  scale: flyTarget.scale,
                }
              : { opacity: 1, x: 0, y: 0, scale: 1 }
          }
          transition={{
            duration: 0.78,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative flex shrink-0 items-center justify-center will-change-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={logoRef}
            src={displayLogoUrl}
            alt={brandName}
            width={166}
            height={64}
            decoding="async"
            className="h-9 w-auto object-contain sm:h-14 md:h-16"
          />
        </motion.div>

        <motion.span
          initial={false}
          animate={{
            opacity: isFlying ? 0 : 1,
            x: isFlying ? 16 : 0,
          }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial whitespace-nowrap text-lg tracking-wide text-[var(--theme-ink)] sm:text-3xl md:text-4xl"
        >
          of coffee
        </motion.span>
      </div>

      <motion.p
        initial={false}
        animate={{ opacity: isFlying ? 0 : 0.95, y: isFlying ? -4 : 0 }}
        transition={{ duration: 0.35 }}
        className="mt-5 text-center text-[10px] font-bold tracking-[0.26em] text-[var(--theme-ink-accent)] uppercase sm:text-[11px]"
      >
        LD International Pvt. Ltd. &bull; Nepal
      </motion.p>
    </motion.div>
  );
}
