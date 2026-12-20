"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Leaf, Flame, Package, Sparkles, Cpu, Coffee } from "lucide-react";
import { COFFEE_JOURNEY_STAGES } from "@/lib/coffee-stages";

gsap.registerPlugin(ScrollTrigger);

const STAGE_ICONS = [Leaf, Flame, Package, Sparkles, Cpu, Coffee];

export function CoffeeJourneySection() {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const orbitRingRef = useRef<SVGSVGElement | null>(null);
  const progressCircleRef = useRef<SVGCircleElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lastStageRef = useRef(0);
  const [activeStage, setActiveStage] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Native CSS sticky + lightweight ScrollTrigger progress enabled on ALL screen sizes (mobile + desktop)
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = ScrollTrigger.create({
          trigger: wrapper,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            const idx = Math.min(
              COFFEE_JOURNEY_STAGES.length - 1,
              Math.floor(self.progress * COFFEE_JOURNEY_STAGES.length)
            );

            if (idx !== lastStageRef.current) {
              lastStageRef.current = idx;
              setActiveStage(idx);
            }

            if (orbitRingRef.current) {
              orbitRingRef.current.style.transform = `rotate(${(
                self.progress * 180
              ).toFixed(1)}deg)`;
            }

            if (progressCircleRef.current) {
              const circumference = 2 * Math.PI * 194;
              progressCircleRef.current.style.strokeDashoffset = String(
                circumference * (1 - self.progress)
              );
            }
          },
        });
        triggerRef.current = st;
      });
    }, wrapperRef);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, []);

  const handleSelectStage = (idx: number) => {
    lastStageRef.current = idx;
    setActiveStage(idx);
    const st = triggerRef.current;
    if (st && !prefersReducedMotion) {
      const targetProgress = (idx + 0.14) / COFFEE_JOURNEY_STAGES.length;
      const targetScroll = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  };

  const stage = COFFEE_JOURNEY_STAGES[activeStage] ?? COFFEE_JOURNEY_STAGES[0];
  const ActiveIcon = STAGE_ICONS[activeStage] ?? Leaf;

  return (
    <section
      id="journey"
      ref={wrapperRef}
      className="relative h-[230vh] border-t border-[#9EC47C]/20 bg-[#142115] text-[#EDD1BD] sm:h-[245vh] lg:h-[260vh]"
    >
      <div className="sticky top-0 flex min-h-[100svh] flex-col justify-center overflow-hidden py-8 sm:py-14 lg:py-16">
        {/* Lightweight CSS Radial Botanical Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_40%_15%,rgba(158,196,124,0.14),transparent_52%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full border border-dashed border-[#9EC47C]/20"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Clean Section Heading ONLY */}
          <div className="border-b border-[#9EC47C]/20 pb-3 sm:pb-5">
            <p className="text-[10px] font-bold tracking-[0.26em] text-[#9EC47C] uppercase sm:text-xs">
              The Journey of Coffee
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-bold text-[#EDD1BD] sm:mt-1.5 sm:text-4xl lg:text-5xl">
              Crafted From Mountain Root to Commercial Cup
            </h2>
          </div>

          {/* Main Stage Canvas */}
          <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:mt-8 sm:gap-8 lg:grid-cols-12">
            {/* Left: Stage Narrative + 6-Stage Index Grid */}
            <div className="order-2 lg:order-1 lg:col-span-6">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#9EC47C]/35 bg-[#1B2D1C] text-[#9EC47C] sm:h-11 sm:w-11">
                  <ActiveIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                <div>
                  <p className="font-tabular text-[11px] font-bold tracking-[0.2em] text-[#9EC47C] uppercase sm:text-xs sm:tracking-[0.24em]">
                    Stage {stage.step} / 06 &bull; {stage.label}
                  </p>
                  <div className="mt-1 h-1 w-28 overflow-hidden rounded-full bg-[#9EC47C]/20 sm:mt-1.5 sm:w-36">
                    <div
                      className="h-full rounded-full bg-[#9EC47C] transition-all duration-300"
                      style={{
                        width: `${((activeStage + 1) / COFFEE_JOURNEY_STAGES.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3 min-h-[104px] sm:mt-5 sm:min-h-[155px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={stage.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.24 }}
                  >
                    <span
                      aria-hidden="true"
                      className="font-editorial block text-3xl leading-none font-bold text-[#9EC47C]/22 sm:text-6xl"
                    >
                      {stage.step}
                    </span>
                    <h3 className="font-editorial -mt-2 text-2xl leading-[1.04] font-bold text-[#F5EFE6] sm:-mt-3 sm:text-5xl xl:text-[3.8rem]">
                      {stage.title}
                    </h3>
                    <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-[#C9D8BD] sm:mt-3 sm:text-base">
                      {stage.detail}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Clean Responsive Stage Cards (Compact on mobile so sticky section never clips) */}
              <div className="mt-3 grid grid-cols-3 gap-1.5 sm:mt-5 sm:gap-2 lg:grid-cols-3 xl:grid-cols-6">
                {COFFEE_JOURNEY_STAGES.map((st, idx) => {
                  const Icon = STAGE_ICONS[idx] ?? Leaf;
                  const active = idx === activeStage;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleSelectStage(idx)}
                      className={`group flex flex-col items-start rounded-xl border p-2 text-left transition-colors duration-200 sm:p-2.5 ${
                        active
                          ? "border-[#E3EBD8] bg-[#E3EBD8] text-[#142115] shadow-md"
                          : "border-[#9EC47C]/25 bg-[#1B2D1C] text-[#EDD1BD] hover:border-[#9EC47C]/60 hover:bg-[#1F3521]"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className={`font-tabular text-[10px] font-bold ${
                            active ? "text-[#142115]" : "text-[#9EC47C]"
                          }`}
                        >
                          {st.step}
                        </span>
                        <Icon
                          className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${
                            active ? "text-[#142115]" : "text-[#9EC47C]"
                          }`}
                        />
                      </div>
                      <span
                        className={`font-editorial mt-0.5 text-[11px] font-bold sm:mt-1 sm:text-xs ${
                          active ? "text-[#142115]" : "text-[#EDD1BD]"
                        }`}
                      >
                        {st.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Circular Orbital Ring + Smooth Stage Asset Transition */}
            <div className="order-1 relative flex items-center justify-center lg:order-2 lg:col-span-6">
              <div className="relative flex h-[205px] w-[205px] items-center justify-center sm:h-[310px] sm:w-[310px] lg:h-[400px] lg:w-[400px]">
                <svg
                  ref={orbitRingRef}
                  viewBox="0 0 420 420"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
                >
                  <circle
                    cx="210"
                    cy="210"
                    r="204"
                    fill="none"
                    stroke="rgba(158,196,124,0.28)"
                    strokeWidth="1.5"
                    strokeDasharray="8 10"
                  />
                  <circle
                    ref={progressCircleRef}
                    cx="210"
                    cy="210"
                    r="194"
                    fill="none"
                    stroke="#9EC47C"
                    strokeWidth="2.5"
                    strokeDasharray={2 * Math.PI * 194}
                    strokeDashoffset={
                      2 *
                      Math.PI *
                      194 *
                      (1 - (activeStage + 1) / COFFEE_JOURNEY_STAGES.length)
                    }
                    strokeLinecap="round"
                    transform="rotate(-90 210 210)"
                  />
                </svg>

                <div className="relative h-[82%] w-[82%] overflow-hidden rounded-full border border-[#9EC47C]/35 bg-[#1A2A1B] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={stage.image}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, scale: 1.05 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97 }
                      }
                      transition={{ duration: prefersReducedMotion ? 0 : 0.28 }}
                      className="h-full w-full"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={stage.image}
                        alt={stage.imageAlt}
                        width={560}
                        height={560}
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full ${
                          stage.isContainedAsset
                            ? "bg-[radial-gradient(circle,#263B28,#142115)] object-contain p-5 sm:p-7"
                            : "object-cover"
                        }`}
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
