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
  Eye,
  EyeOff,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#4B2E1E] via-[#3A2216] to-[#2B1910] px-4 py-10 text-[#FAF7F2]">
      <div className="w-full max-w-md rounded-3xl border border-[#EAC18E]/30 bg-[#26160E]/95 p-6 shadow-[0_24px_70px_rgba(15,8,4,0.55)] backdrop-blur-md sm:p-8">
        {/* Transparent Brand Logo on Warm Coffee Canvas */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="relative flex items-center justify-center py-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-20 w-44 rounded-full bg-[radial-gradient(circle,rgba(234,193,142,0.18),transparent_70%)]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/logo-light-ui.webp"
              alt="LD Coffee Works"
              width={180}
              height={70}
              className="relative h-14 w-auto object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
            />
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs font-bold tracking-[0.2em] text-[#EAC18E] uppercase">
            <ShieldCheck className="h-4 w-4" />
            Protected Admin Portal
          </div>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#FFF7EE]">
            LD International Control Desk
          </h1>
          <p className="mt-1 text-xs text-[#DFCBBB]">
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
                placeholder="Enter admin email"
                className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#180E08] pr-3.5 pl-10 text-sm text-[#FAF7F2] focus:border-[#EAC18E] focus:outline-none"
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
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#180E08] pr-12 pl-10 text-sm text-[#FAF7F2] focus:border-[#EAC18E] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#DFCBBB] transition hover:bg-white/10 hover:text-[#FFF7EE]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Cryptographic SVG CAPTCHA */}
          <div className="rounded-2xl border border-[#EAC18E]/25 bg-[#1D110A] p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-[#EAC18E] uppercase">
                Security Verification (Case-Sensitive)
              </span>
              <button
                type="button"
                onClick={loadCaptcha}
                disabled={loadingCaptcha}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 text-[11px] font-semibold text-[#F3E0CE] hover:border-[#EAC18E]"
              >
                <RefreshCw
                  className={`h-3 w-3 ${loadingCaptcha ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>

            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <div className="flex h-[64px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#22140D]">
                {captchaSvg ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={captchaSvg}
                    alt="Security CAPTCHA challenge"
                    className="h-[64px] w-[220px] object-contain"
                  />
                ) : (
                  <span className="px-6 text-xs text-[#DFCBBB]">
                    Loading CAPTCHA...
                  </span>
                )}
              </div>

              <div className="flex-1">
                <label htmlFor="captcha-answer" className="sr-only">
                  Enter CAPTCHA code (letters and numbers, case-sensitive)
                </label>
                <input
                  id="captcha-answer"
                  type="text"
                  autoCapitalize="off"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  required
                  value={captchaAnswer}
                  onChange={(e) => setCaptchaAnswer(e.target.value)}
                  placeholder="Enter code"
                  className="font-tabular min-h-[48px] w-full rounded-xl border border-white/15 bg-[#180E08] px-3.5 text-center text-base font-bold tracking-[0.14em] text-[#FFF7EE] placeholder:tracking-normal placeholder:font-medium focus:border-[#EAC18E] focus:outline-none"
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
    </main>
  );
}
