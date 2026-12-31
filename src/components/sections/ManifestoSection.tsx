"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { MANIFESTO_COPY, PROFILE } from "@/data/portfolio";
import { usePortfolio } from "@/components/providers/PortfolioContext";

function ScrubWord({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = 0.08 + (index / total) * 0.72;
  const end = Math.min(0.95, start + 0.12);
  const opacity = useTransform(progress, [start, end], [0.2, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block will-change-auto">
      {word}&nbsp;
    </motion.span>
  );
}

export function ManifestoSection() {
  const prefersReduced = useReducedMotion();
  const { lang, t } = usePortfolio();
  const runwayRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  const statement = MANIFESTO_COPY[lang];
  const words = statement.split(" ");

  const barScale = useTransform(scrollYProgress, [0.05, 0.92], [0, 1]);

  return (
    <section
      id="about"
      ref={runwayRef}
      data-theme="mint"
      aria-labelledby="manifesto-heading"
      className={
        prefersReduced ? "py-20 sm:py-28" : "relative py-20 md:h-[195vh] md:py-0"
      }
    >
      <div
        className={
          prefersReduced
            ? "mx-auto max-w-7xl px-5 sm:px-8 lg:px-12"
            : "mx-auto max-w-7xl px-5 sm:px-8 md:sticky md:top-0 md:flex md:h-svh md:items-center lg:px-12"
        }
      >
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <p
              id="manifesto-heading"
              className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--moss)]"
            >
              {t("How I Build", "Cara Saya Bekerja")}
            </p>

            {/* Desktop word-by-word scrubbed manifesto */}
            <p className="mt-6 hidden font-display text-[clamp(1.75rem,min(3.8vw,6vh),3.5rem)] font-extrabold leading-[1.06] tracking-[-0.045em] text-[var(--pine)] md:block">
              {prefersReduced
                ? statement
                : words.map((word, idx) => (
                    <ScrubWord
                      key={`${lang}-${idx}`}
                      word={word}
                      index={idx}
                      total={words.length}
                      progress={scrollYProgress}
                    />
                  ))}
            </p>

            {/* Mobile immediate crisp read (zero scroll trapping) */}
            <p className="mt-5 font-display text-[clamp(1.5rem,6.5vw,2.2rem)] font-extrabold leading-[1.12] tracking-[-0.04em] text-[var(--pine)] md:hidden">
              {statement}
            </p>

            {!prefersReduced && (
              <div
                aria-hidden="true"
                className="mt-8 hidden h-[2px] w-full max-w-md overflow-hidden rounded-full bg-[var(--pine)]/15 md:block"
              >
                <motion.div
                  style={{ scaleX: barScale }}
                  className="h-full origin-left bg-[var(--pine)]"
                />
              </div>
            )}
          </div>

          {/* Compact verified portrait plate */}
          <div className="lg:col-span-4">
            <div className="mx-auto max-w-[300px] overflow-hidden rounded-[26px] border border-[var(--pine)]/14 bg-[var(--paper-2)] p-3 shadow-[0_24px_50px_-30px_rgba(22,20,18,0.38)]">
              <div className="relative aspect-[4/4.4] w-full overflow-hidden rounded-[18px] bg-[var(--paper)]">
                <Image
                  src="/Ajid.png"
                  alt="Yazid Maulana Rizky studio portrait"
                  fill
                  sizes="(max-width: 1024px) 280px, 300px"
                  className="object-cover object-top"
                />
              </div>
              <div className="mt-3.5 flex items-center justify-between gap-2 px-1 pb-1">
                <div>
                  <p className="font-display text-sm font-bold tracking-[-0.02em] text-[var(--pine)]">
                    {PROFILE.name}
                  </p>
                  <p className="text-xs text-[var(--fog)]">
                    {PROFILE.location}
                  </p>
                </div>
                <span className="rounded-full bg-[var(--pine)] px-2.5 py-1 font-mono text-[10px] font-semibold text-[var(--mint)]">
                  BINUS CS
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
