"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Package,
  Cpu,
  RefreshCw,
  ArrowUpRight,
  Eye,
  ChevronLeft,
  ChevronRight,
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

interface ProductCatalogProps {
  products: ProductDTO[];
  settings: SiteSettingsDTO;
  rates: RatesDTO;
  currency: SupportedCurrency;
  onCurrencyChange: (next: SupportedCurrency) => void;
  onOpenSupport: (context: SupportModalContext) => void;
  externalSelectedProduct?: ProductDTO | null;
  onClearExternalProduct?: () => void;
}

const CURRENCIES: SupportedCurrency[] = ["NPR", "USD", "EUR", "INR"];
const CARDS_PER_PAGE = 4;

function PaginationBar({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}) {
  if (totalItems <= CARDS_PER_PAGE) return null;

  const startItem = (currentPage - 1) * CARDS_PER_PAGE + 1;
  const endItem = Math.min(totalItems, currentPage * CARDS_PER_PAGE);

  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[var(--theme-border)] pt-5 sm:flex-row">
      <p className="text-xs font-semibold text-[var(--theme-ink-secondary)]">
        Showing <span className="font-tabular font-bold">{startItem}–{endItem}</span> of{" "}
        <span className="font-tabular font-bold">{totalItems}</span> items
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] px-3.5 text-xs font-bold text-[var(--theme-card-ink)] transition hover:border-[var(--theme-accent)] disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>

        {Array.from({ length: totalPages }).map((_, idx) => {
          const page = idx + 1;
          const active = page === currentPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-label={`Page ${page}`}
              className={`font-tabular flex h-9 w-9 items-center justify-center rounded-full border text-xs font-extrabold transition ${
                active
                  ? "border-[var(--theme-accent)] bg-[var(--theme-accent)] text-[var(--theme-ink-on-accent)]"
                  : "border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] text-[var(--theme-card-ink)] hover:border-[var(--theme-accent)]"
              }`}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] px-3.5 text-xs font-bold text-[var(--theme-card-ink)] transition hover:border-[var(--theme-accent)] disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function CompactProductCard({
  product,
  currency,
  rates,
  isDarkTheme = false,
  delayMs = 0,
  onSelect,
}: {
  product: ProductDTO;
  currency: SupportedCurrency;
  rates: RatesDTO;
  isDarkTheme?: boolean;
  delayMs?: number;
  onSelect: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const hasTiers = product.weightTiers && product.weightTiers.length > 0;
  const startingPriceNpr = hasTiers
    ? Math.min(...product.weightTiers.map((t) => t.priceNpr))
    : product.effectivePriceNpr;

  const isCapsules = product.category === "capsules";

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onPointerMove={handlePointerMove}
      initial={
        prefersReducedMotion ? false : { opacity: 0, y: 26, scale: 0.96 }
      }
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.44,
        delay: prefersReducedMotion ? 0 : Math.min(delayMs, 120) / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.975 }}
      className={`ld-spotlight-card group flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border p-3.5 text-left transition-colors duration-300 sm:p-4 ${
        isDarkTheme
          ? "border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] text-[var(--theme-card-ink)] shadow-[0_10px_28px_rgba(25,13,7,0.20)] hover:border-[var(--theme-accent)] hover:shadow-[0_16px_36px_rgba(25,13,7,0.28)]"
          : "border-[var(--theme-card-border)] bg-[var(--theme-bg-card)] text-[var(--theme-card-ink)] shadow-[0_8px_22px_rgba(25,13,7,0.18)] hover:border-[var(--theme-accent)] hover:shadow-[0_14px_32px_rgba(25,13,7,0.25)]"
      }`}
    >
      <div className="relative z-10 w-full">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--theme-btn-surface)] px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-[var(--theme-ink-on-btn-surface)] uppercase">
            {product.category === "machines" ? (
              <Cpu className="h-2.5 w-2.5" />
            ) : (
              <Package className="h-2.5 w-2.5" />
            )}
            {product.badge || product.categoryLabel}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--theme-bg-card-alt)] px-2 py-0.5 text-[9px] font-bold text-[var(--theme-card-ink-secondary)]">
            <Eye className="h-2.5 w-2.5" />
            Quick View
          </span>
        </div>

        <div
          className={`relative mx-auto flex h-36 w-full items-center justify-center overflow-hidden rounded-xl sm:h-40 ${
            isCapsules
              ? "bg-[#092834] p-1"
              : isDarkTheme
                ? "bg-gradient-to-b from-[#FAF0E4] to-[var(--theme-bg-card-alt)] p-3"
                : "bg-gradient-to-b from-[#FAF0E4] to-[var(--theme-bg-card-alt)] p-3"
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
              width={280}
              height={220}
              loading="eager"
              decoding="async"
              className="max-h-full max-w-full rounded-lg object-contain drop-shadow-[0_10px_14px_rgba(40,22,12,0.20)] transition-transform duration-300 group-hover:scale-105"
            />
          </picture>
        </div>

        {(product.category === "machines" || product.brand) && (
          <p className="mt-3 text-[10px] font-extrabold tracking-[0.2em] text-[var(--theme-card-ink-accent)] uppercase">
            {product.brand || "LD Coffee Works"}
            {product.modelNumber ? ` • ${product.modelNumber}` : ""}
          </p>
        )}
        <h3
          className={`font-editorial line-clamp-2 text-lg font-bold leading-snug text-[var(--theme-card-ink)] sm:text-xl ${
            product.category === "machines" || product.brand ? "mt-1" : "mt-3"
          }`}
        >
          {product.name}
        </h3>
        <p className="mt-1 line-clamp-1 text-[11px] font-medium text-[var(--theme-card-ink-secondary)]">
          {hasTiers
            ? product.weightTiers.map((t) => t.label).join(" • ")
            : product.subtitle || product.origin}
        </p>
      </div>

      <div className="relative z-10 mt-3 flex w-full items-end justify-between gap-2 border-t border-[var(--theme-card-border)] pt-2.5">
        <div className="min-w-0">
          <p className="text-[9px] font-bold text-[var(--theme-card-ink-accent)] uppercase">
            {product.pricePrefix
              ? "Highest Configuration"
              : isCapsules
                ? "15 Pcs Pack"
                : hasTiers
                  ? "Starting from"
                  : "Commercial Price"}
          </p>
          <p className="font-tabular text-base font-extrabold text-[var(--theme-card-ink)]">
            {product.pricePrefix ? `${product.pricePrefix} ` : ""}
            {formatClientPrice(startingPriceNpr, currency, rates)}
          </p>
          {currency === "NPR" && (
            <p className="font-tabular text-[10px] font-semibold text-[var(--theme-card-ink-secondary)]">
              {product.pricePrefix ? `${product.pricePrefix} ` : ""}
              {formatClientNepaliSymbol(startingPriceNpr)}
            </p>
          )}
          {product.priceNote && (
            <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug font-medium text-[var(--theme-card-ink-accent)]">
              {product.priceNote}
            </p>
          )}
        </div>

        <span className="delta-cta-btn inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[var(--theme-btn-surface)] px-3 text-[10px] font-extrabold text-[var(--theme-ink-on-btn-surface)] uppercase group-hover:bg-[var(--theme-btn-surface-hover)]">
          Details
          <ArrowUpRight className="h-3 w-3" />
        </span>
      </div>
    </motion.button>
  );
}

function ResponsiveProductTrack({
  items,
  currency,
  rates,
  isDarkTheme = false,
  onSelectProduct,
}: {
  items: ProductDTO[];
  currency: SupportedCurrency;
  rates: RatesDTO;
  isDarkTheme?: boolean;
  onSelectProduct: (product: ProductDTO) => void;
}) {
  const desktopGridClass =
    items.length === 1
      ? "sm:mx-auto sm:max-w-sm sm:grid-cols-1"
      : items.length === 2
        ? "sm:mx-auto sm:max-w-2xl sm:grid-cols-2"
        : items.length === 3
          ? "sm:grid-cols-2 lg:grid-cols-3"
          : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div>
      {items.length > 1 && (
        <p className="mb-3 flex items-center justify-end gap-1.5 text-[11px] font-bold tracking-[0.16em] text-[var(--theme-ink-accent)] uppercase sm:hidden">
          <ChevronLeft className="h-3.5 w-3.5 animate-pulse" />
          Swipe cards
          <ChevronRight className="h-3.5 w-3.5 animate-swipe-nudge" />
        </p>
      )}
      <div
        className={`-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 ${desktopGridClass}`}
      >
        {items.map((product, idx) => (
          <div
            key={product._id}
            className={`${
              items.length === 1
                ? "mx-auto w-full max-w-sm"
                : "w-[78vw] max-w-[300px] shrink-0 snap-center"
            } sm:w-auto sm:max-w-none sm:shrink`}
          >
            <CompactProductCard
              product={product}
              currency={currency}
              rates={rates}
              isDarkTheme={isDarkTheme}
              delayMs={idx * 75}
              onSelect={() => onSelectProduct(product)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductCatalog({
  products,
  settings,
  rates,
  currency,
  onCurrencyChange,
  onOpenSupport,
  externalSelectedProduct,
  onClearExternalProduct,
}: ProductCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<ProductDTO | null>(null);
  const [beansPage, setBeansPage] = useState(1);
  const [machinesPage, setMachinesPage] = useState(1);
  const beansSectionRef = useRef<HTMLElement | null>(null);
  const machinesSectionRef = useRef<HTMLElement | null>(null);

  const activeModalProduct = externalSelectedProduct ?? selectedProduct;

  const closeModal = () => {
    setSelectedProduct(null);
    onClearExternalProduct?.();
  };

  useEffect(() => {
    setBeansPage(1);
    setMachinesPage(1);
  }, [activeCategory, products]);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      if (!map.has(p.category)) {
        map.set(p.category, p.categoryLabel || p.category);
      }
    }
    return Array.from(map.entries()).map(([slug, label]) => ({ slug, label }));
  }, [products]);

  const beanAndCapsuleProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          (p.category === "beans" || p.category === "capsules") &&
          (activeCategory === "all" || activeCategory === p.category)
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
          p.category !== "capsules" &&
          p.category !== "machines" &&
          (activeCategory === "all" || activeCategory === p.category)
      ),
    [products, activeCategory]
  );

  const totalBeanPages = Math.max(
    1,
    Math.ceil(beanAndCapsuleProducts.length / CARDS_PER_PAGE)
  );
  const safeBeansPage = Math.min(beansPage, totalBeanPages);
  const visibleBeans = beanAndCapsuleProducts.slice(
    (safeBeansPage - 1) * CARDS_PER_PAGE,
    safeBeansPage * CARDS_PER_PAGE
  );

  const totalMachinePages = Math.max(
    1,
    Math.ceil(machineProducts.length / CARDS_PER_PAGE)
  );
  const safeMachinesPage = Math.min(machinesPage, totalMachinePages);
  const visibleMachines = machineProducts.slice(
    (safeMachinesPage - 1) * CARDS_PER_PAGE,
    safeMachinesPage * CARDS_PER_PAGE
  );

  return (
    <div className="bg-[var(--theme-bg-canvas)] text-[var(--theme-ink)]">
      {/* Filter & Currency Ribbon */}
      <section className="border-y border-[var(--theme-border)] bg-[var(--theme-bg-latte)] py-3.5">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`min-h-[38px] rounded-full px-4 text-xs font-bold tracking-wider uppercase transition ${
                activeCategory === "all"
                  ? "bg-[var(--theme-accent)] text-[var(--theme-ink-on-accent)] shadow-sm"
                  : "border border-[var(--theme-border-strong)] bg-[#482D1E]/75 text-[var(--theme-ink)] hover:border-[var(--theme-accent)]"
              }`}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`min-h-[38px] rounded-full px-4 text-xs font-bold tracking-wider uppercase transition ${
                  activeCategory === cat.slug
                    ? "bg-[var(--theme-accent)] text-[var(--theme-ink-on-accent)] shadow-sm"
                    : "border border-[var(--theme-border-strong)] bg-[#482D1E]/75 text-[var(--theme-ink)] hover:border-[var(--theme-accent)]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--theme-ink-secondary)]">
              <RefreshCw className="h-3.5 w-3.5 text-[var(--theme-ink-accent)]" />
              1 USD = NPR {rates.USD}
            </span>
            <div className="flex rounded-full border border-[var(--theme-border-strong)] bg-[#482D1E]/75 p-1">
              {CURRENCIES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`min-h-[30px] rounded-full px-3 text-xs font-extrabold transition ${
                    currency === code
                      ? "bg-[var(--theme-accent)] text-[var(--theme-ink-on-accent)]"
                      : "text-[var(--theme-ink-secondary)] hover:text-[var(--theme-ink)]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Coffee Bean Packets & Capsules */}
      {beanAndCapsuleProducts.length > 0 && (
        <section
          id="beans"
          ref={beansSectionRef}
          className="relative flex min-h-[100svh] flex-col justify-center overflow-x-clip py-16 sm:py-20"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div
              data-reveal="up"
              className="flex flex-col justify-between gap-3 md:flex-row md:items-end"
            >
              <div>
                <p className="text-xs font-bold tracking-[0.22em] text-[var(--theme-ink-accent)] uppercase">
                  Click Any Card For Pack Sizes &amp; Wholesale
                </p>
                <h2 className="font-editorial mt-1 text-3xl font-bold text-[var(--theme-ink)] sm:text-4xl lg:text-5xl">
                  Coffee Beans &amp; Capsules
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-[var(--theme-ink-secondary)] sm:text-sm">
                250g, 500g, 1kg Golden Yak &amp; Happy Day Commercial Beans plus
                15-piece aluminium coffee capsules (NPR 1,000)—tap any card to
                customize &amp; order.
              </p>
            </div>
          </div>

          <div
            className={`mx-auto mt-8 w-full px-4 sm:px-6 lg:px-8 ${
              visibleBeans.length >= 4 ? "max-w-7xl" : "max-w-5xl"
            }`}
          >
            <ResponsiveProductTrack
              items={visibleBeans}
              currency={currency}
              rates={rates}
              onSelectProduct={setSelectedProduct}
            />

            <PaginationBar
              currentPage={safeBeansPage}
              totalPages={totalBeanPages}
              totalItems={beanAndCapsuleProducts.length}
              onPageChange={(page) => {
                setBeansPage(page);
                beansSectionRef.current?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </div>
        </section>
      )}

      {/* Commercial Coffee Machines */}
      {machineProducts.length > 0 && (
        <section
          id="machines"
          ref={machinesSectionRef}
          className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden border-t border-[var(--theme-border)] bg-[var(--theme-bg-latte)] py-16 text-[var(--theme-ink)] sm:py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_10%,rgba(122,75,46,0.08),transparent_48%)]"
          />

          <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div
              data-reveal="up"
              className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end"
            >
              <div>
                <p className="text-xs font-bold tracking-[0.22em] text-[var(--theme-ink-accent)] uppercase">
                  Click Any Card For Full Specs &amp; Warranty
                </p>
                <h2 className="font-editorial mt-1 text-3xl font-bold text-[var(--theme-ink)] sm:text-4xl lg:text-5xl">
                  Commercial Coffee Machines
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-[var(--theme-ink-secondary)] sm:text-sm">
                Authorized commercial &amp; home equipment featuring{" "}
                <strong className="text-[var(--theme-ink)]">La San Marco</strong>,{" "}
                <strong className="text-[var(--theme-ink)]">La Cimbali</strong>, and{" "}
                <strong className="text-[var(--theme-ink)]">LD Coffee Works</strong>{" "}
                systems built for Nepal cafés, hotels, offices, and homes.
              </p>
            </div>

            <div
              className={`mx-auto ${
                visibleMachines.length >= 4 ? "max-w-7xl" : "max-w-5xl"
              }`}
            >
              <ResponsiveProductTrack
                items={visibleMachines}
                currency={currency}
                rates={rates}
                isDarkTheme
                onSelectProduct={setSelectedProduct}
              />

              <PaginationBar
                currentPage={safeMachinesPage}
                totalPages={totalMachinePages}
                totalItems={machineProducts.length}
                onPageChange={(page) => {
                  setMachinesPage(page);
                  machinesSectionRef.current?.scrollIntoView({ behavior: "smooth" });
                }}
              />
            </div>
          </div>
        </section>
      )}

      {/* Custom Admin-Added Categories */}
      {customProducts.length > 0 && (
        <section className="overflow-x-clip border-t border-[var(--theme-border)] bg-[var(--theme-bg-canvas)] py-12">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-editorial mb-6 text-3xl font-bold text-[var(--theme-ink)]">
              Specialty Offerings
            </h2>
            <ResponsiveProductTrack
              items={customProducts}
              currency={currency}
              rates={rates}
              onSelectProduct={setSelectedProduct}
            />
          </div>
        </section>
      )}

      <ProductDetailModal
        product={activeModalProduct}
        onClose={closeModal}
        currency={currency}
        rates={rates}
        settings={settings}
        onOpenSupport={onOpenSupport}
      />
    </div>
  );
}
