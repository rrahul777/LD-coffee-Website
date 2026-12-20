"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Plus,
  Minus,
  ShieldCheck,
  Building2,
  ArrowUpRight,
  Package,
  Cpu,
} from "lucide-react";
import type {
  ProductDTO,
  RatesDTO,
  SiteSettingsDTO,
  SupportModalContext,
  SupportedCurrency,
} from "@/types/coffee";
import {
  formatClientNepaliSymbol,
  formatClientPrice,
} from "@/lib/format-currency";
import { buildWhatsAppLink } from "@/lib/support";
import { WhatsAppLogo } from "@/components/SocialIcons";

interface ProductDetailModalProps {
  product: ProductDTO | null;
  onClose: () => void;
  currency: SupportedCurrency;
  rates: RatesDTO;
  settings: SiteSettingsDTO;
  onOpenSupport: (context: SupportModalContext) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  currency,
  rates,
  settings,
  onOpenSupport,
}: ProductDetailModalProps) {
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const [selectedGrind, setSelectedGrind] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [bulkForced, setBulkForced] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!product) return;
    const popIdx = Math.max(
      0,
      product.weightTiers?.findIndex((t) => t.isPopular) ?? 0
    );
    setSelectedTierIdx(popIdx);
    setSelectedGrind(product.grindOptions?.[0] || "");
    setQuantity(1);
    setBulkForced(false);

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
  }, [product]);

  const hasTiers = Boolean(product?.weightTiers && product.weightTiers.length > 0);
  const isCapsules = product?.category === "capsules";
  const activeTier =
    product && hasTiers
      ? product.weightTiers[selectedTierIdx] ?? product.weightTiers[0]
      : null;
  const unitNpr = product
    ? activeTier
      ? activeTier.priceNpr
      : product.effectivePriceNpr
    : 0;
  const totalNpr = unitNpr * quantity;
  const isBulk = product
    ? bulkForced || quantity >= (product.bulkThresholdQty || 5)
    : false;

  const supportPayload: SupportModalContext = product
    ? {
        productName: product.name,
        selectedWeight: activeTier?.label,
        selectedGrind,
        quantity,
        inquiryType: isBulk
          ? "bulk-beans"
          : hasTiers
            ? "general"
            : "machine-quote",
      }
    : {};

  const waHref = product
    ? buildWhatsAppLink(
        settings.whatsappNumber,
        `Hello ${settings.brandName} (${settings.companyName}), I would like ${
          isBulk ? "BULK / WHOLESALE rates" : "information / order details"
        } for: ${product.name}${activeTier ? ` (${activeTier.label})` : ""}${
          selectedGrind ? `, ${selectedGrind}` : ""
        }${quantity > 1 ? ` × ${quantity}` : ""}.`
      )
    : "#";

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key={product._id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#382317]/65 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#C2A584] bg-[#FAF4EB] text-[#2B1B14] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="sticky top-3 float-right z-20 mr-3 mt-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#D8C6AC] bg-white text-[#2B1B14] shadow-md transition hover:bg-[var(--theme-btn-surface)] hover:text-[var(--theme-ink-on-btn-surface)]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Image Spotlight */}
              <div
                className={`flex flex-col items-center justify-center p-6 sm:p-8 lg:col-span-5 ${
                  product.category === "machines"
                    ? "bg-gradient-to-b from-[#E8D5BF] to-[#F3E5D5] text-[#2B1B14]"
                    : isCapsules
                      ? "bg-[#092834] text-[#FAF4EC]"
                      : "bg-gradient-to-b from-[#F3E5D5] to-[#E8D5BF] text-[#2B1B14]"
                }`}
              >
                <span
                  className={`mb-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[10px] font-extrabold tracking-widest uppercase ${
                    isCapsules
                      ? "bg-[#FAF4EB] text-[#2B1B14]"
                      : "bg-[var(--theme-btn-surface)] text-[var(--theme-ink-on-btn-surface)]"
                  }`}
                >
                  {product.category === "machines" ? (
                    <Cpu className="h-3 w-3" />
                  ) : (
                    <Package className="h-3 w-3" />
                  )}
                  {product.badge || product.categoryLabel}
                </span>

                <div className="relative flex aspect-square w-full max-w-[270px] items-center justify-center">
                  <picture>
                    {product.imageAvifUrl && (
                      <source srcSet={product.imageAvifUrl} type="image/avif" />
                    )}
                    {product.imageWebpUrl && (
                      <source srcSet={product.imageWebpUrl} type="image/webp" />
                    )}
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      width={270}
                      height={270}
                      decoding="async"
                      className="h-full w-full rounded-2xl object-contain drop-shadow-[0_18px_24px_rgba(56,35,23,0.22)]"
                    />
                  </picture>
                </div>

                {product.warrantyText && (
                  <div
                    className={`mt-4 flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-semibold ${
                      isCapsules
                        ? "border-white/20 bg-black/25 text-[#FAF4EC]"
                        : "border-[#C2A584] bg-white text-[#2B1B14]"
                    }`}
                  >
                    <ShieldCheck
                      className={`h-4 w-4 shrink-0 ${
                        isCapsules ? "text-[#F3C98B]" : "text-[#7A4B2E]"
                      }`}
                    />
                    <span>{product.warrantyText}</span>
                  </div>
                )}
              </div>

              {/* Right Interactive Specs & Ordering Controls */}
              <div className="space-y-5 p-6 sm:p-8 lg:col-span-7">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.2em] text-[#8E5B37] uppercase">
                    {product.brand
                      ? `${product.brand}${product.modelNumber ? ` • ${product.modelNumber}` : ""}`
                      : product.origin}
                  </p>
                  <h2 className="font-editorial mt-1 text-2xl font-bold text-[#2B1B14] sm:text-3xl">
                    {product.name}
                  </h2>
                  {product.subtitle && (
                    <p className="mt-1 text-xs font-semibold text-[#6E4D3B]">
                      {product.subtitle}
                    </p>
                  )}
                  <p className="mt-3 text-sm leading-relaxed text-[#453024]">
                    {product.description}
                  </p>
                </div>

                {product.notes?.length > 0 && (
                  <div>
                    {product.category === "machines" && (
                      <p className="mb-1.5 text-[10px] font-bold tracking-[0.18em] text-[#8E5B37] uppercase">
                        Perfect For Making
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {product.notes.map((n) => (
                        <span
                          key={n}
                          className="rounded-full border border-[#D8C6AC] bg-white px-3 py-1 text-[11px] font-bold text-[#52392D]"
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {hasTiers && (
                  <div>
                    <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#2B1B14]">
                      <span className="uppercase tracking-wider">
                        {isCapsules ? "Select Pack Size" : "Select Weight"}
                      </span>
                      <span className="font-tabular text-[#8E5B37]">
                        SKU: {activeTier?.sku || product.slug}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {product.weightTiers.map((tier, idx) => {
                        const active = idx === selectedTierIdx;
                        return (
                          <button
                            key={tier.label}
                            type="button"
                            onClick={() => setSelectedTierIdx(idx)}
                            className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 transition ${
                              active
                                ? "border-[#2B1B14] bg-[#2B1B14] text-[#FAF5EE] shadow-md"
                                : "border-[#D8C6AC] bg-white text-[#2B1B14] hover:border-[#8E5B37]"
                            }`}
                          >
                            <span className="text-xs font-extrabold">{tier.label}</span>
                            <span
                              className={`font-tabular text-[11px] font-semibold ${
                                active ? "text-[#EDD1BD]" : "text-[#6E4D3B]"
                              }`}
                            >
                              {formatClientPrice(tier.priceNpr, currency, rates)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {product.grindOptions?.length > 1 && (
                  <div>
                    <span className="mb-1.5 block text-xs font-bold tracking-wider text-[#2B1B14] uppercase">
                      Grind Option
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {product.grindOptions.map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setSelectedGrind(g)}
                          className={`min-h-[36px] rounded-full border px-3.5 text-xs font-bold transition ${
                            selectedGrind === g
                              ? "border-[#2B1B14] bg-[#EDD1BD]/60 text-[#2B1B14]"
                              : "border-[#D8C6AC] bg-white text-[#52392D]"
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {product.machineSpecs?.length > 0 && (
                  <div className="divide-y divide-[#E4D7C5] rounded-2xl border border-[#DFCBB3] bg-white">
                    {product.machineSpecs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex flex-col justify-between gap-1 px-4 py-2.5 text-xs sm:flex-row sm:items-center"
                      >
                        <span className="font-semibold text-[#6E4D3B]">
                          {spec.label}
                        </span>
                        <span className="font-tabular font-bold text-[#2B1B14] sm:text-right">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFCBB3] bg-white p-4">
                  <div>
                    <p className="text-[10px] font-bold tracking-widest text-[#8E5B37] uppercase">
                      {product.pricePrefix
                        ? `Highest Model (${product.pricePrefix})`
                        : quantity > 1
                          ? `Total (${quantity} units)`
                          : "Price"}
                    </p>
                    <p className="font-tabular text-2xl font-extrabold text-[#2B1B14]">
                      {product.pricePrefix ? `${product.pricePrefix} ` : ""}
                      {formatClientPrice(totalNpr, currency, rates)}
                    </p>
                    <p className="font-tabular text-xs font-semibold text-[#6E4D3B]">
                      {product.pricePrefix ? `${product.pricePrefix} ` : ""}
                      {formatClientNepaliSymbol(totalNpr)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBulkForced(false);
                        setQuantity((q) => Math.max(1, q - 1));
                      }}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8C6AC] bg-[#FAF5EE] text-[#2B1B14]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="font-tabular min-w-[2rem] text-center text-sm font-extrabold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8C6AC] bg-[#FAF5EE] text-[#2B1B14]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {product.priceNote && (
                  <div className="rounded-2xl border border-[#C89B54]/60 bg-[#FFF8EB] p-3.5 text-xs leading-relaxed text-[#2B1B14]">
                    <strong className="block text-[#8E5B37] uppercase">
                      Multiple Commercial Budget Tiers Available
                    </strong>
                    <p className="mt-1">
                      {product.priceNote}. The price shown above reflects the highest-capacity
                      flagship configuration; contact us for lower-budget machine quotes tailored
                      to your café or office setup.
                    </p>
                  </div>
                )}

                {hasTiers &&
                  (isBulk ? (
                    <div className="rounded-2xl border border-[#C89B54] bg-[#FFF8EB] p-3.5 text-xs text-[#2B1B14]">
                      <strong className="block text-[#8E5B37] uppercase">
                        Wholesale / Bulk Trade Unlocked
                      </strong>
                      <p className="mt-1">
                        {product.bulkMessage ||
                          "Request commercial & HoReCa wholesale NPR pricing below."}
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setBulkForced(true);
                        setQuantity((q) => Math.max(q, product.bulkThresholdQty || 5));
                      }}
                      className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#8E5B37] bg-white px-3 text-xs font-bold text-[#754829] hover:bg-[#FAF5EE]"
                    >
                      <Building2 className="h-4 w-4" />
                      Need Bulk / Wholesale Quantity? Click Here
                    </button>
                  ))}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSupport(supportPayload);
                    }}
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--theme-btn-surface)] px-6 text-xs font-extrabold tracking-wider text-[var(--theme-ink-on-btn-surface)] uppercase shadow-md transition hover:bg-[var(--theme-btn-surface-hover)]"
                  >
                    Order / Request Quote
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Order via WhatsApp"
                    aria-label="Order via WhatsApp"
                    className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full border border-[#25D366]/40 bg-white shadow-sm transition hover:scale-105"
                  >
                    <WhatsAppLogo className="h-8 w-8" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
