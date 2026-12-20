"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, Eye, Sparkles } from "lucide-react";
import type {
  ProductDTO,
  RatesDTO,
  SiteSettingsDTO,
  SupportedCurrency,
} from "@/types/coffee";
import {
  formatClientNepaliSymbol,
  formatClientPrice,
} from "@/lib/format-currency";
import { HeroVideoBackground } from "@/components/HeroVideoBackground";

interface HeroSectionProps {
  settings: SiteSettingsDTO;
  products: ProductDTO[];
  rates: RatesDTO;
  currency: SupportedCurrency;
  onSelectProduct: (product: ProductDTO) => void;
}

const HERO_CHAPTER_PREVIEWS = [
  {
    step: "01",
    label: "Origin & Craft",
    href: "#journey",
    image: "/media/thumb-journey-harvest.webp",
  },
  {
    step: "02",
    label: "Coffee Beans & Capsules",
    href: "#beans",
    image: "/media/thumb-golden-yak-beans.webp",
  },
  {
    step: "03",
    label: "Commercial Machines",
    href: "#machines",
    image: "/media/thumb-ld-multi-brew.webp",
  },
];

export function HeroSection({
  settings,
  products,
  rates,
  currency,
  onSelectProduct,
}: HeroSectionProps) {
  const craftSectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const slideshowProducts = useMemo(() => {
    const seen = new Set<string>();
    const unique: ProductDTO[] = [];
    for (const item of products) {
      if (!seen.has(item.imageUrl)) {
        seen.add(item.imageUrl);
        unique.push(item);
      }
    }
    return unique.length > 0 ? unique : products;
  }, [products]);

  const [activeSlide, setActiveSlide] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const safeIndex =
    slideshowProducts.length > 0 ? activeSlide % slideshowProducts.length : 0;
  const currentProduct = slideshowProducts[safeIndex] ?? null;

  useEffect(() => {
    const node = craftSectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.02 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !isInView || slideshowProducts.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slideshowProducts.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isInView, slideshowProducts.length, activeSlide]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springMouseX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const springMouseY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const { scrollYProgress } = useScroll({
    target: craftSectionRef,
    offset: ["start end", "end start"],
  });
  const scrollParallaxY = useTransform(scrollYProgress, [0, 0.5, 1], [34, 0, -34]);
  const scrollScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.91, 1.03, 0.94]);
  const scrollRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-2.5, 0, 2.5]);

  const handleParallaxMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx * 14);
    mouseY.set(ny * 10);
  };

  const resetParallax = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleStageTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleStageTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || slideshowProducts.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 36) return;
    if (dx < 0) {
      setActiveSlide((prev) => (prev + 1) % slideshowProducts.length);
    } else {
      setActiveSlide(
        (prev) => (prev - 1 + slideshowProducts.length) % slideshowProducts.length
      );
    }
  };

  const currentHasTiers =
    Boolean(currentProduct?.weightTiers && currentProduct.weightTiers.length > 0);
  const currentPriceNpr = currentProduct
    ? currentHasTiers
      ? Math.min(...currentProduct.weightTiers.map((t) => t.priceNpr))
      : currentProduct.effectivePriceNpr
    : 0;

  return (
    <div id="top">
      {/* FULL-SCREEN LOOPING VIDEO HERO — Clear, Unobscured Video */}
      <section className="delta-hero-section relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-[#42281A] pt-24 pb-7 text-[#FFFBF5] sm:pb-12">
        <div className="pointer-events-none absolute inset-0">
          <HeroVideoBackground
            src="/media/hero-coffee-loop.mp4"
            mobileSrc="/media/hero-coffee-loop-mobile.mp4"
            poster="/media/hero-poster.jpg"
          />
        </div>

        {/* Minimal warm-brown bottom-only legibility gradient so the hero video remains bright and crystal clear */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#3F2619]/84 via-[#4E3121]/36 to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div
              style={{ "--hero-delay": "0ms" } as React.CSSProperties}
              className="hero-delta-reveal mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#FAF4EB]/45 bg-[#4B2E1E]/68 px-3.5 py-1 text-[10px] font-bold tracking-[0.2em] text-[#FFFBF5] uppercase backdrop-blur-sm sm:text-[11px]"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F5D6B8]" />
              {settings.heroEyebrow}
            </div>

            <div className="overflow-hidden">
              <h1
                style={{ "--hero-delay": "90ms" } as React.CSSProperties}
                className="hero-editorial-mask font-editorial text-3xl leading-[0.98] font-bold tracking-tight text-[#FFFBF5] drop-shadow-[0_4px_24px_rgba(40,22,12,0.75)] sm:text-5xl lg:text-[4.25rem]"
              >
                {settings.heroTitle}
              </h1>
            </div>

            <p
              style={{ "--hero-delay": "180ms" } as React.CSSProperties}
              className="hero-delta-reveal mt-3.5 max-w-lg text-sm leading-relaxed text-[#FFFBF5]/95 drop-shadow-[0_2px_12px_rgba(40,22,12,0.8)] sm:text-base"
            >
              {settings.heroSubtitle}
            </p>

            <div
              style={{ "--hero-delay": "250ms" } as React.CSSProperties}
              className="hero-delta-reveal mt-6 flex flex-wrap items-center gap-3"
            >
              <a
                href="#beans"
                className="delta-cta-btn inline-flex min-h-[46px] items-center rounded-full bg-[var(--theme-bg-card)] px-6 text-xs font-extrabold tracking-wider text-[var(--theme-card-ink)] uppercase shadow-xl hover:bg-white"
              >
                Explore Catalog
              </a>
            </div>
          </div>

          {/* Compact Bottom Chapter Strip (01 / 02 / 03) */}
          <div
            style={{ "--hero-delay": "330ms" } as React.CSSProperties}
            className="hero-delta-reveal mt-7 grid grid-cols-1 gap-2.5 border-t border-white/25 pt-4 sm:grid-cols-3"
          >
            {HERO_CHAPTER_PREVIEWS.map((chapter) => (
              <a
                key={chapter.step}
                href={chapter.href}
                className="group flex items-center gap-3 rounded-xl border border-[var(--theme-card-border)] bg-[var(--theme-bg-card)]/95 p-2 text-[var(--theme-card-ink)] shadow-lg backdrop-blur-sm transition-all duration-200 hover:border-[var(--theme-accent)] hover:bg-white active:scale-[0.98]"
              >
                <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-[var(--theme-card-border)] bg-[var(--theme-bg-card-alt)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={chapter.image}
                    alt={chapter.label}
                    width={56}
                    height={44}
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="font-tabular block text-[10px] font-bold tracking-widest text-[var(--theme-card-ink-accent)]">
                    {chapter.step}
                  </span>
                  <span className="block truncate text-xs font-bold text-[var(--theme-card-ink)]">
                    {chapter.label}
                  </span>
                </div>
                <ArrowRight className="mr-1 h-3.5 w-3.5 shrink-0 text-[var(--theme-card-ink-accent)] transition-transform duration-200 group-hover:translate-x-1 sm:animate-none animate-swipe-nudge" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2 (RIGHT AFTER HERO): SYNCHRONIZED MULTI-PRODUCT SLIDESHOW & DETAILS */}
      <section
        id="craft-cup"
        ref={craftSectionRef}
        onPointerMove={handleParallaxMove}
        onPointerLeave={resetParallax}
        className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden border-t border-[var(--theme-border)] bg-gradient-to-b from-[var(--theme-bg-latte)] via-[var(--theme-bg-canvas)] to-[var(--theme-bg-latte)] pt-16 pb-10 text-[var(--theme-ink)] sm:pt-24 sm:pb-16 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(234,193,142,0.12),transparent_48%),radial-gradient(circle_at_82%_80%,rgba(244,230,214,0.08),transparent_48%)]"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-reveal="up"
            className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--theme-border)] pb-3 sm:mb-8 sm:pb-4"
          >
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--theme-border-strong)] bg-[#482D1E]/75 px-3.5 py-1 text-[10px] font-bold tracking-[0.22em] text-[var(--theme-ink-accent)] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
              {settings.brandName} &bull; Featured Collection Showcase
            </div>
          </div>

          {currentProduct ? (
            <div className="grid grid-cols-1 items-center gap-4 sm:gap-8 lg:grid-cols-12">
              {/* Left Side: Animated Synchronized Product Details */}
              <div
                data-reveal="up"
                style={{ "--reveal-delay": "90ms" } as React.CSSProperties}
                className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-6"
              >
                <div className="min-h-[215px] sm:min-h-[300px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentProduct._id}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 14 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion ? undefined : { opacity: 0, y: -10 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.42,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <p className="text-[10px] font-bold tracking-[0.2em] text-[var(--theme-ink-accent)] uppercase sm:text-[11px] sm:tracking-[0.22em]">
                        {currentProduct.brand || settings.brandName}
                        {currentProduct.modelNumber
                          ? ` • ${currentProduct.modelNumber}`
                          : ` • ${currentProduct.categoryLabel}`}
                      </p>

                      <h2 className="font-editorial mt-1.5 text-2xl leading-[1.06] font-bold text-[var(--theme-ink)] sm:mt-2.5 sm:text-5xl">
                        {currentProduct.name}
                      </h2>

                      <p className="mt-2 line-clamp-3 max-w-xl text-xs leading-relaxed text-[var(--theme-ink-secondary)] sm:mt-3 sm:line-clamp-none sm:text-base">
                        {currentProduct.description || currentProduct.subtitle}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--theme-border)] bg-[#462B1D]/75 px-3.5 py-2.5 sm:mt-5 sm:max-w-md sm:gap-4 sm:px-4 sm:py-3.5">
                        <div>
                          <p className="text-[9px] font-bold tracking-[0.18em] text-[var(--theme-ink-accent)] uppercase sm:text-[10px]">
                            {currentHasTiers
                              ? "Starting Price"
                              : "Commercial Price"}
                          </p>
                          <p className="font-tabular text-xl font-extrabold text-[var(--theme-ink)] sm:text-2xl">
                            {formatClientPrice(
                              currentPriceNpr,
                              currency,
                              rates
                            )}
                          </p>
                          {currency === "NPR" && (
                            <p className="font-tabular text-[11px] font-semibold text-[var(--theme-ink-secondary)] sm:text-xs">
                              {formatClientNepaliSymbol(currentPriceNpr)}
                            </p>
                          )}
                        </div>

                        <div className="border-l border-[var(--theme-border)] pl-3 text-[11px] text-[var(--theme-ink-secondary)] sm:pl-4 sm:text-xs">
                          {currentHasTiers ? (
                            <span>
                              Options:{" "}
                              <strong className="text-[var(--theme-ink)]">
                                {currentProduct.weightTiers
                                  .map((t) => t.label)
                                  .join(" • ")}
                              </strong>
                            </span>
                          ) : (
                            <span>
                              Origin:{" "}
                              <strong className="text-[var(--theme-ink)]">
                                {currentProduct.origin ||
                                  "Nepal Commercial Distribution"}
                              </strong>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(currentProduct)}
                          className="delta-cta-btn inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--theme-accent)] px-5 text-xs font-extrabold tracking-wider text-[var(--theme-ink-on-accent)] uppercase shadow-md hover:bg-[var(--theme-accent-hover)] sm:min-h-[46px] sm:px-6"
                        >
                          <Eye className="h-4 w-4" />
                          View Product Details
                        </button>

                        <a
                          href={
                            currentProduct.category === "machines"
                              ? "#machines"
                              : "#beans"
                          }
                          className="delta-cta-btn inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--theme-border-strong)] bg-[#482D1E]/70 px-4 text-xs font-bold tracking-wider text-[var(--theme-ink)] uppercase hover:border-[var(--theme-accent)] sm:min-h-[46px] sm:px-5"
                        >
                          Browse Catalog
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Clickable Dot Indicators with Live 3s Progress Bar */}
                {slideshowProducts.length > 1 && (
                  <div
                    className="mt-4 flex flex-wrap items-center gap-1.5 sm:mt-6 sm:gap-2"
                    role="tablist"
                    aria-label="Featured products selector"
                  >
                    {slideshowProducts.map((item, idx) => {
                      const active = idx === safeIndex;
                      return (
                        <button
                          key={item._id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={`Show ${item.name}`}
                          onClick={() => setActiveSlide(idx)}
                          className="group inline-flex h-7 min-w-[26px] items-center justify-center rounded-full px-1"
                        >
                          <span
                            className={`relative h-2.5 overflow-hidden rounded-full transition-all duration-300 ${
                              active
                                ? "w-9 bg-[var(--theme-border-strong)]"
                                : "w-2.5 bg-[var(--theme-border-strong)] group-hover:bg-[var(--theme-ink)]"
                            }`}
                          >
                            {active && (
                              <motion.span
                                key={`prog-${safeIndex}-${isInView}`}
                                initial={
                                  prefersReducedMotion
                                    ? { width: "100%" }
                                    : { width: "0%" }
                                }
                                animate={
                                  isInView && !prefersReducedMotion
                                    ? { width: "100%" }
                                    : { width: "100%" }
                                }
                                transition={{
                                  duration:
                                    isInView && !prefersReducedMotion ? 3 : 0,
                                  ease: "linear",
                                }}
                                className="absolute inset-y-0 left-0 rounded-full bg-[var(--theme-accent)]"
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Side: Smooth Animated Studio Slideshow Frame */}
              <div
                onTouchStart={handleStageTouchStart}
                onTouchEnd={handleStageTouchEnd}
                className="order-1 relative flex flex-col items-center justify-center gap-3 lg:order-2 lg:col-span-6"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-[74%] w-[74%] rounded-full bg-[radial-gradient(circle,rgba(234,193,142,0.22)_0%,transparent_70%)]"
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute h-[200px] w-[200px] rounded-full border border-dashed border-[var(--theme-accent)]/25 sm:h-[320px] sm:w-[320px] lg:h-[370px] lg:w-[370px] ${
                    prefersReducedMotion ? "" : "animate-spin-slow"
                  }`}
                />

                <motion.div
                  style={
                    prefersReducedMotion
                      ? undefined
                      : {
                          y: scrollParallaxY,
                          scale: scrollScale,
                          rotate: scrollRotate,
                        }
                  }
                  className="relative w-full max-w-[300px] sm:max-w-[430px] lg:max-w-[460px]"
                >
                  <div className={prefersReducedMotion ? "" : "animate-float-slow"}>
                    <motion.div
                      style={
                        prefersReducedMotion
                          ? undefined
                          : { x: springMouseX, y: springMouseY }
                      }
                    >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(currentProduct)}
                      aria-label={`Open full details for ${currentProduct.name}`}
                      className="group relative flex h-[215px] w-full items-center justify-center rounded-3xl bg-transparent p-0 sm:h-[380px] lg:h-[460px]"
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={currentProduct._id}
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, x: 40, scale: 0.92 }
                          }
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: 0, x: -40, scale: 0.95 }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.48,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="flex h-full w-full items-center justify-center"
                        >
                          <motion.div
                            animate={
                              prefersReducedMotion
                                ? undefined
                                : {
                                    y: [0, -11, 0, 7, 0],
                                    scale: [1, 1.045, 1.01, 1.035, 1],
                                    rotate: [0, 1.6, 0, -1.6, 0],
                                  }
                            }
                            transition={{
                              duration: 4.8,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                            className="flex h-full w-full items-center justify-center will-change-transform"
                          >
                            <picture className="flex h-full w-full items-center justify-center">
                              {currentProduct.imageAvifUrl && (
                                <source
                                  srcSet={currentProduct.imageAvifUrl}
                                  type="image/avif"
                                />
                              )}
                              {currentProduct.imageWebpUrl && (
                                <source
                                  srcSet={currentProduct.imageWebpUrl}
                                  type="image/webp"
                                />
                              )}
                              <img
                                src={currentProduct.imageUrl}
                                alt={currentProduct.name}
                                width={440}
                                height={440}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full rounded-2xl object-contain drop-shadow-[0_26px_38px_rgba(20,10,5,0.45)] transition-transform duration-300 group-hover:scale-105"
                              />
                            </picture>
                          </motion.div>
                        </motion.div>
                      </AnimatePresence>
                    </button>
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
