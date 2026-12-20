"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.12,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.15,
      anchors: { offset: -12 },
      autoToggle: true,
      prevent: (node) => Boolean(node.closest('[role="dialog"]')),
    });

    const onScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", onScroll);
    // Keep ScrollTrigger in sync on mobile touch scrolling where native momentum runs
    window.addEventListener("scroll", onScroll, { passive: true });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);

    let idleHandle: number | null = null;
    let refreshTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
    const win = window as Window;
    if (typeof win.requestIdleCallback === "function") {
      idleHandle = win.requestIdleCallback(
        () => ScrollTrigger.refresh(),
        { timeout: 800 }
      );
    } else {
      refreshTimer = globalThis.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 450);
    }

    const onMotionChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        lenis.destroy();
      }
    };
    mq.addEventListener("change", onMotionChange);

    return () => {
      if (
        idleHandle !== null &&
        typeof win.cancelIdleCallback === "function"
      ) {
        win.cancelIdleCallback(idleHandle);
      }
      if (refreshTimer !== null) {
        globalThis.clearTimeout(refreshTimer);
      }
      mq.removeEventListener("change", onMotionChange);
      window.removeEventListener("scroll", onScroll);
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
