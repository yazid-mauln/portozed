"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { PROFILE } from "@/data/portfolio";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import {
  RollText,
  useJakartaTime,
} from "@/components/motion/KineticPrimitives";

function YazidWordmarkSvg({
  fill = "none",
  stroke,
  accent,
}: {
  fill?: string;
  stroke?: string;
  accent?: string;
}) {
  return (
    <svg
      viewBox="0 0 1200 230"
      aria-hidden="true"
      className="block w-full overflow-visible"
    >
      <text
        x="50%"
        y="194"
        textAnchor="middle"
        fill={fill}
        stroke={stroke}
        strokeWidth={stroke ? 2 : 0}
        style={{
          fontFamily: "var(--font-jakarta), system-ui, sans-serif",
          fontWeight: 800,
          fontSize: "236px",
          letterSpacing: "-0.06em",
        }}
      >
        YAZID
      </text>
      {accent && <circle cx="934" cy="176" r="18" fill={accent} />}
    </svg>
  );
}

export function Footer() {
  const prefersReduced = useReducedMotion();
  const { lang, setLang, t, scrollToTarget } = usePortfolio();
  const wibTime = useJakartaTime(true);

  const wordmarkRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: wordmarkRef,
    offset: ["start end", "end end"],
  });

  // Tawf scroll-filling giant SVG wordmark (rises from bottom to top)
  const outerY = useTransform(scrollYProgress, [0.15, 0.98], ["100%", "0%"]);
  const innerY = useTransform(scrollYProgress, [0.15, 0.98], ["-100%", "0%"]);

  return (
    <footer
      data-theme="pine"
      className="relative overflow-hidden border-t border-[var(--mint)]/12 bg-[var(--pine)] px-5 pb-8 pt-10 text-[var(--mint)] sm:px-8 lg:px-12"
    >
      {/* Scroll-Filling Giant Wordmark */}
      <div
        ref={wordmarkRef}
        aria-hidden="true"
        className="relative mx-auto w-full max-w-[1440px] select-none overflow-hidden py-4"
      >
        <YazidWordmarkSvg stroke="rgba(244, 236, 225, 0.26)" />
        <motion.div
          style={prefersReduced ? undefined : { y: outerY }}
          className="absolute inset-0 overflow-hidden py-4 will-change-transform"
        >
          <motion.div
            style={prefersReduced ? undefined : { y: innerY }}
            className="will-change-transform"
          >
            <YazidWordmarkSvg fill="#f4ece1" accent="#e09b6b" />
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom metadata row */}
      <div className="mx-auto mt-6 flex max-w-7xl flex-col items-start justify-between gap-4 border-t border-[var(--mint)]/14 pt-6 text-xs text-[var(--pine-muted)] sm:flex-row sm:items-center">
        <p className="font-medium text-[var(--mint)]/90">
          © 2026 {PROFILE.name} · {PROFILE.location}
        </p>

        <div className="flex flex-wrap items-center gap-5">
          <span className="font-mono tabular-nums">
            {wibTime ? `${wibTime} WIB · UTC+7` : "Jakarta · UTC+7"}
          </span>

          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "id" : "en")}
            className="min-h-11 rounded-full border border-[var(--mint)]/22 px-3 font-mono text-[11px] font-semibold uppercase text-[var(--mint)] transition-colors hover:border-[var(--mint)]"
          >
            {lang === "en" ? "EN → ID" : "ID → EN"}
          </button>

          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            className="roll-host inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--mint)] transition-opacity hover:opacity-80"
          >
            <RollText>{t("Back to top", "Kembali ke atas")}</RollText>
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
