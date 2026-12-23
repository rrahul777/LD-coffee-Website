"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  RefreshCw,
  Settings,
  Inbox,
  LogOut,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  Upload,
  CheckCircle2,
  Eye,
  Mail,
  Send,
  Menu,
  X,
  AlertCircle,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/jwt";
import type {
  InquiryDTO,
  ProductDTO,
  RatesDTO,
  SiteSettingsDTO,
  SupportedCurrency,
} from "@/types/coffee";
import { formatClientPrice } from "@/lib/format-currency";
import { buildGmailComposeLink } from "@/lib/support";
import { ProductEditorModal } from "@/components/admin/ProductEditorModal";

type AdminTab = "overview" | "products" | "currency" | "brand" | "inquiries";

interface AdminDashboardClientProps {
  adminUser: AdminSessionPayload;
  initialSettings: SiteSettingsDTO;
  initialProducts: ProductDTO[];
  initialRates: RatesDTO;
  initialInquiries: InquiryDTO[];
  smtpConfigured: boolean;
}

export function AdminDashboardClient({
  adminUser,
  initialSettings,
  initialProducts,
  initialRates,
  initialInquiries,
  smtpConfigured,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [settings, setSettings] = useState<SiteSettingsDTO>(initialSettings);
  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [rates, setRates] = useState<RatesDTO>(initialRates);
  const [inquiries, setInquiries] = useState<InquiryDTO[]>(initialInquiries);

  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);

  // Currency overrides
  const [overrideUsd, setOverrideUsd] = useState(
    initialRates.manualOverrides.USD ? String(initialRates.manualOverrides.USD) : ""
  );
  const [overrideEur, setOverrideEur] = useState(
    initialRates.manualOverrides.EUR ? String(initialRates.manualOverrides.EUR) : ""
  );
  const [overrideInr, setOverrideInr] = useState(
    initialRates.manualOverrides.INR ? String(initialRates.manualOverrides.INR) : ""
  );
  const [syncingRates, setSyncingRates] = useState(false);

  // Inquiries filter & modal states
  const [inquiryFilterStatus, setInquiryFilterStatus] = useState<string>("all");
  const [previewEmailHtml, setPreviewEmailHtml] = useState<string | null>(null);
  const [replyTarget, setReplyTarget] = useState<InquiryDTO | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  function notify(msg: string) {
    setErrorMsg(null);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm("Delete this product permanently?")) return;
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p._id !== id));
        notify("Product deleted.");
      } else {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(json.error || "Failed to delete product.");
      }
    } catch {
      setErrorMsg("Network error deleting product.");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = (await res.json()) as {
        settings?: SiteSettingsDTO;
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to update site settings.");
      } else {
        if (json.settings) setSettings(json.settings);
        notify("Brand, Hero, Contact & Social settings saved to MongoDB.");
      }
    } catch {
      setErrorMsg("Network error saving settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleTestSmtpEmail() {
    setTestingEmail(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/settings/test-email", { method: "POST" });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.message || "SMTP test failed.");
      } else {
        notify(json.message || "Test email sent successfully.");
      }
    } catch {
      setErrorMsg("Network error running SMTP test.");
    } finally {
      setTestingEmail(false);
    }
  }

  async function handleLogoUpload(file: File, removeBg: boolean) {
    setUploadingLogo(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "brand");
      fd.append("baseName", "brand-logo");
      fd.append("enhance", "true");
      fd.append("removeBg", String(removeBg));
      fd.append("setAsLogo", "true");

      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = (await res.json()) as {
        media?: { imageUrl: string };
        error?: string;
      };
      if (!res.ok || !json.media) {
        setErrorMsg(json.error || "Logo upload failed.");
      } else {
        setSettings((prev) => ({
          ...prev,
          logoUrl: json.media!.imageUrl,
          logoCupDecalUrl: json.media!.imageUrl,
        }));
        notify("Transparent logo processed & applied across website, 3D cup, and emails.");
      }
    } catch {
      setErrorMsg("Logo upload failed.");
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handleCurrencyAction(action: "sync" | "override") {
    setSyncingRates(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/currency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          manualOverrides:
            action === "override"
              ? {
                  USD: overrideUsd.trim() ? Number(overrideUsd) : null,
                  EUR: overrideEur.trim() ? Number(overrideEur) : null,
                  INR: overrideInr.trim() ? Number(overrideInr) : null,
                }
              : undefined,
        }),
      });
      const json = (await res.json()) as { rates?: RatesDTO; error?: string };
      if (!res.ok || !json.rates) {
        setErrorMsg(json.error || "Currency action failed.");
      } else {
        setRates(json.rates);
        // Reload products in case auto-converted NPR prices refreshed
        const prodRes = await fetch("/api/products?all=true", { cache: "no-store" });
        const prodJson = (await prodRes.json()) as { products?: ProductDTO[] };
        if (prodJson.products) setProducts(prodJson.products);
        notify(
          action === "sync"
            ? `Synced live exchange rates (${json.rates.source}).`
            : "Saved manual currency rate overrides & recalculated auto-convert prices."
        );
      }
    } catch {
      setErrorMsg("Currency sync failed.");
    } finally {
      setSyncingRates(false);
    }
  }

  async function handleUpdateInquiryStatus(
    id: string,
    status: "new" | "in-progress" | "resolved"
  ) {
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        inquiry?: InquiryDTO;
        error?: string;
      };
      if (res.ok && json.inquiry) {
        setInquiries((prev) =>
          prev.map((item) => (item._id === id ? json.inquiry! : item))
        );
        notify(`Inquiry marked as ${status}.`);
      } else {
        setErrorMsg(json.error || "Failed to update inquiry status.");
      }
    } catch {
      setErrorMsg("Network error updating inquiry status.");
    }
  }

  async function handleSendInquiryReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    setSendingReply(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/inquiries/${replyTarget._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminReply: replyText,
          sendEmail: true,
          status: "resolved",
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        inquiry?: InquiryDTO;
        replyEmailSent?: boolean;
        error?: string;
      };
      if (res.ok && json.inquiry) {
        setInquiries((prev) =>
          prev.map((item) =>
            item._id === replyTarget._id ? json.inquiry! : item
          )
        );
        setReplyTarget(null);
        setReplyText("");
        notify(
          json.replyEmailSent
            ? "Branded reply email sent to customer & marked resolved."
            : "Reply saved & branded HTML email generated (SMTP not set locally)."
        );
      } else {
        setErrorMsg(json.error || "Failed to send inquiry reply.");
      }
    } catch {
      setErrorMsg("Network error sending inquiry reply.");
    } finally {
      setSendingReply(false);
    }
  }

  async function handleDeleteInquiry(id: string) {
    if (!confirm("Delete this inquiry record?")) return;
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
      if (res.ok) {
        setInquiries((prev) => prev.filter((i) => i._id !== id));
        notify("Inquiry removed.");
      } else {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(json.error || "Failed to delete inquiry.");
      }
    } catch {
      setErrorMsg("Network error deleting inquiry.");
    }
  }

  const filteredInquiries =
    inquiryFilterStatus === "all"
      ? inquiries
      : inquiries.filter((i) => i.status === inquiryFilterStatus);

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: `Products (${products.length})`, icon: Package },
    { id: "currency", label: "Currency & Rates", icon: RefreshCw },
    { id: "brand", label: "Brand, Hero & Contact", icon: Settings },
    {
      id: "inquiries",
      label: `Inquiries (${inquiries.filter((i) => i.status === "new").length} New)`,
      icon: Inbox,
    },
  ];

  return (
    <div className="min-h-screen bg-[#120C08] text-[#FAF7F2]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#C89B54]/25 bg-[#1B130E]/95 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 lg:hidden"
            aria-label="Toggle admin menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="rounded-xl bg-[#FAF7F2] px-3 py-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.logoUrl || "/media/logo-transparent.png"}
              alt={settings.brandName}
              className="h-7 w-auto object-contain"
            />
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-extrabold tracking-wider text-[#D4A853] uppercase">
              Admin Dashboard
            </p>
            <p className="text-[11px] text-[#CBBBA8]">{adminUser.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C89B54]/40 bg-white/5 px-3 text-xs font-bold text-[#E0B66C] hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">View Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#2A1C14] px-3 text-xs font-bold text-[#FAF7F2] hover:border-red-400/50 hover:text-red-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Sidebar Navigation */}
        <aside
          className={`${
            mobileMenuOpen ? "block" : "hidden"
          } w-full shrink-0 border-b border-white/10 bg-[#17100B] p-4 lg:block lg:min-h-[calc(100vh-65px)] lg:w-64 lg:border-r lg:border-b-0`}
        >
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl px-4 text-left text-xs font-bold transition ${
                    active
                      ? "bg-[#C89B54] text-[#120C08] shadow-md"
                      : "text-[#CBBBA8] hover:bg-white/5 hover:text-[#FAF7F2]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {!smtpConfigured && (
            <div className="mt-6 rounded-2xl border border-[#C89B54]/30 bg-[#1F150E] p-3.5 text-[11px] leading-relaxed text-[#D8CBB8]">
              <p className="font-bold text-[#E0B66C]">Pending Gmail App Password</p>
              <p className="mt-1">
                Inquiries are saved in MongoDB. To send live emails directly to{" "}
                <span className="font-semibold text-[#FAF7F2]">
                  {settings.supportEmail}
                </span>
                , add <code className="text-[#FAF7F2]">SMTP_USER</code> &amp;{" "}
                <code className="text-[#FAF7F2]">SMTP_PASS</code> in{" "}
                <code className="text-[#FAF7F2]">backend/.env</code>.
              </p>
            </div>
          )}
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {toastMsg && (
            <div className="mb-5 flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-950/60 px-4 py-3 text-xs font-bold text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{toastMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="mb-5 flex items-center gap-2 rounded-2xl border border-red-400/35 bg-red-950/60 px-4 py-3 text-xs font-bold text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div>
                <h1 className="font-editorial text-3xl font-bold">
                  {settings.companyName} — Control Overview
                </h1>
                <p className="mt-1 text-sm text-[#B6A591]">
                  Manage every product, NPR pricing rule, live exchange rate,
                  brand asset, and customer inquiry with zero manual code edits.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-[#1B130E] p-5">
                  <p className="text-xs font-bold text-[#D4A853] uppercase">
                    Active Products
                  </p>
                  <p className="font-tabular mt-2 text-3xl font-extrabold">
                    {products.filter((p) => p.isActive).length}
                  </p>
                  <p className="mt-1 text-xs text-[#A6937D]">
                    {
                      products.filter(
                        (p) => p.category === "beans" || p.category === "capsules"
                      ).length
                    }{" "}
                    Bean &amp; Capsule SKUs •{" "}
                    {products.filter((p) => p.category === "machines").length}{" "}
                    Machines
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#1B130E] p-5">
                  <p className="text-xs font-bold text-[#D4A853] uppercase">
                    New Inquiries
                  </p>
                  <p className="font-tabular mt-2 text-3xl font-extrabold">
                    {inquiries.filter((i) => i.status === "new").length}
                  </p>
                  <p className="mt-1 text-xs text-[#A6937D]">
                    {inquiries.length} Total logged in MongoDB
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#1B130E] p-5">
                  <p className="text-xs font-bold text-[#D4A853] uppercase">
                    Live Rate (1 USD)
                  </p>
                  <p className="font-tabular mt-2 text-3xl font-extrabold">
                    NPR {rates.USD}
                  </p>
                  <p className="mt-1 text-xs text-[#A6937D]">
                    Source: {rates.source}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#1B130E] p-5">
                  <p className="text-xs font-bold text-[#D4A853] uppercase">
                    Support Desk
                  </p>
                  <p className="mt-2 truncate text-sm font-bold text-[#FAF7F2]">
                    {settings.supportEmail}
                  </p>
                  <p className="mt-1 text-xs text-[#A6937D]">
                    WhatsApp: {settings.whatsappDisplay}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("products");
                    setIsCreatingProduct(true);
                  }}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#C89B54] px-5 text-xs font-extrabold text-[#120C08] uppercase hover:bg-[#E0B66C]"
                >
                  <Plus className="h-4 w-4" />
                  Add New Bean / Machine
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("inquiries")}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/15 bg-[#1B130E] px-5 text-xs font-bold hover:border-[#C89B54]"
                >
                  <Inbox className="h-4 w-4 text-[#D4A853]" />
                  Open Inquiries Inbox
                </button>
              </div>
            </div>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === "products" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-editorial text-3xl font-bold">
                    Products &amp; Automated Media Manager
                  </h1>
                  <p className="mt-1 text-xs text-[#B6A591]">
                    Edit prices in NPR, manage weight tiers (250g/500g/1kg), or
                    upload new product images with automatic enhancement &amp;
                    background removal.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setIsCreatingProduct(true);
                  }}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#C89B54] px-5 text-xs font-extrabold text-[#120C08] uppercase hover:bg-[#E0B66C]"
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {products.map((prod) => (
                  <div
                    key={prod._id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#1B130E] p-5"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#120C08] p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#C89B54]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#E0B66C] uppercase">
                            {prod.categoryLabel}
                          </span>
                          {!prod.isActive && (
                            <span className="rounded-full bg-red-900/60 px-2 py-0.5 text-[10px] font-bold text-red-200 uppercase">
                              Hidden
                            </span>
                          )}
                        </div>
                        <h3 className="font-editorial mt-1.5 text-xl font-bold text-[#FAF7F2]">
                          {prod.name}
                        </h3>
                        <p className="font-tabular mt-1 text-sm font-extrabold text-[#E0B66C]">
                          {formatClientPrice(prod.effectivePriceNpr, "NPR", rates)}
                        </p>
                        {prod.weightTiers?.length > 0 && (
                          <p className="mt-1 text-[11px] text-[#B6A591]">
                            Tiers:{" "}
                            {prod.weightTiers
                              .map(
                                (t) =>
                                  `${t.label} (${formatClientPrice(
                                    t.priceNpr,
                                    "NPR",
                                    rates
                                  )})`
                              )
                              .join(" • ")}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-2 border-t border-white/10 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreatingProduct(false);
                          setEditingProduct(prod);
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-xs font-bold hover:border-[#C89B54]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProduct(prod._id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-400/25 bg-red-950/40 px-3.5 text-xs font-bold text-red-200 hover:bg-red-900/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CURRENCY & EXCHANGE RATES TAB */}
          {activeTab === "currency" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-editorial text-3xl font-bold">
                    Live Currency &amp; NPR Exchange Engine
                  </h1>
                  <p className="mt-1 text-xs text-[#B6A591]">
                    Source: {rates.source} • Last Synced:{" "}
                    {new Date(rates.lastSyncedAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={syncingRates}
                  onClick={() => void handleCurrencyAction("sync")}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#C89B54] px-5 text-xs font-extrabold text-[#120C08] uppercase hover:bg-[#E0B66C] disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${syncingRates ? "animate-spin" : ""}`}
                  />
                  Sync Live Exchange Rates
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-[#1B130E] p-5">
                  <p className="text-xs font-bold text-[#D4A853] uppercase">
                    1 USD in NPR
                  </p>
                  <p className="font-tabular mt-1 text-3xl font-extrabold">
                    NPR {rates.USD}
                  </p>
                  <label className="mt-3 block text-[11px] font-semibold text-[#CBBBA8]">
                    Manual Override (Leave blank for live API)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={overrideUsd}
                    onChange={(e) => setOverrideUsd(e.target.value)}
                    placeholder={String(rates.USD)}
                    className="font-tabular mt-1 min-h-[42px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3 text-sm"
                  />
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#1B130E] p-5">
                  <p className="text-xs font-bold text-[#D4A853] uppercase">
                    1 EUR in NPR
                  </p>
                  <p className="font-tabular mt-1 text-3xl font-extrabold">
                    NPR {rates.EUR}
                  </p>
                  <label className="mt-3 block text-[11px] font-semibold text-[#CBBBA8]">
                    Manual Override (Leave blank for live API)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={overrideEur}
                    onChange={(e) => setOverrideEur(e.target.value)}
                    placeholder={String(rates.EUR)}
                    className="font-tabular mt-1 min-h-[42px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3 text-sm"
                  />
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#1B130E] p-5">
                  <p className="text-xs font-bold text-[#D4A853] uppercase">
                    1 INR in NPR
                  </p>
                  <p className="font-tabular mt-1 text-3xl font-extrabold">
                    NPR {rates.INR}
                  </p>
                  <label className="mt-3 block text-[11px] font-semibold text-[#CBBBA8]">
                    Manual Override (NRB Peg 1.60)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={overrideInr}
                    onChange={(e) => setOverrideInr(e.target.value)}
                    placeholder={String(rates.INR)}
                    className="font-tabular mt-1 min-h-[42px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3 text-sm"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={syncingRates}
                onClick={() => void handleCurrencyAction("override")}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#C89B54] bg-[#241911] px-6 text-xs font-bold text-[#FAF7F2] hover:bg-[#322217]"
              >
                Save Rate Overrides &amp; Recalculate Auto-Convert Products
              </button>
            </div>
          )}

          {/* BRAND, HERO & CONTACT SETTINGS TAB */}
          {activeTab === "brand" && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div>
                <h1 className="font-editorial text-3xl font-bold">
                  Brand, 3D Hero &amp; Support Channels
                </h1>
                <p className="mt-1 text-xs text-[#B6A591]">
                  Every change here updates the storefront navbar, footer, 3D white
                  coffee cup texture, WhatsApp/social links, and email templates.
                </p>
              </div>

              {/* Transparent Logo Uploader */}
              <div className="rounded-2xl border border-[#C89B54]/30 bg-[#1B130E] p-5">
                <p className="mb-3 text-xs font-bold tracking-wider text-[#D4A853] uppercase">
                  Company Logo (Navbar • Footer • 3D Cup • Email Templates)
                </p>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="rounded-2xl bg-[#FAF7F2] p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={settings.logoUrl}
                      alt={settings.brandName}
                      className="h-14 w-auto object-contain"
                    />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#C89B54] px-4 text-xs font-extrabold text-[#120C08] hover:bg-[#E0B66C]">
                      <Upload className="h-4 w-4" />
                      {uploadingLogo
                        ? "Processing Logo..."
                        : "Upload New Logo (Auto Strip BG)"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        disabled={uploadingLogo}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleLogoUpload(f, true);
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Identity & Hero Fields */}
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#1B130E] p-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Legal Company Name
                  </label>
                  <input
                    type="text"
                    value={settings.companyName}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, companyName: e.target.value }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    value={settings.brandName}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, brandName: e.target.value }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={settings.heroTitle}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, heroTitle: e.target.value }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Hero Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={settings.heroSubtitle}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, heroSubtitle: e.target.value }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120C08] p-3 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={settings.heroEnable3D}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, heroEnable3D: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#C89B54]"
                    />
                    Enable 3D White Coffee Cup
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={settings.heroAutoRotateCup}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          heroAutoRotateCup: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#C89B54]"
                    />
                    Auto-Rotate 3D Cup
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={settings.autoEnhanceUploads}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          autoEnhanceUploads: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#C89B54]"
                    />
                    Auto-Enhance Uploads
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={settings.autoRemoveBgDefault}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          autoRemoveBgDefault: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#C89B54]"
                    />
                    Default Strip Background
                  </label>
                </div>
              </div>

              {/* Contact & Social Channels */}
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#1B130E] p-5 sm:grid-cols-2">
                <p className="text-xs font-bold tracking-wider text-[#D4A853] uppercase sm:col-span-2">
                  Contact Support &amp; Social Links
                </p>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    WhatsApp Number (Digits + Country Code)
                  </label>
                  <input
                    type="text"
                    value={settings.whatsappNumber}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        whatsappNumber: e.target.value,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    WhatsApp Display Label
                  </label>
                  <input
                    type="text"
                    value={settings.whatsappDisplay}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        whatsappDisplay: e.target.value,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Support Email
                  </label>
                  <input
                    type="email"
                    value={settings.supportEmail}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, supportEmail: e.target.value }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Default Display Currency
                  </label>
                  <select
                    value={settings.defaultCurrency}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        defaultCurrency: e.target.value as SupportedCurrency,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3 text-sm"
                  >
                    <option value="NPR">NPR (Nepali Rupees)</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="INR">INR</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Facebook Page URL
                  </label>
                  <input
                    type="url"
                    value={settings.facebookUrl}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, facebookUrl: e.target.value }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Messenger URL
                  </label>
                  <input
                    type="url"
                    value={settings.messengerUrl}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, messengerUrl: e.target.value }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={settings.instagramUrl}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, instagramUrl: e.target.value }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Physical Address
                  </label>
                  <input
                    type="text"
                    value={settings.address}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, address: e.target.value }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                    Business Hours
                  </label>
                  <input
                    type="text"
                    value={settings.businessHours}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, businessHours: e.target.value }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#C89B54] px-7 text-xs font-extrabold tracking-wider text-[#120C08] uppercase hover:bg-[#E0B66C] disabled:opacity-60"
                >
                  {savingSettings ? "Saving Settings..." : "Save All Brand & Support Settings"}
                </button>

                <button
                  type="button"
                  disabled={testingEmail}
                  onClick={() => void handleTestSmtpEmail()}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#C89B54]/45 bg-[#241911] px-5 text-xs font-bold tracking-wider text-[#FAF7F2] uppercase hover:bg-[#322217] disabled:opacity-60"
                >
                  <Mail className="h-4 w-4 text-[#D4A853]" />
                  {testingEmail
                    ? "Testing SMTP..."
                    : smtpConfigured
                      ? "Send Live Test Email"
                      : "Check SMTP Status"}
                </button>
              </div>

              <div className="rounded-2xl border border-[#C89B54]/25 bg-[#160F0A] p-4 text-xs leading-relaxed text-[#CBBBA8]">
                <p className="font-bold text-[#E0B66C]">
                  Direct Email Delivery Setup ({smtpConfigured ? "Active" : "Waiting for Gmail App Password"})
                </p>
                <p className="mt-1">
                  All website messages route directly to your Support Email above (currently{" "}
                  <strong className="text-[#FAF7F2]">{settings.supportEmail}</strong>). To enable live Gmail sending, set{" "}
                  <code className="text-[#FAF7F2]">SMTP_USER</code> and your 16-character Google App Password in{" "}
                  <code className="text-[#FAF7F2]">SMTP_PASS</code> inside{" "}
                  <code className="text-[#FAF7F2]">backend/.env</code>, then restart the backend and click{" "}
                  <strong>Send Live Test Email</strong>.
                </p>
              </div>
            </form>
          )}

          {/* INQUIRIES & EMAIL INBOX TAB */}
          {activeTab === "inquiries" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-editorial text-3xl font-bold">
                    Inquiries &amp; Branded Email Inbox
                  </h1>
                  <p className="mt-1 text-xs text-[#B6A591]">
                    Inspect incoming commercial quotes, preview branded HTML
                    templates with your transparent logo, and reply directly.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {["all", "new", "in-progress", "resolved"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInquiryFilterStatus(st)}
                      className={`min-h-[38px] rounded-full px-4 text-xs font-bold uppercase ${
                        inquiryFilterStatus === st
                          ? "bg-[#C89B54] text-[#120C08]"
                          : "border border-white/15 bg-[#1B130E] text-[#CBBBA8]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredInquiries.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#1B130E] p-10 text-center text-sm text-[#A6937D]">
                  No inquiries match this filter yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredInquiries.map((inq) => (
                    <div
                      key={inq._id}
                      className="rounded-2xl border border-white/10 bg-[#1B130E] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#C89B54]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#E0B66C] uppercase">
                              {inq.inquiryType}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                inq.status === "resolved"
                                  ? "bg-emerald-950 text-emerald-300"
                                  : inq.status === "in-progress"
                                  ? "bg-amber-950 text-amber-300"
                                  : "bg-sky-950 text-sky-300"
                              }`}
                            >
                              {inq.status}
                            </span>
                            <span className="text-[11px] text-[#91806C]">
                              {new Date(inq.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <h3 className="mt-1.5 text-base font-bold text-[#FAF7F2]">
                            {inq.customerName}{" "}
                            {inq.companyName ? `(${inq.companyName})` : ""}
                          </h3>
                          <p className="text-xs text-[#CBBBA8]">
                            {inq.customerEmail}
                            {inq.customerPhone ? ` • ${inq.customerPhone}` : ""}
                          </p>
                          {inq.productName && (
                            <p className="mt-1 text-xs font-semibold text-[#D4A853]">
                              Product: {inq.productName}
                              {inq.selectedWeight ? ` — ${inq.selectedWeight}` : ""}
                              {inq.quantity > 1 ? ` × ${inq.quantity}` : ""}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <select
                            value={inq.status}
                            onChange={(e) =>
                              void handleUpdateInquiryStatus(
                                inq._id,
                                e.target.value as "new" | "in-progress" | "resolved"
                              )
                            }
                            className="min-h-[38px] rounded-xl border border-white/15 bg-[#120C08] px-3 text-xs font-bold"
                          >
                            <option value="new">New</option>
                            <option value="in-progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                      </div>

                      <p className="mt-3 rounded-xl bg-[#120C08] p-3.5 text-sm leading-relaxed text-[#E6D9C5] whitespace-pre-line">
                        {inq.message}
                      </p>

                      {inq.adminReply && (
                        <div className="mt-3 rounded-xl border border-[#C89B54]/30 bg-[#231710] p-3 text-xs text-[#E0C7A5]">
                          <strong className="text-[#D4A853]">Admin Reply:</strong>{" "}
                          {inq.adminReply}
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTarget(inq);
                            setReplyText(inq.adminReply || "");
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#C89B54] px-3.5 text-xs font-bold text-[#120C08] hover:bg-[#E0B66C]"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Reply (Branded Email)
                        </button>

                        <a
                          href={buildGmailComposeLink(
                            inq.customerEmail,
                            `Re: ${inq.productName || "Your LD Coffee Works Inquiry"}`,
                            `Dear ${inq.customerName},\n\nThank you for contacting ${settings.companyName}.\n\n`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-xs font-bold text-[#FAF7F2] hover:border-[#C89B54]"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Reply in Gmail
                        </a>

                        {inq.emailPreviewHtml && (
                          <button
                            type="button"
                            onClick={() => setPreviewEmailHtml(inq.emailPreviewHtml)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-xs font-bold text-[#E0C7A5] hover:border-[#C89B54]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Preview Branded Email
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => void handleDeleteInquiry(inq._id)}
                          className="ml-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-red-400/20 bg-red-950/40 px-3 text-xs font-bold text-red-200 hover:bg-red-900/50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Product Editor Modal */}
      {(isCreatingProduct || editingProduct) && (
        <ProductEditorModal
          product={editingProduct}
          defaultEnhance={settings.autoEnhanceUploads}
          defaultRemoveBg={settings.autoRemoveBgDefault}
          onClose={() => {
            setIsCreatingProduct(false);
            setEditingProduct(null);
          }}
          onSaved={(saved, isNew) => {
            if (isNew) {
              setProducts((prev) => [...prev, saved]);
              notify(`Created "${saved.name}".`);
            } else {
              setProducts((prev) =>
                prev.map((item) => (item._id === saved._id ? saved : item))
              );
              notify(`Updated "${saved.name}".`);
            }
            setIsCreatingProduct(false);
            setEditingProduct(null);
          }}
        />
      )}

      {/* Branded HTML Email Preview Modal */}
      {previewEmailHtml && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="flex h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#C89B54]/40 bg-[#FAF7F2]">
            <div className="flex items-center justify-between border-b border-[#E3D5C1] bg-[#1B130E] px-5 py-3 text-[#FAF7F2]">
              <span className="text-xs font-bold tracking-wider text-[#D4A853] uppercase">
                Branded HTML Email Preview (Includes Transparent Logo)
              </span>
              <button
                type="button"
                onClick={() => setPreviewEmailHtml(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              title="Branded Email Preview"
              srcDoc={previewEmailHtml}
              className="h-full w-full border-0 bg-[#F3EDE3]"
            />
          </div>
        </div>
      )}

      {/* Admin Reply Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSendInquiryReply}
            className="w-full max-w-lg space-y-4 rounded-3xl border border-[#C89B54]/40 bg-[#1B130E] p-6 text-[#FAF7F2]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-bold">
                Reply to {replyTarget.customerName}
              </h3>
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#CBBBA8]">
              Recipient: {replyTarget.customerEmail}
            </p>
            <textarea
              required
              rows={5}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your official pricing quotation or support reply..."
              className="w-full rounded-xl border border-white/15 bg-[#120C08] p-3.5 text-sm"
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="min-h-[44px] rounded-xl border border-white/15 px-4 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sendingReply}
                className="min-h-[44px] rounded-xl bg-[#C89B54] px-5 text-xs font-extrabold text-[#120C08] uppercase hover:bg-[#E0B66C]"
              >
                {sendingReply ? "Sending..." : "Send Branded Reply"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
