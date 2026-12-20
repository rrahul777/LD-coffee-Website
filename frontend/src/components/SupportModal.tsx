"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Send, CheckCircle2, AlertCircle } from "lucide-react";
import type { SiteSettingsDTO, SupportModalContext } from "@/types/coffee";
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

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SiteSettingsDTO;
  context: SupportModalContext | null;
}

export function SupportModal({
  isOpen,
  onClose,
  settings,
  context,
}: SupportModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [inquiryType, setInquiryType] = useState<
    "general" | "bulk-beans" | "machine-quote" | "support"
  >("general");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<{
    id: string;
    smtpConfigured: boolean;
    emailSentToTeam: boolean;
  } | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setSubmittedState(null);
    setInquiryType(context?.inquiryType || "general");
    if (context?.prefillMessage) {
      setMessage(context.prefillMessage);
    } else if (context?.productName) {
      const parts = [
        `Hello ${settings.brandName} Team,`,
        `I would like pricing / order details for: ${context.productName}`,
        context.selectedWeight ? `Pack / Weight: ${context.selectedWeight}` : "",
        context.selectedGrind ? `Format/Grind: ${context.selectedGrind}` : "",
        context.quantity && context.quantity > 1
          ? `Estimated Quantity: ${context.quantity} units`
          : "",
      ].filter(Boolean);
      setMessage(parts.join("\n"));
    } else {
      setMessage("");
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, context, settings.brandName]);

  const emailSubject = context?.productName
    ? `[${settings.brandName}] Inquiry: ${context.productName}`
    : `[${settings.brandName}] Commercial Coffee & Machine Inquiry`;

  const mailBody =
    message ||
    `Hello ${settings.companyName} (${settings.brandName}) team,\n\nI would like to request wholesale coffee bean, capsule, or commercial machine details.`;

  const waLink = buildWhatsAppLink(settings.whatsappNumber, mailBody);
  const gmailLink = buildGmailComposeLink(
    settings.supportEmail,
    emailSubject,
    mailBody
  );
  const mailtoLink = buildMailtoLink(settings.supportEmail, emailSubject, mailBody);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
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
          productName: context?.productName || "",
          selectedWeight: context?.selectedWeight || "",
          selectedGrind: context?.selectedGrind || "",
          quantity: context?.quantity || 1,
          message,
          website,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        inquiryId?: string;
        smtpConfigured?: boolean;
        emailSentToTeam?: boolean;
      };
      if (!res.ok) {
        setErrorMsg(json.error || "Unable to submit inquiry.");
      } else {
        setSubmittedState({
          id: json.inquiryId || "ok",
          smtpConfigured: Boolean(json.smtpConfigured),
          emailSentToTeam: Boolean(json.emailSentToTeam),
        });
      }
    } catch {
      setErrorMsg("Network error while sending inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E120D]/80 p-3 backdrop-blur-sm sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Order & Commercial Inquiry"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] text-[var(--theme-card-ink)] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--theme-card-border)] bg-[var(--theme-bg-card)]/96 px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    !settings.logoUrl ||
                    settings.logoUrl === "/media/logo-transparent.png"
                      ? "/media/logo-transparent-ui.webp"
                      : settings.logoUrl
                  }
                  alt={settings.brandName}
                  className="h-9 w-auto object-contain"
                />
                <div className="border-l border-[var(--theme-card-border)] pl-3">
                  <p className="text-[10px] font-bold tracking-[0.2em] text-[var(--theme-card-ink-accent)] uppercase">
                    Direct Inquiry
                  </p>
                  <p className="text-xs font-semibold text-[var(--theme-card-ink-secondary)]">
                    {settings.companyName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--theme-card-border)] bg-[#FAF0E4] text-[var(--theme-card-ink)] transition hover:bg-[var(--theme-btn-surface)] hover:text-[var(--theme-ink-on-btn-surface)]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--theme-card-border)] bg-[#FAF0E4] p-3.5">
                <span className="text-xs font-bold tracking-widest text-[var(--theme-card-ink-accent)] uppercase">
                  Direct Channels
                </span>
                <div className="flex items-center gap-2.5">
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    title={settings.whatsappDisplay}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] transition hover:scale-105"
                  >
                    <WhatsAppLogo className="h-7 w-7" />
                  </a>
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    title="Facebook"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] transition hover:scale-105"
                  >
                    <FacebookLogo className="h-7 w-7" />
                  </a>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    title="Instagram"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] transition hover:scale-105"
                  >
                    <InstagramLogo className="h-7 w-7" />
                  </a>
                  <a
                    href={gmailLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Gmail"
                    title={`Email: ${settings.supportEmail}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] transition hover:scale-105"
                  >
                    <GmailLogo className="h-7 w-7" />
                  </a>
                </div>
              </div>

              {submittedState ? (
                <div className="rounded-2xl border border-[#2C7A4B]/30 bg-[#EDF7F1] p-6 text-center">
                  <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-[#1E6F42]" />
                  <h3 className="font-editorial text-2xl font-bold text-[#2B1B14]">
                    Inquiry Received Successfully
                  </h3>
                  <p className="mt-2 text-sm text-[#453024]">
                    {submittedState.smtpConfigured && submittedState.emailSentToTeam
                      ? `Delivered directly to ${settings.supportEmail} with confirmation sent to your inbox.`
                      : `Your request has been logged in our order desk for ${settings.supportEmail} / ${settings.whatsappDisplay}.`}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow"
                    >
                      <WhatsAppLogo className="h-7 w-7" />
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-[#D8C6AC] bg-white px-6 text-xs font-bold text-[#2B1B14]"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold tracking-widest text-[var(--theme-card-ink-accent)] uppercase">
                      Send Message to {settings.brandName}
                    </p>
                    <a
                      href={mailtoLink}
                      className="text-xs font-bold text-[var(--theme-card-ink-accent)] no-underline transition-colors hover:text-[var(--theme-card-ink)]"
                    >
                      {settings.supportEmail}
                    </a>
                  </div>

                  {errorMsg && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="modal-support-name"
                        className="mb-1 block text-xs font-bold text-[#453024]"
                      >
                        Your Name *
                      </label>
                      <input
                        id="modal-support-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Aarav Shrestha"
                        className="min-h-[44px] w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] px-3.5 text-sm text-[var(--theme-card-ink)] focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="modal-support-email"
                        className="mb-1 block text-xs font-bold text-[#453024]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="modal-support-email"
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="min-h-[44px] w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] px-3.5 text-sm text-[var(--theme-card-ink)] focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="modal-support-phone"
                        className="mb-1 block text-xs font-bold text-[#453024]"
                      >
                        Phone
                      </label>
                      <input
                        id="modal-support-phone"
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+977 98..."
                        className="min-h-[44px] w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] px-3.5 text-sm text-[var(--theme-card-ink)] focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="modal-support-company"
                        className="mb-1 block text-xs font-bold text-[#453024]"
                      >
                        Company / Hotel
                      </label>
                      <input
                        id="modal-support-company"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Optional"
                        className="min-h-[44px] w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] px-3.5 text-sm text-[var(--theme-card-ink)] focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="modal-support-type"
                        className="mb-1 block text-xs font-bold text-[#453024]"
                      >
                        Inquiry Type
                      </label>
                      <select
                        id="modal-support-type"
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
                        <option value="general">Product</option>
                        <option value="bulk-beans">Bulk / Wholesale</option>
                        <option value="machine-quote">Machine Quote</option>
                        <option value="support">Technical Support</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="modal-support-message"
                      className="mb-1 block text-xs font-bold text-[#453024]"
                    >
                      Order Details / Message *
                    </label>
                    <textarea
                      id="modal-support-message"
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Specify packet weights (250g/500g/1kg), capsule packs (15 pcs), or commercial machine inquiry..."
                      className="w-full rounded-xl border border-[var(--theme-card-border)] bg-[#FAF0E4] p-3.5 text-sm text-[var(--theme-card-ink)] focus:border-[var(--theme-btn-surface)] focus:bg-[#FFF9F2] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--theme-btn-surface)] px-6 py-3 text-sm font-bold text-[var(--theme-ink-on-btn-surface)] shadow-md transition hover:bg-[var(--theme-btn-surface-hover)] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? "Sending Inquiry..." : "Send Inquiry"}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
