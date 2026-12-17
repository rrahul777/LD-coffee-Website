"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  RefreshCw,
  Lock,
  Mail,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaSvg, setCaptchaSvg] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [loadingCaptcha, setLoadingCaptcha] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadCaptcha = useCallback(async () => {
    setLoadingCaptcha(true);
    try {
      const res = await fetch("/api/auth/captcha", { cache: "no-store" });
      const json = (await res.json()) as {
        token?: string;
        svgDataUrl?: string;
        error?: string;
      };
      if (json.token && json.svgDataUrl) {
        setCaptchaToken(json.token);
        setCaptchaSvg(json.svgDataUrl);
        setCaptchaAnswer("");
      } else {
        setErrorMsg(json.error || "Unable to load security CAPTCHA.");
      }
    } catch {
      setErrorMsg("Unable to connect to CAPTCHA endpoint.");
    } finally {
      setLoadingCaptcha(false);
    }
  }, []);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          captchaToken,
          captchaAnswer,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || "Login failed.");
        await loadCaptcha();
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error while logging in.");
      await loadCaptcha();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#120C08] px-4 py-10 text-[#FAF7F2]">
      <div className="w-full max-w-md rounded-3xl border border-[#C89B54]/35 bg-[#1B130E] p-6 shadow-2xl sm:p-8">
        {/* Transparent Brand Logo on Warm Ivory Seal */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="rounded-2xl bg-[#FAF7F2] px-5 py-3 shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/logo-transparent.png"
              alt="LD Coffee Works"
              className="h-11 w-auto object-contain"
            />
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs font-bold tracking-[0.2em] text-[#D4A853] uppercase">
            <ShieldCheck className="h-4 w-4" />
            Protected Admin Portal
          </div>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#FAF7F2]">
            LD International Control Desk
          </h1>
          <p className="mt-1 text-xs text-[#B6A591]">
            Zero-code dynamic management for beans, machines, pricing &amp; support.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-950/60 p-3 text-xs font-semibold text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-bold tracking-wider text-[#E0C7A5] uppercase"
            >
              Admin Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A6937D]" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ldcoffeeworks.com"
                className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#120C08] pr-3.5 pl-10 text-sm text-[#FAF7F2] focus:border-[#C89B54] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-bold tracking-wider text-[#E0C7A5] uppercase"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A6937D]" />
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#120C08] pr-3.5 pl-10 text-sm text-[#FAF7F2] focus:border-[#C89B54] focus:outline-none"
              />
            </div>
          </div>

          {/* Cryptographic SVG CAPTCHA */}
          <div className="rounded-2xl border border-[#C89B54]/25 bg-[#140D09] p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-[#D4A853] uppercase">
                Security Verification (CAPTCHA)
              </span>
              <button
                type="button"
                onClick={loadCaptcha}
                disabled={loadingCaptcha}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 text-[11px] font-semibold text-[#E0C7A5] hover:border-[#C89B54]"
              >
                <RefreshCw
                  className={`h-3 w-3 ${loadingCaptcha ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>

            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <div className="flex h-[64px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#1A110C]">
                {captchaSvg ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={captchaSvg}
                    alt="Security CAPTCHA challenge"
                    className="h-[64px] w-[220px] object-contain"
                  />
                ) : (
                  <span className="px-6 text-xs text-[#A6937D]">
                    Loading CAPTCHA...
                  </span>
                )}
              </div>

              <div className="flex-1">
                <label htmlFor="captcha-answer" className="sr-only">
                  Enter CAPTCHA numeric result
                </label>
                <input
                  id="captcha-answer"
                  type="text"
                  inputMode="numeric"
                  required
                  value={captchaAnswer}
                  onChange={(e) => setCaptchaAnswer(e.target.value)}
                  placeholder="Result"
                  className="font-tabular min-h-[48px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-center text-base font-bold text-[#FAF7F2] focus:border-[#C89B54] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !captchaToken}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#C89B54] px-6 text-sm font-extrabold tracking-wider text-[#120C08] uppercase shadow-lg transition hover:bg-[#E0B66C] disabled:opacity-60"
          >
            {submitting ? "Verifying Credentials..." : "Sign In to Admin"}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#CBBBA8] transition hover:text-[#E0B66C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
