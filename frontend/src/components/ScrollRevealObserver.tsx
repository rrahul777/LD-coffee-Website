"use client";

import { useEffect } from "react";

export function ScrollRevealObserver() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const revealImmediately = (el: HTMLElement) => {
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
      { threshold: 0.04, rootMargin: "0px 0px -12px 0px" }
    );

    const registerElement = (el: HTMLElement) => {
      if (el.dataset.revealed === "true") return;
      observer.observe(el);
    };

    document
      .querySelectorAll<HTMLElement>("[data-reveal]")
      .forEach(registerElement);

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
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  return null;
}
