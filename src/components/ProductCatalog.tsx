"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import {
  Package,
  Cpu,
  RefreshCw,
  ArrowUpRight,
  Sparkles,
  Eye,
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
import { ProductDetailModal } from "@/components/ProductDetailModal";

gsap.registerPlugin(ScrollTrigger);

interface ProductCatalogProps {
  products: ProductDTO[];
  settings: SiteSettingsDTO;
  rates: RatesDTO;
  currency: SupportedCurrency;
  onCurrencyChange: (next: SupportedCurrency) => void;
  onOpenSupport: (context: SupportModalContext) => void;
}

const CURRENCIES: SupportedCurrency[] = ["NPR", "USD", "EUR", "INR"];

function CompactProductCard({
  product,
  currency,
  rates,
  isDarkTheme = false,
  onSelect,
}: {
  product: ProductDTO;
  currency: SupportedCurrency;
  rates: RatesDTO;
  isDarkTheme?: boolean;
  onSelect: () => void;
}) {
  const isBeans = product.weightTiers && product.weightTiers.length > 0;
  const startingPriceNpr = isBeans
    ? Math.min(...product.weightTiers.map((t) => t.priceNpr))
    : product.effectivePriceNpr;

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.98 }}
      className={`catalog-card-reveal group flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border p-4 text-left transition-all duration-300 ${
        isDarkTheme
          ? "border-[#EDD1BD]/20 bg-[#35221A] text-[#FAF4EC] shadow-[0_14px_38px_rgba(20,10,6,0.3)] hover:border-[#EDD1BD]/60"
          : "border-[#DFCEB9] bg-white text-[#2B1B14] shadow-[0_10px_30px_rgba(43,27,20,0.06)] hover:border-[#8E5B37] hover:shadow-[0_18px_42px_rgba(43,27,20,0.12)]"
      }`}
    >
      <div className="w-full">
        {/* Compact Badge Row */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
              isDarkTheme
                ? "bg-[#EDD1BD] text-[#2B1B14]"
                : "bg-[#2B1B14] text-[#EDD1BD]"
            }`}
          >
            {product.category === "machines" ? (
              <Cpu className="h-3 w-3" />
            ) : (
              <Package className="h-3 w-3" />
            )}
            {product.badge || product.categoryLabel}
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
              isDarkTheme
                ? "bg-white/10 text-[#EDD1BD]"
                : "bg-[#F5EDE1] text-[#6E4D3B]"
            }`}
          >
            <Eye className="h-3 w-3" />
            Quick View
          </span>
        </div>

        {/* Small Crisp Image Container */}
        <div
          className={`relative mx-auto flex h-40 w-full items-center justify-center rounded-2xl p-3 sm:h-44 ${
            isDarkTheme
              ? "bg-gradient-to-b from-[#442C22] to-[#2B1B14]"
              : "bg-gradient-to-b from-[#FAF5EE] to-[#EFE5D5]"
          }`}
        >
          <picture className="flex h-full w-full items-center justify-center">
            {product.imageAvifUrl && (
              <source srcSet={product.imageAvifUrl} type="image/avif" />
            )}
            {product.imageWebpUrl && (
              <source srcSet={product.imageWebpUrl} type="image/webp" />
            )}
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              className="max-h-full max-w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.22)] transition-transform duration-500 group-hover:scale-108"
            />
          </picture>
        </div>

        {/* Compact Title & Subtitle */}
        <h3 className="font-editorial mt-3.5 line-clamp-2 text-xl font-bold leading-snug">
          {product.name}
        </h3>
        <p
          className={`mt-1 line-clamp-1 text-xs font-medium ${
            isDarkTheme ? "text-[#E3C1AD]/80" : "text-[#6E4D3B]"
          }`}
        >
          {isBeans
            ? product.weightTiers.map((t) => t.label).join(" • ")
            : product.subtitle || product.origin}
        </p>
      </div>

      {/* Price & Pop-up Trigger Footer */}
      <div
        className={`mt-4 flex w-full items-end justify-between border-t pt-3 ${
          isDarkTheme ? "border-white/10" : "border-[#EDE2D2]"
        }`}
      >
        <div>
          <p
            className={`text-[10px] font-bold uppercase ${
              isDarkTheme ? "text-[#E3C1AD]" : "text-[#8E5B37]"
            }`}
          >
            {isBeans ? "Starting from" : "Commercial Price"}
          </p>
          <p className="font-tabular text-lg font-extrabold">
            {formatClientPrice(startingPriceNpr, currency, rates)}
          </p>
          {currency === "NPR" && (
            <p
              className={`font-tabular text-[11px] font-semibold ${
                isDarkTheme ? "text-[#E3C1AD]/75" : "text-[#6E4D3B]"
              }`}
            >
              {formatClientNepaliSymbol(startingPriceNpr)}
            </p>
          )}
        </div>

        <span
          className={`inline-flex h-9 items-center gap-1 rounded-full px-3 text-[11px] font-extrabold uppercase transition ${
            isDarkTheme
              ? "bg-[#EDD1BD] text-[#2B1B14] group-hover:bg-white"
              : "bg-[#2B1B14] text-[#FAF5EE] group-hover:bg-[#8E5B37]"
          }`}
        >
          Details
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </motion.button>
  );
}

export function ProductCatalog({
  products,
  settings,
  rates,
  currency,
  onCurrencyChange,
  onOpenSupport,
}: ProductCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<ProductDTO | null>(null);
  const catalogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.batch(".catalog-card-reveal", {
        once: true,
        start: "top 92%",
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.08,
              ease: "power2.out",
              clearProps: "opacity,transform",
            }
          );
        },
      });
    }, catalogRef);
    return () => ctx.revert();
  }, [activeCategory]);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      if (!map.has(p.category)) {
        map.set(p.category, p.categoryLabel || p.category);
      }
    }
    return Array.from(map.entries()).map(([slug, label]) => ({ slug, label }));
  }, [products]);

  const beanProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.category === "beans" &&
          (activeCategory === "all" || activeCategory === "beans")
      ),
    [products, activeCategory]
  );

  const machineProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.category === "machines" &&
          (activeCategory === "all" || activeCategory === "machines")
      ),
    [products, activeCategory]
  );

  const customProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.category !== "beans" &&
          p.category !== "machines" &&
          (activeCategory === "all" || activeCategory === p.category)
      ),
    [products, activeCategory]
  );

  return (
    <div ref={catalogRef} className="bg-[#F8F3EB] text-[#2B1B14]">
      {/* Filter & Currency Ribbon */}
      <section className="border-y border-[#E2D3BE] bg-[#F2E9DB] py-4">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`min-h-[40px] rounded-full px-4 text-xs font-bold tracking-wider uppercase transition ${
                activeCategory === "all"
                  ? "bg-[#2B1B14] text-[#FAF5EE] shadow-sm"
                  : "border border-[#D5C2AA] bg-white text-[#2B1B14]"
              }`}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`min-h-[40px] rounded-full px-4 text-xs font-bold tracking-wider uppercase transition ${
                  activeCategory === cat.slug
                    ? "bg-[#2B1B14] text-[#FAF5EE] shadow-sm"
                    : "border border-[#D5C2AA] bg-white text-[#2B1B14]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#6E4D3B]">
              <RefreshCw className="h-3.5 w-3.5 text-[#8E5B37]" />
              1 USD = NPR {rates.USD}
            </span>
            <div className="flex rounded-full border border-[#D5C2AA] bg-white p-1">
              {CURRENCIES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`min-h-[32px] rounded-full px-3 text-xs font-extrabold transition ${
                    currency === code
                      ? "bg-[#2B1B14] text-[#EDD1BD]"
                      : "text-[#52392D]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Compact Coffee Bean Cards */}
      {beanProducts.length > 0 && (
        <section id="beans" className="py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold tracking-[0.22em] text-[#8E5B37] uppercase">
                  Click Any Card For Weight &amp; Wholesale Popup
                </p>
                <h2 className="font-editorial mt-1.5 text-3xl font-bold text-[#2B1B14] sm:text-5xl">
                  Coffee Bean Packets
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-[#52392D] sm:text-sm">
                250g, 500g, 1kg packets &amp; HoReCa bulk supply—tap any product
                card to view full notes, grind options, and wholesale rates.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {beanProducts.map((product) => (
                <CompactProductCard
                  key={product._id}
                  product={product}
                  currency={currency}
                  rates={rates}
                  onSelect={() => setSelectedProduct(product)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Compact Commercial Machines (Delta Warm Cocoa Theme #2B1B14) */}
      {machineProducts.length > 0 && (
        <section
          id="machines"
          className="bg-[#2B1B14] py-14 text-[#EDD1BD] sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold tracking-[0.22em] text-[#E3C1AD] uppercase">
                  Click Any Card For Full Specs &amp; Warranty Popup
                </p>
                <h2 className="font-editorial mt-1.5 text-3xl font-bold text-[#EDD1BD] sm:text-5xl">
                  Commercial Coffee Machines
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-[#E3C1AD]/85 sm:text-sm">
                Industrial brewing systems engineered for Nepal hotels, offices,
                and retail partners—tap any card to inspect full specifications.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {machineProducts.map((product) => (
                <CompactProductCard
                  key={product._id}
                  product={product}
                  currency={currency}
                  rates={rates}
                  isDarkTheme
                  onSelect={() => setSelectedProduct(product)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Custom Admin-Added Categories */}
      {customProducts.length > 0 && (
        <section className="border-t border-[#E2D3BE] bg-[#F8F3EB] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-editorial mb-8 text-3xl font-bold text-[#2B1B14]">
              Specialty Offerings
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {customProducts.map((product) => (
                <CompactProductCard
                  key={product._id}
                  product={product}
                  currency={currency}
                  rates={rates}
                  onSelect={() => setSelectedProduct(product)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Wholesale & HoReCa Commercial Banner */}
      <section
        id="wholesale"
        className="border-t border-[#E2D3BE] bg-[#F2E9DB] py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#EDD1BD]/25 bg-[#35221A] p-7 text-[#EDD1BD] shadow-xl sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDD1BD]/15 px-3 py-1 text-[11px] font-bold tracking-widest text-[#EDD1BD] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                B2B Supply ({settings.bulkDefaultMinKg}kg+ Wholesale)
              </span>
              <h2 className="font-editorial mt-3 text-3xl font-bold text-[#FAF4EC] sm:text-4xl">
                {settings.bulkBannerTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#E3C1AD]/90">
                {settings.bulkBannerDescription}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenSupport({
                  inquiryType: "bulk-beans",
                  prefillMessage: `Hello ${settings.companyName}, we are inquiring about wholesale coffee bean supply (${settings.bulkDefaultMinKg}kg+) / commercial machine deployment.`,
                })
              }
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-[#EDD1BD] px-6 text-xs font-extrabold tracking-wider text-[#2B1B14] uppercase transition hover:bg-white"
            >
              Contact Support
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Product Pop-up Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        currency={currency}
        rates={rates}
        settings={settings}
        onOpenSupport={onOpenSupport}
      />
    </div>
  );
}
