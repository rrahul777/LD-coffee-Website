"use client";

import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import type { SiteSettingsDTO } from "@/types/coffee";
import { buildGmailComposeLink, buildWhatsAppLink } from "@/lib/support";
import {
  FacebookLogo,
  GmailLogo,
  InstagramLogo,
  WhatsAppLogo,
} from "@/components/SocialIcons";

export function Footer({ settings }: { settings: SiteSettingsDTO }) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-[var(--theme-border)] bg-[#462D20] text-[var(--theme-ink-secondary)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(122,75,46,0.08),transparent_58%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div
          data-reveal="up"
          className="mb-8 overflow-hidden border-b border-[var(--theme-border-strong)] pb-7"
        >
          <p className="text-xs font-bold tracking-[0.26em] text-[var(--theme-ink-accent)] uppercase">
            {settings.companyName}
          </p>
          <p className="font-editorial mt-2 text-4xl leading-[0.94] font-bold tracking-tight text-[var(--theme-ink)] sm:text-6xl lg:text-7xl">
            {settings.brandName}
          </p>
        </div>

        <div
          data-reveal="up"
          style={{ "--reveal-delay": "100ms" } as CSSProperties}
          className="rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-bg-canvas)] p-6 shadow-lg sm:p-9"
        >
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            {/* Brand Column */}
            <div className="md:col-span-5">
              <div className="inline-flex items-center">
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
                  loading="lazy"
                  decoding="async"
                  className="h-11 w-auto object-contain"
                />
              </div>
              <p className="mt-4 text-sm font-bold tracking-wider text-[var(--theme-ink)] uppercase">
                {settings.companyName}
              </p>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-[var(--theme-ink-secondary)]">
                {settings.tagline}. Dedicated commercial &amp; retail coffee
                beans, capsules, and industrial coffee machine supplier in Nepal.
              </p>
            </div>

            {/* Navigation (Zero Admin Control Desk exposure) */}
            <div className="md:col-span-3">
              <p className="text-xs font-bold tracking-[0.2em] text-[var(--theme-ink-accent)] uppercase">
                Catalog &amp; Craft
              </p>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a
                    href="#journey"
                    className="delta-link-hover text-[var(--theme-ink)] hover:text-[var(--theme-ink-accent)]"
                  >
                    <span>Origin &amp; Craft</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-70" />
                  </a>
                </li>
                <li>
                  <a
                    href="#beans"
                    className="delta-link-hover text-[var(--theme-ink)] hover:text-[var(--theme-ink-accent)]"
                  >
                    <span>Coffee Beans &amp; Capsules</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-70" />
                  </a>
                </li>
                <li>
                  <a
                    href="#machines"
                    className="delta-link-hover text-[var(--theme-ink)] hover:text-[var(--theme-ink-accent)]"
                  >
                    <span>Commercial Machines</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-70" />
                  </a>
                </li>
                <li>
                  <a
                    href="#support"
                    className="delta-link-hover text-[var(--theme-ink)] hover:text-[var(--theme-ink-accent)]"
                  >
                    <span>Contact</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-70" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Direct Channels */}
            <div className="md:col-span-4">
              <p className="text-xs font-bold tracking-[0.2em] text-[var(--theme-ink-accent)] uppercase">
                Connect With Us
              </p>
              <p className="mt-3 break-words text-sm font-semibold text-[var(--theme-ink)]">
                {settings.whatsappDisplay} &bull; {settings.supportEmail}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href={buildWhatsAppLink(
                    settings.whatsappNumber,
                    `Hello ${settings.brandName}, reaching out from your website footer.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title={settings.whatsappDisplay}
                  className="delta-cta-btn flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-bg-card)] hover:scale-110 hover:border-[var(--theme-accent)] active:scale-95"
                >
                  <WhatsAppLogo className="h-7 w-7" />
                </a>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Facebook"
                  className="delta-cta-btn flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-bg-card)] hover:scale-110 hover:border-[var(--theme-accent)] active:scale-95"
                >
                  <FacebookLogo className="h-7 w-7" />
                </a>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  className="delta-cta-btn flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-bg-card)] hover:scale-110 hover:border-[var(--theme-accent)] active:scale-95"
                >
                  <InstagramLogo className="h-7 w-7" />
                </a>
                <a
                  href={buildGmailComposeLink(
                    settings.supportEmail,
                    `[${settings.brandName}] Inquiry`,
                    ""
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Gmail"
                  title={settings.supportEmail}
                  className="delta-cta-btn flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-bg-card)] hover:scale-110 hover:border-[var(--theme-accent)] active:scale-95"
                >
                  <GmailLogo className="h-7 w-7" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[var(--theme-border)] pt-5 text-xs text-[var(--theme-ink-secondary)] sm:flex-row">
            <p>
              &copy; {year} {settings.companyName} ({settings.brandName}). All
              rights reserved.
            </p>
            <p>{settings.address}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
