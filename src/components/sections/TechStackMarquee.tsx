"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import {
  TECH_STACK_CORE,
  TECH_STACK_TOOLS,
  type TechBadgeItem,
} from "@/data/portfolio";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import { TechLogo } from "@/components/ui/TechLogos";

function MarqueeRow({
  items,
  direction,
  variant,
}: {
  items: TechBadgeItem[];
  direction: "left" | "right";
  variant: "pine" | "paper";
}) {
  const repeated = [...items, ...items];

  return (
    <div
      className={`flex w-max items-center ${
        direction === "left"
          ? "animate-marquee-left"
          : "animate-marquee-right"
      }`}
    >
      {repeated.map((item, idx) => (
        <div
          key={`${item.id}-${idx}`}
          className="flex shrink-0 items-center gap-4 px-5 sm:gap-5 sm:px-7"
        >
          <span
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border sm:h-12 sm:w-12 ${
              variant === "pine"
                ? "border-[var(--mint)]/22 bg-[var(--mint)]/10 text-[var(--mint)]"
                : "border-[var(--pine)]/18 bg-[var(--paper)] text-[var(--pine)]"
            }`}
          >
            <TechLogo id={item.id} className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>

          <span
            className={`font-display text-[clamp(1.35rem,3vw,2.45rem)] font-extrabold leading-none tracking-[-0.04em] ${
              variant === "pine"
                ? "text-[var(--mint)]"
                : "text-[var(--pine)]"
            }`}
          >
            {item.label}
          </span>

          <span
            aria-hidden="true"
            className={`ml-2 h-1.5 w-1.5 rotate-45 ${
              variant === "pine"
                ? "bg-[var(--mint-strong)]/60"
                : "bg-[var(--moss)]/50"
            }`}
          />
        </div>
      ))}
    </div>
  );
}

export function TechStackMarquee() {
  const prefersReduced = useReducedMotion();
  const { t } = usePortfolio();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 46,
    stiffness: 360,
  });
  const skewX = useTransform(smoothVelocity, [-2600, 2600], [9, -9]);

  if (prefersReduced) {
    return (
      <section
        id="stack"
        data-theme="paper"
        aria-label={t("Technologies and tools", "Teknologi dan perangkat")}
        className="px-5 py-16 sm:px-8 lg:px-12"
      >
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="rounded-3xl bg-[var(--pine)] p-6 text-[var(--mint)] sm:p-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--pine-muted)]">
              {t("Core technologies", "Teknologi inti")}
            </p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {TECH_STACK_CORE.map((item) => (
                <li
                  key={item.id}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[var(--mint)]/20 bg-[var(--mint)]/10 px-4 py-2 text-sm font-semibold text-[var(--mint)]"
                >
                  <TechLogo id={item.id} className="h-4 w-4" />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-[var(--pine)]/15 bg-[var(--paper-2)] p-6 text-[var(--pine)] sm:p-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--fog)]">
              {t("Engineering tools & practices", "Perangkat & praktik rekayasa")}
            </p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {TECH_STACK_TOOLS.map((item) => (
                <li
                  key={item.id}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[var(--pine)]/15 bg-[var(--paper)] px-4 py-2 text-sm font-semibold text-[var(--pine)]"
                >
                  <TechLogo id={item.id} className="h-4 w-4" />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="stack"
      data-theme="paper"
      aria-label={t("Technologies and tools", "Teknologi dan perangkat")}
      className="relative overflow-hidden py-10 sm:py-16"
    >
      <div className="mx-auto mb-6 flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[var(--fog)]">
          {t("Tech Stack & Daily Tools", "Tech Stack & Perangkat Harian")}
        </p>
        <span className="font-mono text-xs tabular-nums text-[var(--fog)]">
          ({String(TECH_STACK_CORE.length + TECH_STACK_TOOLS.length).padStart(2, "0")})
        </span>
      </div>

      {/* Screen-reader accessible summary list */}
      <ul className="sr-only">
        {[...TECH_STACK_CORE, ...TECH_STACK_TOOLS].map((item) => (
          <li key={item.id}>{item.label}</li>
        ))}
      </ul>

      {/* Tawf dual tilted velocity-skew bands */}
      <div aria-hidden="true" className="marquee-pause relative py-4">
        <div className="-rotate-2 scale-105 bg-[var(--pine)] py-5 shadow-[0_20px_50px_-30px_rgba(22,20,18,0.65)]">
          <motion.div style={{ skewX }} className="will-change-transform">
            <MarqueeRow items={TECH_STACK_CORE} direction="left" variant="pine" />
          </motion.div>
        </div>

        <div className="mt-6 rotate-1 scale-105 border-y border-[var(--pine)]/18 bg-[var(--paper-2)]/92 py-4 backdrop-blur-sm">
          <motion.div style={{ skewX }} className="will-change-transform">
            <MarqueeRow
              items={TECH_STACK_TOOLS}
              direction="right"
              variant="paper"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
