"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { PROFILE } from "@/data/portfolio";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import {
  BOTANICAL_EASE,
  MagneticPill,
  MaskLines,
  useJakartaTime,
} from "@/components/motion/KineticPrimitives";
import { PinguFloatCanvas } from "@/components/ui/PinguFloatCanvas";

export function HomeSection() {
  const prefersReduced = useReducedMotion();
  const { lang, t, bootDone, scrollToTarget } = usePortfolio();
  const [pinguFallback, setPinguFallback] = useState(false);
  const wibTime = useJakartaTime(false);

  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // BuiltByValentino opposing horizontal kinetic parallax on scroll
  const line1X = useTransform(
    scrollYProgress,
    [0, 1],
    ["0vw", prefersReduced ? "0vw" : "-4vw"]
  );
  const line2X = useTransform(
    scrollYProgress,
    [0, 1],
    ["0vw", prefersReduced ? "0vw" : "3vw"]
  );
  const line3X = useTransform(
    scrollYProgress,
    [0, 1],
    ["0vw", prefersReduced ? "0vw" : "-2vw"]
  );

  const handleAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    scrollToTarget(href);
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      tabIndex={-1}
      data-theme="paper"
      aria-labelledby="home-heading"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip px-5 pb-12 pt-24 sm:px-8 sm:pt-28 lg:px-12 lg:pt-32"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Left: Kinetic Typography + Tawf Proof Strip */}
          <div className="lg:col-span-7">
            {/* Status chip + compact portrait avatar (hidden if 3D fell back to portrait) */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={
                bootDone || prefersReduced
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 14 }
              }
              transition={{ duration: 0.65, delay: 0.1, ease: BOTANICAL_EASE }}
              className="mb-6 inline-flex flex-wrap items-center gap-3 rounded-full border border-[var(--pine)]/14 bg-[var(--paper-2)]/85 py-1.5 pl-2 pr-4 shadow-[0_6px_20px_-14px_rgba(22,20,18,0.26)] backdrop-blur-sm"
            >
              {!pinguFallback && (
                <span className="relative h-8 w-8 overflow-hidden rounded-full border border-[var(--pine)]/15 bg-[var(--mint)]">
                  <Image
                    src="/Ajid.png"
                    alt="Yazid Maulana Rizky"
                    fill
                    priority
                    sizes="32px"
                    className="object-cover object-top"
                  />
                </span>
              )}
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--pine)]">
                <span
                  className="h-2 w-2 rounded-full bg-[var(--moss)]"
                  aria-hidden="true"
                />
                <span>{PROFILE.availability[lang]}</span>
              </span>
              {wibTime && (
                <span className="hidden font-mono text-[11px] tabular-nums text-[var(--fog)] sm:inline">
                  · Jakarta {wibTime}
                </span>
              )}
            </motion.div>

            {/* Kinetic opposing-parallax headline */}
            <h1
              id="home-heading"
              className="font-display text-[clamp(2.45rem,8.4vw,5.75rem)] font-extrabold leading-[0.92] tracking-[-0.055em] text-[var(--pine)]"
            >
              <MaskLines
                play={bootDone}
                delay={0.14}
                stagger={0.075}
                lines={[
                  <motion.span
                    key="l1"
                    style={{ x: line1X }}
                    className="block will-change-transform"
                  >
                    YAZID MAULANA
                  </motion.span>,
                  <motion.span
                    key="l2"
                    style={{ x: line2X }}
                    className="block font-serif text-[1.06em] font-semibold italic tracking-[-0.03em] text-[var(--moss)] will-change-transform"
                  >
                    {t("Software", "Rekayasa")}
                  </motion.span>,
                  <motion.span
                    key="l3"
                    style={{ x: line3X }}
                    className="block will-change-transform"
                  >
                    {t("ENGINEER", "PERANGKAT LUNAK")}
                    <span
                      className="text-[var(--signal)]"
                      aria-hidden="true"
                    >
                      .
                    </span>
                  </motion.span>,
                ]}
              />
            </h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={
                bootDone || prefersReduced
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 18 }
              }
              transition={{ duration: 0.72, delay: 0.34, ease: BOTANICAL_EASE }}
              className="mt-6 max-w-[54ch] text-base leading-relaxed text-[var(--fog)] sm:text-lg"
            >
              {PROFILE.summary[lang]}
            </motion.p>

            {/* Tawf Magnetic Pill CTAs */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={
                bootDone || prefersReduced
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 18 }
              }
              transition={{ duration: 0.72, delay: 0.44, ease: BOTANICAL_EASE }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <MagneticPill>
                <a
                  href={PROFILE.primaryCta.href}
                  onClick={(e) => handleAnchor(e, PROFILE.primaryCta.href)}
                  data-cursor={t("Projects", "Proyek")}
                  className="group inline-flex min-h-13 items-center gap-2.5 rounded-full bg-[var(--pine)] px-7 py-3 text-[15px] font-semibold text-[var(--mint)] shadow-[0_14px_34px_-16px_rgba(22,20,18,0.48)] transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
                >
                  <span>{PROFILE.primaryCta.label[lang]}</span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:rotate-45"
                  >
                    <path
                      d="M4.5 11.5L11.5 4.5M5.5 4.5H11.5V10.5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </MagneticPill>

              <MagneticPill>
                <a
                  href={PROFILE.secondaryCta.href}
                  onClick={(e) => handleAnchor(e, PROFILE.secondaryCta.href)}
                  className="inline-flex min-h-13 items-center rounded-full border border-[var(--pine)]/28 bg-[var(--paper-2)]/70 px-6 py-3 text-[15px] font-semibold text-[var(--pine)] transition-colors duration-300 hover:border-[var(--pine)] hover:bg-[var(--paper-2)]"
                >
                  {PROFILE.secondaryCta.label[lang]}
                </a>
              </MagneticPill>
            </motion.div>

            {/* Tawf 3-column hairline proof strip */}
            <motion.dl
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={
                bootDone || prefersReduced
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 18 }
              }
              transition={{ duration: 0.72, delay: 0.54, ease: BOTANICAL_EASE }}
              className="mt-10 grid max-w-2xl grid-cols-1 gap-5 border-t border-[var(--pine)]/15 pt-6 sm:grid-cols-3 sm:gap-7"
            >
              {PROFILE.proofStrip.map((item) => (
                <div key={item.title.en}>
                  <dt className="font-display text-base font-bold tracking-[-0.02em] text-[var(--pine)] sm:text-[17px]">
                    {item.title[lang]}
                  </dt>
                  <dd className="mt-1 text-[13px] leading-snug text-[var(--fog)]">
                    {item.desc[lang]}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* Right: BuiltByValentino Floating 3D Pingu Stage */}
          <div className="flex flex-col items-center lg:col-span-5">
            <PinguFloatCanvas onFallback={setPinguFallback} />
          </div>
        </div>
      </div>

      {/* Bottom scroll cue */}
      <div className="mx-auto mt-8 flex w-full max-w-7xl items-center justify-between border-t border-[var(--pine)]/12 pt-4 text-xs text-[var(--fog)]">
        <span>{PROFILE.headline[lang]}</span>
        <a
          href="#stack"
          onClick={(e) => handleAnchor(e, "#stack")}
          className="hidden items-center gap-2.5 font-semibold text-[var(--pine)] transition-opacity hover:opacity-75 sm:inline-flex"
        >
          <span>{t("Scroll to stack & projects", "Gulir ke stack & proyek")}</span>
          <span
            aria-hidden="true"
            className="relative block h-7 w-px overflow-hidden bg-[var(--pine)]/20"
          >
            <motion.span
              className="absolute inset-x-0 top-0 h-1/2 bg-[var(--pine)]"
              animate={prefersReduced ? undefined : { y: ["-100%", "220%"] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
        </a>
      </div>
    </section>
  );
}
