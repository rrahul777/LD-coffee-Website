"use client";

import { useCallback, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export default function StorefrontError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const autoRetriedRef = useRef(false);

  const handleRetry = useCallback(() => {
    startTransition(() => {
      // Server component errors require router.refresh() before reset() to re-fetch from backend
      router.refresh();
      reset();
    });
  }, [router, reset]);

  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 24;

    const probeAndRecover = async () => {
      if (cancelled || autoRetriedRef.current || attempts >= maxAttempts) {
        return;
      }
      attempts += 1;
      try {
        const res = await fetch("/api/health", { cache: "no-store" });
        if (!cancelled && res.ok && !autoRetriedRef.current) {
          autoRetriedRef.current = true;
          handleRetry();
          return;
        }
      } catch {
        // Backend still starting; wait for next poll
      }
      if (!cancelled && attempts < maxAttempts) {
        timer = setTimeout(() => {
          void probeAndRecover();
        }, 2500);
      }
    };

    let timer = setTimeout(() => {
      void probeAndRecover();
    }, 2000);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [handleRetry]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--theme-bg-canvas)] px-4 text-center text-[var(--theme-ink)]">
      <div className="w-full max-w-md rounded-3xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] p-8 text-[var(--theme-card-ink)] shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/logo-transparent-ui.webp"
          alt="LD Coffee Works"
          width={140}
          height={54}
          className="mx-auto h-11 w-auto object-contain"
        />
        <p className="mt-4 text-[11px] font-bold tracking-[0.2em] text-[var(--theme-card-ink-accent)] uppercase">
          Connecting to Storefront
        </p>
        <h1 className="font-editorial mt-1.5 text-3xl font-bold">
          Waking Up Coffee Catalog
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--theme-card-ink-secondary)]">
          Our backend service is currently starting up or temporarily unreachable.
          Please retry in a moment.
        </p>
        <button
          type="button"
          onClick={handleRetry}
          disabled={isPending}
          className="delta-cta-btn mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--theme-btn-surface)] px-6 text-xs font-extrabold tracking-wider text-[var(--theme-ink-on-btn-surface)] uppercase shadow-md hover:bg-[var(--theme-btn-surface-hover)] disabled:opacity-70"
        >
          <RefreshCw className={`h-4 w-4 ${isPending ? "animate-spin" : ""}`} />
          {isPending ? "Reconnecting..." : "Retry Connection"}
        </button>
      </div>
    </main>
  );
}
