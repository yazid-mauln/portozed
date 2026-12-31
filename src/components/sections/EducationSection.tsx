"use client";

import { CERTIFICATES, EDUCATION } from "@/data/portfolio";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import {
  MaskLines,
  Reveal,
  ScrambleText,
} from "@/components/motion/KineticPrimitives";

export function EducationSection() {
  const { lang, t } = usePortfolio();

  return (
    <section
      id="education"
      tabIndex={-1}
      data-theme="sage"
      aria-labelledby="education-heading"
      className="relative px-5 pb-24 pt-12 text-[var(--pine)] sm:px-8 sm:pb-32 sm:pt-16 lg:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 border-t border-[var(--pine)]/15 pt-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--moss)]">
              {t("Academic Foundation & Credentials", "Dasar Akademik & Sertifikasi")}
            </p>
            <h2
              id="education-heading"
              className="mt-3 font-display text-[clamp(2rem,5.5vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-[var(--pine)]"
            >
              <MaskLines
                lines={[
                  t("Education & Certificates", "Pendidikan & Sertifikat"),
                ]}
              />
            </h2>
          </div>

          <span className="font-mono text-sm font-semibold tabular-nums text-[var(--fog)]">
            ({String(EDUCATION.length + CERTIFICATES.length).padStart(2, "0")})
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Formal Education */}
          <Reveal delay={0.04} className="flex flex-col lg:col-span-6">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--fog)]">
              {t("Formal Education", "Pendidikan Formal")}
            </h3>
            <div className="mt-4 flex flex-1 flex-col divide-y divide-[var(--pine)]/12 overflow-hidden rounded-[26px] border border-[var(--pine)]/14 bg-[var(--paper-2)]/90 shadow-[0_18px_40px_-28px_rgba(22,20,18,0.24)]">
              {EDUCATION.map((item) => (
                <article
                  key={item.id}
                  data-scramble-host="true"
                  className="flex flex-1 flex-col justify-between p-6 transition-colors duration-300 hover:bg-[var(--mint)]/35 sm:p-7"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-xl font-extrabold tracking-[-0.03em] text-[var(--pine)]">
                        <ScrambleText text={item.institution} />
                      </h4>
                      <span className="rounded-full bg-[var(--paper)] px-3 py-1 font-mono text-xs font-medium tabular-nums text-[var(--pine)]">
                        {item.period[lang]}
                      </span>
                    </div>
                    <p className="mt-2 font-semibold text-sm leading-relaxed text-[var(--moss)] sm:text-[15px]">
                      {item.program[lang]}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--fog)]">
                      {item.summary[lang]}
                    </p>
                    <ul
                      className="mt-4 flex flex-wrap gap-1.5"
                      aria-label={t("Focus areas", "Bidang fokus")}
                    >
                      {item.focusAreas[lang].map((area) => (
                        <li
                          key={area}
                          className="rounded-full border border-[var(--pine)]/12 bg-[var(--paper)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--pine)]"
                        >
                          {area}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="mt-5 font-mono text-xs text-[var(--fog)]">
                    {item.location}
                  </p>
                </article>
              ))}
            </div>
          </Reveal>

          {/* Verified Certificates */}
          <div className="flex flex-col lg:col-span-6">
            <Reveal delay={0.06}>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--fog)]">
                {t("Certifications", "Sertifikasi")}
              </h3>
            </Reveal>

            <div className="mt-4 grid flex-1 grid-cols-1 gap-4">
              {CERTIFICATES.map((cert, idx) => (
                <Reveal key={cert.id} delay={0.08 + idx * 0.06} className="flex">
                  <article className="flex flex-1 flex-col justify-between rounded-[26px] border border-[var(--pine)]/14 bg-[var(--paper-2)]/90 p-6 shadow-[0_18px_40px_-28px_rgba(22,20,18,0.24)] transition-colors duration-300 hover:border-[var(--pine)]/28 sm:p-7">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-[var(--mint)] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[var(--pine)]">
                          {cert.year}
                        </span>
                        <span className="font-mono text-xs text-[var(--fog)]">
                          {cert.issuer}
                        </span>
                      </div>
                      <h4 className="mt-4 font-display text-xl font-extrabold leading-snug tracking-[-0.03em] text-[var(--pine)]">
                        {cert.title}
                      </h4>
                    </div>

                    <div className="mt-6 border-t border-[var(--pine)]/12 pt-4">
                      {cert.verificationUrl ? (
                        <a
                          href={cert.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--moss)] underline decoration-[var(--moss)]/40 underline-offset-4 hover:text-[var(--pine)]"
                        >
                          <span>
                            {t("Verify credential", "Verifikasi kredensial")}
                          </span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <p className="font-mono text-xs text-[var(--fog)]">
                          {t(
                            "Verification link not added yet",
                            "Tautan verifikasi belum ditambahkan"
                          )}
                        </p>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
