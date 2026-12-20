"use client";

import { useState } from "react";
import {
  Mail,
  Send,
  CheckCircle2,
  MapPin,
  Clock,
  AlertCircle,
  Phone,
} from "lucide-react";
import type { SiteSettingsDTO } from "@/types/coffee";
import {
  buildGmailComposeLink,
  buildMailtoLink,
  buildWhatsAppLink,
} from "@/lib/support";
import {
  FacebookLogo,
  GmailLogo,
  InstagramLogo,
  WhatsAppLogo,
} from "@/components/SocialIcons";

export function SupportSection({ settings }: { settings: SiteSettingsDTO }) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [inquiryType, setInquiryType] = useState<
    "general" | "bulk-beans" | "machine-quote" | "support"
  >("general");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    smtpConfigured: boolean;
    emailSentToTeam: boolean;
  } | null>(null);

  const waHref = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.brandName} (${settings.companyName}), I would like to connect regarding your coffee products & machines.`
  );
  const gmailHref = buildGmailComposeLink(
    settings.supportEmail,
    `[${settings.brandName}] Product & Commercial Inquiry`,
    `Hello ${settings.companyName} team,\n\nI would like more information regarding your coffee beans, capsules, and commercial coffee machines.`
  );
  const mailtoHref = buildMailtoLink(
    settings.supportEmail,
    `[${settings.brandName}] Commercial Inquiry`,
    `Hello ${settings.companyName} team,\n\n`
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          companyName,
          inquiryType,
          message,
          website,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        smtpConfigured?: boolean;
        emailSentToTeam?: boolean;
      };
      if (!res.ok) {
        setErrorMsg(json.error || "Could not submit your inquiry.");
      } else {
        setSuccessInfo({
          smtpConfigured: Boolean(json.smtpConfigured),
          emailSentToTeam: Boolean(json.emailSentToTeam),
        });
        setCustomerName("");
        setCustomerEmail("");
        setCustomerPhone("");
        setCompanyName("");
        setMessage("");
      }
    } catch {
      setErrorMsg("Network error. Please use our direct icons or email.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="support"
      className="flex min-h-[100svh] flex-col justify-center border-t border-[var(--theme-border)] bg-[var(--theme-bg-canvas)] py-16 text-[var(--theme-ink)] sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div data-reveal="up" className="lg:col-span-5">
            <p className="text-xs font-bold tracking-[0.22em] text-[var(--theme-ink-accent)] uppercase">
              Direct Inquiries
            </p>
            <h2 className="font-editorial mt-2 text-4xl leading-[0.98] font-bold text-[var(--theme-ink)] sm:text-5xl">
              Orders, Wholesale &amp; Machine Consultation
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--theme-ink-secondary)] sm:text-base">
              Reach {settings.companyName} through any channel below or submit a
              message directly to {settings.supportEmail}.
            </p>

            {/* Pure Icon Logos Only */}
            <div
              data-reveal="up"
              style={{ "--reveal-delay": "70ms" } as React.CSSProperties}
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title={`WhatsApp: ${settings.whatsappDisplay}`}
                className="delta-cta-btn flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] shadow-sm hover:-translate-y-1 hover:border-[#25D366] hover:bg-[var(--theme-bg-card-alt)] hover:shadow-md active:scale-95"
              >
                <WhatsAppLogo className="h-8 w-8" />
              </a>

              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="delta-cta-btn flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] shadow-sm hover:-translate-y-1 hover:border-[#1877F2] hover:bg-[var(--theme-bg-card-alt)] hover:shadow-md active:scale-95"
              >
                <FacebookLogo className="h-8 w-8" />
              </a>

              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="delta-cta-btn flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] shadow-sm hover:-translate-y-1 hover:border-[#D6249F] hover:bg-[var(--theme-bg-card-alt)] hover:shadow-md active:scale-95"
              >
                <InstagramLogo className="h-8 w-8" />
              </a>

              <a
                href={gmailHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Gmail"
                title={`Gmail: ${settings.supportEmail}`}
                className="delta-cta-btn flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] shadow-sm hover:-translate-y-1 hover:border-[#EA4335] hover:bg-[var(--theme-bg-card-alt)] hover:shadow-md active:scale-95"
              >
                <GmailLogo className="h-8 w-8" />
              </a>
            </div>

            <div
              data-reveal="up"
              style={{ "--reveal-delay": "130ms" } as React.CSSProperties}
              className="mt-6 space-y-3 rounded-2xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] p-5 text-sm shadow-[0_10px_28px_rgba(25,13,7,0.18)]"
            >
              <div className="flex items-center gap-3 text-[var(--theme-card-ink)]">
                <Phone className="h-4 w-4 shrink-0 text-[var(--theme-card-ink-accent)]" />
                <span className="font-tabular font-bold">
                  {settings.whatsappDisplay}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[var(--theme-card-ink)]">
                <Mail className="h-4 w-4 shrink-0 text-[var(--theme-card-ink-accent)]" />
                <a
                  href={mailtoHref}
                  className="font-bold text-[var(--theme-card-ink)] no-underline transition-colors hover:text-[var(--theme-card-ink-accent)]"
                >
                  {settings.supportEmail}
                </a>
              </div>
              <div className="flex items-center gap-3 text-[var(--theme-card-ink-secondary)]">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--theme-card-ink-accent)]" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-3 text-[var(--theme-card-ink-secondary)]">
                <Clock className="h-4 w-4 shrink-0 text-[var(--theme-card-ink-accent)]" />
                <span>{settings.businessHours}</span>
              </div>
            </div>
          </div>

          <div data-reveal="up" style={{ "--reveal-delay": "90ms" } as React.CSSProperties} className="lg:col-span-7">
            <div className="rounded-3xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] p-6 text-[var(--theme-card-ink)] shadow-[0_14px_34px_rgba(25,13,7,0.20)] sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--theme-card-border)] pb-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.2em] text-[var(--theme-card-ink-accent)] uppercase">
                    Direct Email Dispatch
                  </p>
                  <h3 className="font-editorial mt-1 text-2xl font-bold text-[var(--theme-card-ink)]">
                    Send an Order or Commercial Inquiry
                  </h3>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    !settings.logoUrl ||
                    settings.logoUrl === "/media/logo-transparent.png"
                      ? "/media/logo-transparent-ui.webp"
                      : settings.logoUrl
                  }
                  alt={settings.brandName}
                  width={132}
                  height={51}
                  loading="lazy"
                  decoding="async"
                  className="h-9 w-auto object-contain"
                />
              </div>

              {successInfo && (
                <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#2C7A4B]/30 bg-[#EDF7F1] p-4 text-sm text-[#1A4B2E]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-bold">Inquiry Submitted &amp; Logged</p>
                    <p className="mt-0.5 text-xs">
                      {successInfo.smtpConfigured && successInfo.emailSentToTeam
                        ? `Your message has been delivered directly to ${settings.supportEmail} and a confirmation was sent to your inbox.`
                        : `Your inquiry has been saved in our order desk for ${settings.supportEmail}.`}
                    </p>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="mb-5 flex items-center gap-2 rounded-2xl border border-red-300 bg-red-50 p-3.5 text-xs font-semibold text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="hidden"
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="support-name"
                      className="mb-1 block text-xs font-bold text-[var(--theme-card-ink-secondary)]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="support-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="min-h-[44px] w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] px-3.5 text-sm text-[var(--theme-card-ink)] placeholder:text-[var(--theme-card-ink-secondary)]/70 focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="support-email"
                      className="mb-1 block text-xs font-bold text-[var(--theme-card-ink-secondary)]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="support-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="name@business.com"
                      className="min-h-[44px] w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] px-3.5 text-sm text-[var(--theme-card-ink)] placeholder:text-[var(--theme-card-ink-secondary)]/70 focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="support-phone"
                      className="mb-1 block text-xs font-bold text-[var(--theme-card-ink-secondary)]"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="support-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+977 98..."
                      className="min-h-[44px] w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] px-3.5 text-sm text-[var(--theme-card-ink)] placeholder:text-[var(--theme-card-ink-secondary)]/70 focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="support-company"
                      className="mb-1 block text-xs font-bold text-[var(--theme-card-ink-secondary)]"
                    >
                      Company / Hotel
                    </label>
                    <input
                      id="support-company"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Hotel, Office, Retailer"
                      className="min-h-[44px] w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] px-3.5 text-sm text-[var(--theme-card-ink)] placeholder:text-[var(--theme-card-ink-secondary)]/70 focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="support-topic"
                      className="mb-1 block text-xs font-bold text-[var(--theme-card-ink-secondary)]"
                    >
                      Topic
                    </label>
                    <select
                      id="support-topic"
                      value={inquiryType}
                      onChange={(e) =>
                        setInquiryType(
                          e.target.value as
                            | "general"
                            | "bulk-beans"
                            | "machine-quote"
                            | "support"
                        )
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] px-3 text-sm font-semibold text-[var(--theme-card-ink)] focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                    >
                      <option value="general">Product Inquiry</option>
                      <option value="bulk-beans">Bulk / Wholesale Beans</option>
                      <option value="machine-quote">Machine Quotation</option>
                      <option value="support">Technical Support</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="support-message"
                    className="mb-1 block text-xs font-bold text-[var(--theme-card-ink-secondary)]"
                  >
                    Message / Order Specifications *
                  </label>
                  <textarea
                    id="support-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Specify bean packet weight (250g/500g/1kg), capsule packs (15 pcs), or commercial machine requirements..."
                    className="w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] p-3.5 text-sm text-[var(--theme-card-ink)] placeholder:text-[var(--theme-card-ink-secondary)]/70 focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="delta-cta-btn flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--theme-btn-surface)] px-6 text-sm font-bold text-[var(--theme-ink-on-btn-surface)] shadow-md hover:bg-[var(--theme-btn-surface-hover)] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {loading ? "Sending Message..." : "Send Message"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
