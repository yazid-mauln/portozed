import { EXPERIENCE } from "@/data/portfolio";
import {
  PinnedSectionTrack,
  Reveal,
  ScrollTimelineRail,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export function ExperienceSection() {
  return (
    <section
      id="experience"
      tabIndex={-1}
      aria-labelledby="experience-heading"
      className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 sm:py-24"
    >
      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-12">
        <PinnedSectionTrack
          totalItems={EXPERIENCE.length}
          aside={
            <Reveal>
              <h2
                id="experience-heading"
                className="text-balance text-[clamp(1.75rem,3.5vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[var(--ink-primary)]"
              >
                Experience
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Ordered chronologically from current roles to earlier backend
                engineering experience.
              </p>
            </Reveal>
          }
        >
          <ScrollTimelineRail>
            <StaggerGroup>
              <ol className="space-y-6 pl-5 sm:pl-7">
                {EXPERIENCE.map((item, idx) => {
                  const isCurrent = item.period
                    .toLowerCase()
                    .includes("present");
                  return (
                    <li key={item.id} className="relative">
                      <StaggerItem>
                        <span
                          className={`absolute -left-[24px] top-6 z-10 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-canvas)] sm:-left-[32px] ${
                            isCurrent
                              ? "bg-[var(--accent)]"
                              : "bg-[var(--ink-muted)]/60"
                          }`}
                          aria-hidden="true"
                        />

                        <article className="surface-panel p-6">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                            <h3 className="text-lg font-medium leading-snug text-[var(--ink-primary)]">
                              {item.company}
                            </h3>
                            <div className="flex shrink-0 items-center gap-2.5">
                              {isCurrent && (
                                <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent)]">
                                  Current
                                </span>
                              )}
                              <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                                {item.period}
                              </span>
                            </div>
                          </div>

                          <p className="mt-1 text-sm font-medium text-[var(--ink-secondary)]">
                            {item.role}
                          </p>

                          {item.projectTag && (
                            <p className="mt-3 inline-block rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1 text-xs text-[var(--ink-secondary)]">
                              Scope: {item.projectTag}
                            </p>
                          )}

                          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                            {item.bullets.map((bullet) => (
                              <li
                                key={bullet}
                                className="flex items-start gap-2.5"
                              >
                                <span
                                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink-muted)]/50"
                                  aria-hidden="true"
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>

                          {idx === 0 && (
                            <p className="mt-5 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--ink-muted)]">
                              Production enterprise web system for Ministry of
                              Trade operations
                            </p>
                          )}
                        </article>
                      </StaggerItem>
                    </li>
                  );
                })}
              </ol>
            </StaggerGroup>
          </ScrollTimelineRail>
        </PinnedSectionTrack>
      </div>
    </section>
  );
}
