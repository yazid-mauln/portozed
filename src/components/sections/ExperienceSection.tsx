"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EXPERIENCE } from "@/data/portfolio";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import {
  BOTANICAL_EASE,
  MaskLines,
  Reveal,
  ScrambleText,
} from "@/components/motion/KineticPrimitives";

export function ExperienceSection() {
  const { lang, t } = usePortfolio();
  const [expandedId, setExpandedId] = useState<string | null>(
    EXPERIENCE[0]?.id ?? null
  );

  return (
    <section
      id="experience"
      tabIndex={-1}
      data-theme="sage"
      aria-labelledby="experience-heading"
      className="relative px-5 pb-16 pt-24 text-[var(--pine)] sm:px-8 sm:pt-32 lg:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--moss)]">
              {t("Production Track Record", "Rekam Jejak Produksi")}
            </p>
            <h2
              id="experience-heading"
              className="mt-3 font-display text-[clamp(2.25rem,7vw,5.25rem)] font-extrabold leading-[0.94] tracking-[-0.055em] text-[var(--pine)]"
            >
              <MaskLines lines={[t("Experience", "Pengalaman")]} />
            </h2>
          </div>

          <div className="flex items-end justify-between gap-6 sm:flex-col sm:items-end">
            <span className="font-mono text-sm font-semibold tabular-nums text-[var(--fog)]">
              ({String(EXPERIENCE.length).padStart(2, "0")})
            </span>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--fog)] sm:text-right">
              {t(
                "Three hands-on roles across live enterprise web systems, Laravel backends, and foundation communications. Select a row to read the work.",
                "Tiga peran langsung di sistem web enterprise aktif, backend Laravel, dan komunikasi yayasan. Pilih satu baris untuk membaca rinciannya."
              )}
            </p>
          </div>
        </div>

        {/* Tawf hover-fill ledger + Valentino scramble hover */}
        <ol className="mt-12 border-b border-[var(--pine)]/18 sm:mt-16">
          {EXPERIENCE.map((item, idx) => {
            const isOpen = expandedId === item.id;
            return (
              <li
                key={item.id}
                data-scramble-host="true"
                className="group relative border-t border-[var(--pine)]/18"
              >
                <Reveal delay={idx * 0.05}>
                  {/* Tawf bottom-up Mint hover fill sweep */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 origin-bottom bg-[var(--mint)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
                      isOpen
                        ? "scale-y-100 opacity-70"
                        : "scale-y-0 group-hover:scale-y-100 group-focus-within:scale-y-100"
                    }`}
                  />

                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`exp-panel-${item.id}`}
                    data-cursor={
                      isOpen ? t("Close", "Tutup") : t("Read", "Baca")
                    }
                    onClick={() =>
                      setExpandedId((prev) =>
                        prev === item.id ? null : item.id
                      )
                    }
                    className="relative z-10 grid w-full grid-cols-12 items-center gap-x-4 gap-y-2.5 px-3 py-7 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--pine)] sm:px-5 sm:py-9"
                  >
                    <span className="col-span-6 font-mono text-xs font-medium tabular-nums text-[var(--fog)] md:col-span-3">
                      <span className="mr-2.5 text-[var(--moss)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {item.period[lang]}
                    </span>

                    <div className="col-span-6 flex justify-end md:order-4 md:col-span-2">
                      <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--pine)]/20 bg-[var(--paper-2)]/85 px-3 font-mono text-[11px] font-semibold text-[var(--pine)]">
                        <span>
                          {item.isCurrent
                            ? t("Current", "Saat ini")
                            : item.tags[0]}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`inline-block transition-transform duration-300 ${
                            isOpen ? "rotate-45" : ""
                          }`}
                        >
                          +
                        </span>
                      </span>
                    </div>

                    <div className="col-span-12 transition-transform duration-400 ease-[cubic-bezier(.22,1,.36,1)] lg:group-hover:translate-x-2 md:col-span-4">
                      <h3 className="font-display text-xl font-extrabold leading-tight tracking-[-0.03em] text-[var(--pine)] sm:text-2xl">
                        <ScrambleText text={item.company} />
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[var(--fog)]">
                        <ScrambleText text={item.role[lang]} />
                      </p>
                    </div>

                    <div className="col-span-12 md:col-span-3">
                      <span className="inline-block rounded-full border border-[var(--pine)]/15 bg-[var(--paper-2)]/75 px-3 py-1 font-mono text-[11px] font-medium text-[var(--pine)]">
                        {item.projectTag[lang]}
                      </span>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`exp-panel-${item.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.34, ease: BOTANICAL_EASE }}
                        className="relative z-10 overflow-hidden"
                      >
                        <div className="grid grid-cols-12 gap-4 px-3 pb-8 pt-1 sm:px-5">
                          <div className="col-span-12 md:col-span-7 md:col-start-4">
                            <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--pine)] sm:text-[15px]">
                              {item.bullets[lang].map((bullet) => (
                                <li
                                  key={bullet}
                                  className="flex items-start gap-3"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--moss)]"
                                  />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>

                            {item.footnote && (
                              <p className="mt-5 border-t border-[var(--pine)]/14 pt-3 font-mono text-xs text-[var(--fog)]">
                                {item.footnote[lang]}
                              </p>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
