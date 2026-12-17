"use client";

import Link from "next/link";
import type { SiteSettingsDTO } from "@/types/coffee";
import { buildGmailComposeLink, buildWhatsAppLink } from "@/lib/support";
import {
  FacebookLogo,
  GmailLogo,
  InstagramLogo,
  MessengerLogo,
  WhatsAppLogo,
} from "@/components/SocialIcons";

export function Footer({ settings }: { settings: SiteSettingsDTO }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#EDD1BD]/20 bg-[#2B1B14] text-[#E3C1AD]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="inline-flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.logoLightUrl || "/media/logo-light.png"}
                alt={settings.brandName}
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="mt-4 text-sm font-bold tracking-wider text-[#FAF4EC] uppercase">
              {settings.companyName}
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#E3C1AD]/80">
              {settings.tagline}. Dedicated commercial &amp; retail coffee beans
              and industrial coffee machine supplier in Nepal.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <p className="text-xs font-bold tracking-[0.2em] text-[#EDD1BD] uppercase">
              Catalog &amp; Craft
            </p>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a href="#journey" className="transition hover:text-white">
                  Origin &amp; Craft
                </a>
              </li>
              <li>
                <a href="#beans" className="transition hover:text-white">
                  Coffee Bean Packets
                </a>
              </li>
              <li>
                <a href="#machines" className="transition hover:text-white">
                  Commercial Machines
                </a>
              </li>
              <li>
                <Link href="/admin" prefetch={false} className="transition hover:text-white">
                  Admin Control Desk
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Support (Icon Logos Only for Socials) */}
          <div className="md:col-span-4">
            <p className="text-xs font-bold tracking-[0.2em] text-[#EDD1BD] uppercase">
              Contact Support
            </p>
            <p className="mt-3 text-sm font-semibold text-[#FAF4EC]">
              {settings.whatsappDisplay} &bull; {settings.supportEmail}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber,
                  `Hello ${settings.brandName}, contacting support from website footer.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title={settings.whatsappDisplay}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 transition hover:scale-110 hover:bg-white/15"
              >
                <WhatsAppLogo className="h-7 w-7" />
              </a>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 transition hover:scale-110 hover:bg-white/15"
              >
                <FacebookLogo className="h-7 w-7" />
              </a>
              <a
                href={settings.messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Messenger"
                title="Messenger"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 transition hover:scale-110 hover:bg-white/15"
              >
                <MessengerLogo className="h-7 w-7" />
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 transition hover:scale-110 hover:bg-white/15"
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
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 transition hover:scale-110 hover:bg-white/15"
              >
                <GmailLogo className="h-7 w-7" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#EDD1BD]/15 pt-6 text-xs text-[#E3C1AD]/70 sm:flex-row">
          <p>
            &copy; {year} {settings.companyName} ({settings.brandName}). All
            rights reserved.
          </p>
          <p>{settings.address}</p>
        </div>
      </div>
    </footer>
  );
}
