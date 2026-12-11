"use client";

import { CERTIFICATES, EDUCATION } from "@/data/portfolio";
import { trackPortfolioEvent } from "@/lib/analytics";
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export function EducationSection() {
  return (
    <section
      id="education"
      tabIndex={-1}
      aria-labelledby="education-heading"
      className="relative border-b border-[var(--border-subtle)] bg-white py-20 sm:py-24"
    >
      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="education-heading"
              className="text-balance text-[clamp(1.75rem,3.5vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[var(--ink-primary)]"
            >
              Education &amp; Certificates
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
              Academic foundation in Computer Science and Software Engineering,
              backed by industry and national web development certifications.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <Reveal delay={0.04} className="flex flex-col lg:col-span-6">
            <h3 className="text-xs font-medium text-[var(--ink-muted)]">
              Formal education
            </h3>
            <div className="surface-panel mt-3 flex flex-1 flex-col divide-y divide-[var(--border-subtle)]">
              {EDUCATION.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-1 flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-lg font-medium leading-snug text-[var(--ink-primary)]">
                        {item.institution}
                      </h4>
                      <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                        {item.period}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {item.program}
                    </p>
                  </div>
                  <p className="mt-4 text-xs text-[var(--ink-muted)]">
                    {item.location}
                  </p>
                </article>
              ))}
            </div>
          </Reveal>

          <div className="flex flex-col lg:col-span-6">
            <Reveal delay={0.04}>
              <h3 className="text-xs font-medium text-[var(--ink-muted)]">
                Certificates
              </h3>
            </Reveal>
            <StaggerGroup className="mt-3 grid flex-1 grid-cols-1 gap-4">
              {CERTIFICATES.map((cert) => (
                <StaggerItem key={cert.id} className="flex">
                  <article
                    className={`surface-panel flex flex-1 flex-col justify-between p-6 ${
                      cert.verificationUrl ? "surface-panel-interactive" : ""
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-medium tabular-nums text-[var(--ink-muted)]">
                          {cert.year}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)]">
                          {cert.issuer}
                        </span>
                      </div>

                      <h4 className="mt-2.5 text-balance text-lg font-medium leading-snug text-[var(--ink-primary)]">
                        {cert.title}
                      </h4>
                    </div>

                    <div className="mt-5 border-t border-[var(--border-subtle)] pt-3.5">
                      {cert.verificationUrl ? (
                        <a
                          href={cert.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackPortfolioEvent("certificate_verify_click", {
                              certificate: cert.id,
                            })
                          }
                          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 transition-colors duration-150 hover:text-[var(--accent-hover)]"
                        >
                          <span>Verify credential</span>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M6 3.5H12.5V10M12.5 3.5L4 12"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </a>
                      ) : (
                        <p className="text-xs text-[var(--ink-muted)]">
                          Credential verification link pending upload
                        </p>
                      )}
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
