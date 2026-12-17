"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, Flame, Sparkles, Droplets, Coffee } from "lucide-react";
import type { SiteSettingsDTO } from "@/types/coffee";

const CoffeeCup3D = dynamic(
  () => import("@/components/CoffeeCup3D").then((m) => m.CoffeeCup3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-36 w-36 animate-pulse rounded-full border border-[#EDD1BD]/25 bg-[#35221A]/70" />
      </div>
    ),
  }
);

gsap.registerPlugin(ScrollTrigger);

const DELTA_STAGES = [
  {
    id: 0,
    step: "01",
    label: "Origin",
    title: "Himalayan Harvest",
    detail: "High-altitude 100% Arabica green cherries sorted for density.",
    icon: Leaf,
  },
  {
    id: 1,
    step: "02",
    label: "Roast",
    title: "Precision Drum Roast",
    detail: "Balanced medium roast unlocking mild acidity & caramel notes.",
    icon: Flame,
  },
  {
    id: 2,
    step: "03",
    label: "Grind",
    title: "Burr Calibration",
    detail: "Whole bean & precision ground packets in 250g, 500g, 1kg.",
    icon: Sparkles,
  },
  {
    id: 3,
    step: "04",
    label: "Extract",
    title: "Commercial Extraction",
    detail: "Engineered for high-throughput hotels, offices & hospitality.",
    icon: Droplets,
  },
  {
    id: 4,
    step: "05",
    label: "Pour",
    title: "Signature LD Cup",
    detail: "Velvety crema consistency backed by Nepal support.",
    icon: Coffee,
  },
];

interface HeroSectionProps {
  settings: SiteSettingsDTO;
  onOpenSupport: () => void;
}

export function HeroSection({ settings, onOpenSupport }: HeroSectionProps) {
  const [activeStage, setActiveStage] = useState(4);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStage((prev) => (prev + 1) % DELTA_STAGES.length);
    }, Math.round(4500 / (settings.heroAnimationSpeed || 1)));
    return () => clearInterval(timer);
  }, [settings.heroAnimationSpeed]);

  // Delta Cafés scroll-driven reveal & floating parallax across mobile & desktop
  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        gsap.from(".hero-delta-reveal", {
          y: 36,
          opacity: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });

        gsap.to(".delta-float-left", {
          y: -48,
          rotation: -4,
          scrollTrigger: {
            trigger: ".delta-hero-section",
            start: "top top",
            end: "bottom top",
            scrub: 1.2,
          },
        });

        gsap.to(".delta-float-right", {
          y: -65,
          rotation: 4,
          scrollTrigger: {
            trigger: ".delta-hero-section",
            start: "top top",
            end: "bottom top",
            scrub: 1.2,
          },
        });

        gsap.to(".delta-orbit-arc", {
          rotation: 26,
          scale: 1.06,
          scrollTrigger: {
            trigger: "#journey",
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        });
      });

      mm.add("(max-width: 767px)", () => {
        gsap.from(".hero-delta-reveal", {
          y: 22,
          opacity: 0,
          duration: 0.75,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });
      });

      ScrollTrigger.batch(".delta-ring-node", {
        once: true,
        start: "top 95%",
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { scale: 0.92, y: 26, opacity: 0 },
            {
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.08,
              ease: "power2.out",
              clearProps: "opacity,transform",
            }
          );
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const currentStage = DELTA_STAGES[activeStage] ?? DELTA_STAGES[4];

  return (
    <div id="top" ref={rootRef}>
      {/* Delta Cafés Warm Cocoa Hero (#2B1B14) */}
      <section className="delta-hero-section relative overflow-hidden bg-[#2B1B14] pt-24 pb-16 text-[#EDD1BD] sm:pt-28 sm:pb-24">
        <div className="grain-overlay pointer-events-none absolute inset-0 opacity-70" />

        {/* Soft Ambient Warm Peach/Copper Halos */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/4 h-[440px] w-[440px] rounded-full bg-[#C89B54]/14 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 h-[420px] w-[420px] rounded-full bg-[#8B4B2B]/22 blur-[130px]"
        />

        {/* Subtle Floating Delta-Style Showcase Cards on Large Desktop Edges */}
        <div className="delta-float-left pointer-events-none absolute top-32 left-6 hidden w-28 -rotate-6 rounded-2xl border border-[#EDD1BD]/20 bg-[#35221A]/80 p-2 shadow-2xl backdrop-blur-md 2xl:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/golden-yak-beans.png"
            alt="Golden Yak"
            className="h-24 w-full object-contain"
          />
        </div>
        <div className="delta-float-right pointer-events-none absolute right-6 bottom-24 hidden w-28 rotate-6 rounded-2xl border border-[#EDD1BD]/20 bg-[#35221A]/80 p-2 shadow-2xl backdrop-blur-md 2xl:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/ld-commercial-brewer.png"
            alt="LD Brewer"
            className="h-24 w-full object-contain"
          />
        </div>

        <div className="relative mx-auto grid min-h-[calc(100svh-130px)] max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Editorial Column (Delta Silk Typography) */}
          <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-6">
            <div className="hero-delta-reveal mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#EDD1BD]/30 bg-[#38241B]/90 px-4 py-1.5 text-[10px] font-bold tracking-[0.2em] text-[#E3C1AD] uppercase sm:text-[11px]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#EDD1BD]" />
              {settings.heroEyebrow}
            </div>

            <h1 className="hero-delta-reveal font-editorial text-4xl leading-[0.98] font-bold tracking-tight text-[#EDD1BD] sm:text-6xl lg:text-[4.25rem]">
              {settings.heroTitle}
            </h1>

            <p className="hero-delta-reveal mt-5 max-w-xl text-sm leading-relaxed text-[#E3C1AD]/90 sm:text-base lg:text-lg">
              {settings.heroSubtitle}
            </p>

            {/* Delta-Style Pill Button + Adjoining Circular Arrow */}
            <div className="hero-delta-reveal mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#beans"
                className="group inline-flex items-center gap-1.5"
              >
                <span className="inline-flex min-h-[50px] items-center rounded-full bg-[#EDD1BD] px-7 text-xs font-extrabold tracking-wider text-[#2B1B14] uppercase shadow-lg transition group-hover:bg-white">
                  Explore Catalog
                </span>
                <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full border border-[#EDD1BD]/45 bg-[#3D281E] text-[#EDD1BD] transition group-hover:translate-x-1 group-hover:bg-[#EDD1BD] group-hover:text-[#2B1B14]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </a>

              <button
                type="button"
                onClick={onOpenSupport}
                className="inline-flex min-h-[50px] items-center rounded-full border border-[#EDD1BD]/30 bg-[#35221A]/80 px-6 text-xs font-bold tracking-wider text-[#EDD1BD] uppercase transition hover:border-[#EDD1BD] hover:bg-[#442C22]"
              >
                Wholesale Desk
              </button>
            </div>

            {/* Compact Stage Dots Bar */}
            <div className="hero-delta-reveal mt-8 rounded-2xl border border-[#EDD1BD]/18 bg-[#35221A]/75 p-4 backdrop-blur-md">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[0.2em] text-[#E3C1AD] uppercase">
                  3D Cup Stage • {currentStage.step} {currentStage.title}
                </span>
                <span className="text-[11px] text-[#EDD1BD]/75">
                  {currentStage.label}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {DELTA_STAGES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveStage(st.id)}
                    className={`min-h-[40px] rounded-xl border px-2 py-1.5 text-center text-[11px] font-bold transition ${
                      activeStage === st.id
                        ? "border-[#EDD1BD] bg-[#EDD1BD] text-[#2B1B14]"
                        : "border-[#EDD1BD]/15 bg-[#2B1B14]/60 text-[#EDD1BD]/80 hover:border-[#EDD1BD]/45"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Interactive 3D Branded White Cup */}
          <div className="order-1 relative flex h-[340px] items-center justify-center sm:h-[420px] lg:order-2 lg:col-span-6 lg:h-[540px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-[76%] w-[76%] rounded-full border border-[#EDD1BD]/15 bg-radial from-[#EDD1BD]/15 via-[#5E3A2A]/20 to-transparent blur-xl"
            />
            {settings.heroEnable3D ? (
              <CoffeeCup3D
                activeStage={activeStage}
                logoUrl={settings.logoUrl || "/media/logo-transparent.png"}
                autoRotate={settings.heroAutoRotateCup}
                animationSpeed={settings.heroAnimationSpeed || 1}
              />
            ) : (
              <div className="rounded-3xl border border-[#EDD1BD]/25 bg-[#35221A] p-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.logoUrl || "/media/logo-transparent.png"}
                  alt={settings.brandName}
                  className="max-h-32 w-auto object-contain"
                />
              </div>
            )}

            <motion.div
              key={currentStage.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="pointer-events-none absolute top-2 right-2 rounded-full border border-[#EDD1BD]/25 bg-[#2B1B14]/85 px-3.5 py-1.5 text-[11px] font-bold text-[#EDD1BD] backdrop-blur-md sm:top-4 sm:right-4"
            >
              {currentStage.step} • {currentStage.title}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Delta Cafés Botanical Forest Green Chapter (#142115 with Sage Line Rings) */}
      <section
        id="journey"
        className="relative overflow-hidden bg-[#142115] py-18 text-[#E3EBD8] sm:py-24"
      >
        <div
          aria-hidden="true"
          className="delta-orbit-arc pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full border border-dashed border-[#9EC47C]/30"
        />
        <div
          aria-hidden="true"
          className="delta-orbit-arc pointer-events-none absolute -left-28 bottom-6 h-80 w-80 rounded-full border border-[#9EC47C]/18"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-xs font-bold tracking-[0.26em] text-[#9EC47C] uppercase">
              The Journey of Coffee
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-bold text-[#EDD1BD] sm:text-5xl">
              Crafted From Mountain Root to Commercial Cup
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {DELTA_STAGES.map((st) => {
              const Icon = st.icon;
              return (
                <div
                  key={st.id}
                  className="delta-ring-node group flex flex-col items-center rounded-[2rem] border border-[#9EC47C]/30 bg-[#1B2D1C]/70 p-6 text-center transition-all duration-300 hover:-translate-y-1.5 hover:border-[#9EC47C] hover:bg-[#223924]"
                >
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#9EC47C]/50 bg-[#142115] text-[#9EC47C] transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="font-tabular text-[11px] font-bold tracking-widest text-[#9EC47C]">
                    {st.step}
                  </span>
                  <h3 className="font-editorial mt-1 text-xl font-bold text-[#EDD1BD]">
                    {st.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#C9D8BD]">
                    {st.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
