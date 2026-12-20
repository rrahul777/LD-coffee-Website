"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X, ArrowRight } from "lucide-react";
import type { SiteSettingsDTO, SupportedCurrency } from "@/types/coffee";

interface NavbarProps {
  settings: SiteSettingsDTO;
  currency: SupportedCurrency;
  onCurrencyChange: (next: SupportedCurrency) => void;
}

const CURRENCIES: SupportedCurrency[] = ["NPR", "USD", "EUR", "INR"];

const NAV_LINKS = [
  { id: "beans", href: "#beans", label: "Coffee Beans", num: "01" },
  { id: "machines", href: "#machines", label: "Machines", num: "02" },
  { id: "support", href: "#support", label: "Contact", num: "03" },
];

export function Navbar({ settings, currency, onCurrencyChange }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeNav, setActiveNav] = useState<string>("beans");
  const prefersReducedMotion = useReducedMotion();

  const lastScrollYRef = useRef(0);
  const hiddenRef = useRef(false);
  const scrolledRef = useRef(false);

  // Hide navbar on scroll down and stay hidden on scroll up until back on Page 1 (video hero)
  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const y = window.scrollY;
      const isScrolled = y > 40;
      if (isScrolled !== scrolledRef.current) {
        scrolledRef.current = isScrolled;
        setScrolled(isScrolled);
      }

      const heroEl = document.querySelector<HTMLElement>(".delta-hero-section");
      const heroRect = heroEl?.getBoundingClientRect();
      const backInVideoHero = heroRect
        ? heroRect.bottom >= window.innerHeight * 0.55
        : y <= 80;

      const delta = y - lastScrollYRef.current;
      let nextHidden = hiddenRef.current;

      if (menuOpen || y <= 80) {
        nextHidden = false;
      } else if (delta > 6) {
        nextHidden = true;
      } else if (!backInVideoHero) {
        nextHidden = true;
      } else if (backInVideoHero && delta < -4) {
        nextHidden = false;
      }

      if (nextHidden !== hiddenRef.current) {
        hiddenRef.current = nextHidden;
        setHidden(nextHidden);
      }
      lastScrollYRef.current = y;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    lastScrollYRef.current = window.scrollY;
    updateScrollState();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [menuOpen]);

  // Lightweight IntersectionObserver for active link indicator (zero layout thrashing)
  useEffect(() => {
    const ids = ["beans", "machines", "support"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`pointer-events-none fixed top-0 right-0 left-0 z-50 px-3 pt-3 transition-all duration-300 ease-out sm:px-6 sm:pt-4 ${
          hidden && !menuOpen
            ? "-translate-y-[140%] opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        {/* Single Clean Frosted Navbar Strip: Logo + Coffee Beans + Machines + Contact */}
        <div
          className={`pointer-events-auto mx-auto flex max-w-4xl items-center justify-between gap-4 rounded-full border px-4 py-1.5 backdrop-blur-md transition-colors duration-300 ${
            scrolled
              ? "border-[var(--theme-border-strong)] bg-[var(--theme-bg-nav-scrolled)] shadow-[0_12px_32px_rgba(56,35,23,0.14)]"
              : "border-[var(--theme-border)] bg-[var(--theme-bg-nav)] shadow-[0_8px_24px_rgba(56,35,23,0.10)]"
          }`}
        >
          <Link
            href="#top"
            className="group flex shrink-0 items-center py-0.5"
            aria-label={settings.brandName}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              data-navbar-logo="true"
              src={
                !settings.logoUrl ||
                settings.logoUrl === "/media/logo-transparent.png"
                  ? "/media/logo-light-ui.webp"
                  : settings.logoUrl
              }
              alt={`${settings.brandName} — ${settings.companyName}`}
              width={132}
              height={51}
              decoding="async"
              className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:h-9"
            />
          </Link>

          {/* Desktop Links: Only Coffee Beans, Machines, Contact */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 sm:flex"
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
                      className="absolute inset-0 rounded-full bg-[var(--theme-accent)] shadow-sm"
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      isActive
                        ? "text-[var(--theme-ink-on-accent)]"
                        : "text-[var(--theme-ink)] hover:text-[var(--theme-ink-accent)]"
                    }`}
                  >
                    {item.label}
                  </span>
                </a>
              );
            })}
          </nav>

          {/* Mobile Compact Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-extrabold tracking-widest uppercase transition sm:hidden ${
              menuOpen
                ? "border-[var(--theme-accent)] bg-[var(--theme-accent)] text-[var(--theme-ink-on-accent)]"
                : "border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] text-[var(--theme-card-ink)]"
            }`}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <>
                <X className="h-3.5 w-3.5" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Menu className="h-3.5 w-3.5" />
                <span>Menu</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Clean Mobile Drawer rendered outside transformed <header> so fixed inset-0 covers full viewport */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: prefersReducedMotion ? 0.14 : 0.24 }}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[var(--theme-bg-canvas)] p-5 text-[var(--theme-ink)] sm:hidden"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[var(--theme-border)] pb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    !settings.logoUrl ||
                    settings.logoUrl === "/media/logo-transparent.png"
                      ? "/media/logo-light-ui.webp"
                      : settings.logoUrl
                  }
                  alt={settings.brandName}
                  width={132}
                  height={51}
                  decoding="async"
                  className="h-9 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--theme-accent)] text-[var(--theme-ink-on-accent)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <ul className="mt-6 divide-y divide-[var(--theme-border)] border-y border-[var(--theme-border)]">
                {NAV_LINKS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={() => {
                        setActiveNav(item.id);
                        setMenuOpen(false);
                      }}
                      className="flex min-h-[68px] items-center justify-between py-3"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-tabular text-xs font-bold text-[var(--theme-ink-accent)]">
                          {item.num}
                        </span>
                        <span className="font-editorial text-3xl font-bold text-[var(--theme-ink)]">
                          {item.label}
                        </span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--theme-ink-secondary)]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 border-t border-[var(--theme-border)] pt-5">
              <p className="text-[11px] font-bold tracking-[0.2em] text-[var(--theme-ink-accent)] uppercase">
                Display Currency
              </p>
              <div className="flex items-center gap-1.5 rounded-full border border-[var(--theme-border)] bg-[var(--theme-bg-latte)] p-1">
                {CURRENCIES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onCurrencyChange(code)}
                    className={`min-h-[36px] flex-1 rounded-full text-xs font-extrabold transition ${
                      currency === code
                        ? "bg-[var(--theme-accent)] text-[var(--theme-ink-on-accent)]"
                        : "text-[var(--theme-ink)] hover:text-[var(--theme-ink-accent)]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
