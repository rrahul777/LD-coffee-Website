"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Globe, ShieldCheck, Headphones } from "lucide-react";
import type { SiteSettingsDTO, SupportedCurrency } from "@/types/coffee";

interface NavbarProps {
  settings: SiteSettingsDTO;
  currency: SupportedCurrency;
  onCurrencyChange: (next: SupportedCurrency) => void;
  onOpenSupport: () => void;
}

const CURRENCIES: { code: SupportedCurrency; label: string }[] = [
  { code: "NPR", label: "NPR" },
  { code: "USD", label: "USD" },
  { code: "EUR", label: "EUR" },
  { code: "INR", label: "INR" },
];

const NAV_LINKS = [
  { id: "journey", href: "#journey", label: "Origin & Craft" },
  { id: "beans", href: "#beans", label: "Coffee Beans" },
  { id: "machines", href: "#machines", label: "Machines" },
  { id: "support", href: "#support", label: "Contact" },
];

export function Navbar({
  settings,
  currency,
  onCurrencyChange,
  onOpenSupport,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<string>("journey");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const sections = ["support", "machines", "beans", "journey"];
      for (const sec of sections) {
        const el = document.getElementById(sec);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 220) {
            setActiveNav(sec);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed top-0 right-0 left-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5">
        {/* Left: Frosted Translucent Glass Brand Logo Medallion */}
        <Link
          href="#top"
          className={`pointer-events-auto group flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 backdrop-blur-2xl transition-all duration-300 ${
            scrolled
              ? "border-[#EDD1BD]/28 bg-[#2B1B14]/75 shadow-[0_12px_34px_rgba(20,10,6,0.36)]"
              : "border-[#EDD1BD]/22 bg-[#2B1B14]/42 shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
          }`}
          aria-label={settings.brandName}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.logoLightUrl || "/media/logo-light.png"}
            alt={`${settings.brandName} — ${settings.companyName}`}
            className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:h-9"
          />
          <span className="hidden whitespace-nowrap border-l border-[#EDD1BD]/20 pl-2.5 text-[10px] font-bold tracking-[0.14em] text-[#EDD1BD] uppercase xl:inline">
            {settings.companyName}
          </span>
        </Link>

        {/* Center: Delta-Inspired Floating Frosted Blur Navigation Pill */}
        <nav
          aria-label="Primary Navigation"
          className={`pointer-events-auto hidden items-center gap-1 rounded-full border px-2 py-1.5 backdrop-blur-2xl transition-all duration-300 lg:flex ${
            scrolled
              ? "border-[#EDD1BD]/28 bg-[#2B1B14]/75 shadow-[0_14px_38px_rgba(20,10,6,0.38)]"
              : "border-[#EDD1BD]/22 bg-[#2B1B14]/42 shadow-[0_8px_28px_rgba(0,0,0,0.2)]"
          }`}
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setActiveNav(item.id)}
                className="relative whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold tracking-wider uppercase transition-colors"
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill-active"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#EDD1BD]/20 ring-1 ring-[#EDD1BD]/40"
                  />
                )}
                <span
                  className={`relative z-10 ${
                    isActive ? "text-[#FAF4EC]" : "text-[#EDD1BD]/85 hover:text-white"
                  }`}
                >
                  {item.label}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Right: Frosted Glass Utility Pill (Currency + Support + Admin) */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1.5 backdrop-blur-2xl transition-all sm:flex ${
              scrolled
                ? "border-[#EDD1BD]/25 bg-[#2B1B14]/80 text-[#EDD1BD]"
                : "border-[#EDD1BD]/20 bg-[#2B1B14]/55 text-[#EDD1BD]"
            }`}
          >
            <Globe className="h-3.5 w-3.5 text-[#E3C1AD]" />
            <label htmlFor="desktop-currency" className="sr-only">
              Currency
            </label>
            <select
              id="desktop-currency"
              value={currency}
              onChange={(e) =>
                onCurrencyChange(e.target.value as SupportedCurrency)
              }
              className="cursor-pointer bg-transparent text-xs font-bold text-[#FAF4EC] focus:outline-none [&>option]:bg-[#2B1B14] [&>option]:text-[#FAF4EC]"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenSupport}
            className="hidden min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full border border-[#EDD1BD]/35 bg-[#EDD1BD]/92 px-4 text-xs font-extrabold tracking-wider text-[#2B1B14] uppercase shadow-lg backdrop-blur-xl transition-all hover:scale-[1.03] hover:bg-white sm:inline-flex"
          >
            <Headphones className="h-3.5 w-3.5" />
            Contact Support
          </button>

          <Link
            href="/admin"
            prefetch={false}
            title="Admin Dashboard"
            aria-label="Admin Dashboard"
            className="hidden h-[42px] w-[42px] items-center justify-center rounded-full border border-[#EDD1BD]/25 bg-[#2B1B14]/65 text-[#EDD1BD] backdrop-blur-2xl transition hover:border-[#EDD1BD]/60 hover:text-white md:inline-flex"
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>

          {/* Mobile Hamburger Pill */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#EDD1BD]/30 bg-[#2B1B14]/75 text-[#EDD1BD] shadow-lg backdrop-blur-2xl lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Frosted Blur Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="pointer-events-auto mx-auto mt-2.5 max-w-7xl overflow-hidden rounded-3xl border border-[#EDD1BD]/25 bg-[#2B1B14]/90 p-4 text-[#FAF4EC] shadow-2xl backdrop-blur-2xl lg:hidden"
          >
            <div className="flex flex-col divide-y divide-[#EDD1BD]/10">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => {
                    setActiveNav(item.id);
                    setMobileOpen(false);
                  }}
                  className="flex min-h-[46px] items-center justify-between py-2 text-sm font-bold tracking-wider text-[#EDD1BD] uppercase"
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-[#C89B54]">→</span>
                </a>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EDD1BD]/15 bg-[#1F130D]/70 p-3">
              <span className="flex items-center gap-1.5 text-xs font-bold text-[#EDD1BD]">
                <Globe className="h-4 w-4 text-[#C89B54]" />
                Currency
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => onCurrencyChange(c.code)}
                    className={`min-h-[36px] rounded-full px-3 text-xs font-bold transition ${
                      currency === c.code
                        ? "bg-[#EDD1BD] text-[#2B1B14]"
                        : "bg-white/10 text-[#EDD1BD]"
                    }`}
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSupport();
                }}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#EDD1BD] px-3 text-xs font-extrabold text-[#2B1B14] uppercase"
              >
                <Headphones className="h-4 w-4" />
                Support
              </button>
              <Link
                href="/admin"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#EDD1BD]/25 bg-white/5 px-3 text-xs font-bold text-[#EDD1BD] uppercase"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
