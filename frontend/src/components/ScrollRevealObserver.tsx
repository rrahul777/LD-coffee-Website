"use client";

import { useEffect } from "react";

export function ScrollRevealObserver() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const revealImmediately = (el: HTMLElement) => {
      if (el.dataset.revealed === "true") return;
      el.dataset.revealed = "true";
      el.classList.add("is-visible");
    };

    if (mq.matches) {
      document
        .querySelectorAll<HTMLElement>("[data-reveal]")
        .forEach(revealImmediately);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            revealImmediately(target);
            observer.unobserve(target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    const registerElement = (el: HTMLElement) => {
      if (el.dataset.revealed === "true") return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        revealImmediately(el);
        return;
      }
      observer.observe(el);
    };

    document
      .querySelectorAll<HTMLElement>("[data-reveal]")
      .forEach(registerElement);

    let rafId = 0;
    const sweepPassedElements = () => {
      rafId = 0;
      const thresholdY = window.innerHeight * 0.94;
      document
        .querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed='true'])")
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < thresholdY) {
            revealImmediately(el);
            observer.unobserve(el);
          }
        });
    };

    const onScrollOrJump = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(sweepPassedElements);
      }
    };

    window.addEventListener("scroll", onScrollOrJump, { passive: true });
    window.addEventListener("hashchange", onScrollOrJump, { passive: true });

    // Watch DOM mutations (e.g. pagination page changes) so newly mounted [data-reveal] nodes always reveal
    const mutationObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.hasAttribute("data-reveal")) {
            registerElement(node);
          }
          node
            .querySelectorAll<HTMLElement>("[data-reveal]")
            .forEach(registerElement);
        }
      }
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrJump);
      window.removeEventListener("hashchange", onScrollOrJump);
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  return null;
}
