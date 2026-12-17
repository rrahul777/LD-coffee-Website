"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, X, Headphones } from "lucide-react";
import type { SiteSettingsDTO } from "@/types/coffee";
import { buildGmailComposeLink, buildWhatsAppLink } from "@/lib/support";
import {
  FacebookLogo,
  GmailLogo,
  InstagramLogo,
  MessengerLogo,
  WhatsAppLogo,
} from "@/components/SocialIcons";

interface FloatingSupportWidgetProps {
  settings: SiteSettingsDTO;
  onOpenSupportModal: () => void;
}

export function FloatingSupportWidget({
  settings,
  onOpenSupportModal,
}: FloatingSupportWidgetProps) {
  const [expanded, setExpanded] = useState(false);

  const waHref = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.brandName} (${settings.companyName}), I would like information about your coffee bean packets / commercial coffee machines.`
  );
  const gmailHref = buildGmailComposeLink(
    settings.supportEmail,
    `[${settings.brandName}] Inquiry`,
    ""
  );

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.94 }}
            transition={{ duration: 0.22 }}
            className="w-[276px] rounded-3xl border border-[#EDD1BD]/30 bg-[#2B1B14]/92 p-4 text-[#FAF4EC] shadow-2xl backdrop-blur-2xl"
          >
            <div className="mb-3 flex items-center justify-between border-b border-[#EDD1BD]/15 pb-2">
              <div>
                <p className="text-xs font-bold tracking-widest text-[#EDD1BD] uppercase">
                  Contact Support
                </p>
                <p className="text-[11px] text-[#E3C1AD]">
                  {settings.whatsappDisplay}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#E3C1AD] hover:bg-white/10 hover:text-white"
                aria-label="Close support menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Icon-Only Official Brand Logos */}
            <div className="grid grid-cols-5 gap-2 py-1">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title={settings.whatsappDisplay}
                className="flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition hover:scale-105 hover:bg-white/15"
              >
                <WhatsAppLogo className="h-7 w-7" />
              </a>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition hover:scale-105 hover:bg-white/15"
              >
                <FacebookLogo className="h-7 w-7" />
              </a>
              <a
                href={settings.messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Messenger"
                title="Messenger"
                className="flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition hover:scale-105 hover:bg-white/15"
              >
                <MessengerLogo className="h-7 w-7" />
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition hover:scale-105 hover:bg-white/15"
              >
                <InstagramLogo className="h-7 w-7" />
              </a>
              <a
                href={gmailHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Gmail"
                title={settings.supportEmail}
                className="flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition hover:scale-105 hover:bg-white/15"
              >
                <GmailLogo className="h-7 w-7" />
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                onOpenSupportModal();
              }}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#EDD1BD] px-3.5 text-xs font-extrabold text-[#2B1B14] transition hover:bg-white"
            >
              <Mail className="h-4 w-4" />
              Send Email / Inquiry
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="group flex min-h-[48px] items-center gap-2 rounded-full border border-[#EDD1BD]/45 bg-[#2B1B14]/88 px-3.5 py-2 text-xs font-bold text-[#FAF4EC] shadow-[0_12px_34px_rgba(0,0,0,0.4)] backdrop-blur-xl transition-all hover:scale-[1.03] hover:bg-[#3A241A] sm:px-4"
        aria-label="Contact Support"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EDD1BD] text-[#2B1B14]">
          {expanded ? (
            <X className="h-4 w-4" />
          ) : (
            <Headphones className="h-4 w-4" />
          )}
        </span>
        <span className="hidden pr-0.5 sm:inline">Contact Support</span>
      </button>
    </div>
  );
}
