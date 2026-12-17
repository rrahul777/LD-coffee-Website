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
  MessengerLogo,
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
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    smtpConfigured: boolean;
    emailSentToTeam: boolean;
  } | null>(null);

  const waHref = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.brandName} (${settings.companyName}), I would like to connect with Contact Support.`
  );
  const gmailHref = buildGmailComposeLink(
    settings.supportEmail,
    `[${settings.brandName}] Product & Commercial Support Inquiry`,
    `Hello ${settings.companyName} team,\n\nI would like more information regarding your coffee beans and commercial coffee machines.`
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
      setErrorMsg("Network error. Please use our direct support icons or email.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="support"
      className="border-t border-[#E2D3BE] bg-[#F8F3EB] py-16 text-[#2B1B14] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Support Channels (Pure Social & Contact Brand Logos ONLY) */}
          <div className="lg:col-span-5">
            <p className="text-xs font-bold tracking-[0.22em] text-[#8E5B37] uppercase">
              Contact Support
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-bold text-[#2B1B14] sm:text-5xl">
              Direct Trade, Orders &amp; Machine Support
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#52392D] sm:text-base">
              Connect instantly with {settings.companyName} using any channel
              below or submit a branded email inquiry directly from this page.
            </p>

            {/* Pure Icon Logos Only (No Social Text Labels) */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact via WhatsApp"
                title={`WhatsApp: ${settings.whatsappDisplay}`}
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#DFCBB3] bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-[#25D366] hover:shadow-lg"
              >
                <WhatsAppLogo className="h-9 w-9" />
              </a>

              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Facebook"
                title="Facebook"
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#DFCBB3] bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-[#1877F2] hover:shadow-lg"
              >
                <FacebookLogo className="h-9 w-9" />
              </a>

              <a
                href={settings.messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message on Messenger"
                title="Messenger"
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#DFCBB3] bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-[#A033FF] hover:shadow-lg"
              >
                <MessengerLogo className="h-9 w-9" />
              </a>

              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Instagram"
                title="Instagram"
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#DFCBB3] bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-[#D6249F] hover:shadow-lg"
              >
                <InstagramLogo className="h-9 w-9" />
              </a>

              <a
                href={gmailHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Compose email in Gmail"
                title={`Gmail: ${settings.supportEmail}`}
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#DFCBB3] bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-[#EA4335] hover:shadow-lg"
              >
                <GmailLogo className="h-9 w-9" />
              </a>
            </div>

            {/* Direct Phone, Mail & Address Card */}
            <div className="mt-7 space-y-3 rounded-2xl border border-[#DFCBB3] bg-white p-5 text-sm shadow-sm">
              <div className="flex items-center gap-3 text-[#2B1B14]">
                <Phone className="h-4 w-4 shrink-0 text-[#8E5B37]" />
                <span className="font-tabular font-bold">
                  {settings.whatsappDisplay}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[#2B1B14]">
                <Mail className="h-4 w-4 shrink-0 text-[#8E5B37]" />
                <a
                  href={mailtoHref}
                  className="font-bold underline decoration-[#C89B54] underline-offset-4 hover:text-[#8E5B37]"
                >
                  {settings.supportEmail}
                </a>
              </div>
              <div className="flex items-center gap-3 text-[#52392D]">
                <MapPin className="h-4 w-4 shrink-0 text-[#8E5B37]" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-3 text-[#52392D]">
                <Clock className="h-4 w-4 shrink-0 text-[#8E5B37]" />
                <span>{settings.businessHours}</span>
              </div>
            </div>
          </div>

          {/* Right In-Website Branded Email Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#DFCBB3] bg-white p-6 shadow-[0_14px_42px_rgba(43,27,20,0.07)] sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE2D2] pb-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.2em] text-[#8E5B37] uppercase">
                    In-Website Email Dispatch
                  </p>
                  <h3 className="font-editorial mt-1 text-2xl font-bold text-[#2B1B14]">
                    Send an Order or Commercial Inquiry
                  </h3>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.logoUrl || "/media/logo-transparent.png"}
                  alt={settings.brandName}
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
                        ? `Our ${settings.brandName} branded HTML emails with transparent logo have been sent to support and your inbox.`
                        : `Your inquiry is saved in our support desk and queued for ${settings.supportEmail}.`}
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
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#453024]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="min-h-[46px] w-full rounded-xl border border-[#D8C6AC] bg-[#FAF5EE] px-3.5 text-sm text-[#2B1B14] focus:border-[#8E5B37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#453024]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="name@business.com"
                      className="min-h-[46px] w-full rounded-xl border border-[#D8C6AC] bg-[#FAF5EE] px-3.5 text-sm text-[#2B1B14] focus:border-[#8E5B37] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#453024]">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+977 98..."
                      className="min-h-[46px] w-full rounded-xl border border-[#D8C6AC] bg-[#FAF5EE] px-3.5 text-sm text-[#2B1B14] focus:border-[#8E5B37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#453024]">
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Hotel, Office, Retailer"
                      className="min-h-[46px] w-full rounded-xl border border-[#D8C6AC] bg-[#FAF5EE] px-3.5 text-sm text-[#2B1B14] focus:border-[#8E5B37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#453024]">
                      Topic
                    </label>
                    <select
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
                      className="min-h-[46px] w-full rounded-xl border border-[#D8C6AC] bg-[#FAF5EE] px-3 text-sm font-semibold text-[#2B1B14] focus:border-[#8E5B37] focus:bg-white focus:outline-none"
                    >
                      <option value="general">Product Inquiry</option>
                      <option value="bulk-beans">Bulk / Wholesale Beans</option>
                      <option value="machine-quote">Machine Quotation</option>
                      <option value="support">Technical Support</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#453024]">
                    Message / Order Specifications *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Let us know your desired Golden Yak bean packet weight (250g/500g/1kg or bulk kg) or commercial coffee machine requirements..."
                    className="w-full rounded-xl border border-[#D8C6AC] bg-[#FAF5EE] p-3.5 text-sm text-[#2B1B14] focus:border-[#8E5B37] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#2B1B14] px-6 text-sm font-bold text-[#FAF5EE] shadow-md transition hover:bg-[#442C22] disabled:opacity-60"
                >
                  <Send className="h-4 w-4 text-[#EDD1BD]" />
                  {loading
                    ? "Dispatching Inquiry..."
                    : "Send Branded Inquiry Email"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
