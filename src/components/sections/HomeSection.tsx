import { PROFILE } from "@/data/portfolio";
import {
  HeroScrollParallax,
  PinnedHeroOverlap,
  Reveal,
} from "@/components/motion/MotionPrimitives";
import { GreetingIntro } from "@/components/sections/GreetingIntro";
import { HeroProfileCard } from "@/components/sections/HeroProfileCard";

export function HomeSection() {
  const heroBand = (
    <div className="relative bg-[var(--bg-canvas)]">
      <div className="relative z-10 flex min-h-[calc(100svh-4rem)] w-full flex-col justify-between px-5 pb-8 pt-12 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <HeroScrollParallax exitY={-22} className="lg:col-span-7">
            <GreetingIntro />

            <h1
              id="home-heading"
              className="mt-4 text-balance text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1.03] tracking-[-0.03em] text-[var(--ink-primary)]"
            >
              <span className="block">Software Engineer</span>{" "}
              <span className="inline-flex items-baseline gap-2">
                <span>in Jakarta</span>
                <span
                  className="inline-block h-[0.7em] w-[0.06em] translate-y-[0.04em] rounded-full bg-[var(--accent)]"
                  aria-hidden="true"
                />
              </span>
            </h1>

            <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
              {PROFILE.summary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={PROFILE.primaryCta.href}
                className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-3 text-sm font-medium text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              >
                {PROFILE.primaryCta.label}
              </a>
              <a
                href={PROFILE.secondaryCta.href}
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[var(--border-control)] bg-white px-5 py-3 text-sm font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--ink-primary)] active:bg-[var(--surface-elevated)]"
              >
                {PROFILE.secondaryCta.label}
              </a>
            </div>
          </HeroScrollParallax>

          <HeroProfileCard />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <span className="text-xs text-[var(--ink-muted)]">
            {PROFILE.headline}
          </span>
          <a
            href="#capabilities"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--accent)]"
          >
            <span>Scroll to stack</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M8 3.5V12.5M4 8.5L8 12.5L12 8.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );

  const stackBand = (
    <div
      id="capabilities"
      className="scroll-mt-16 border-b border-t border-[var(--border-subtle)] bg-white py-16 sm:py-20"
    >
      <div className="w-full px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <h2 className="text-balance text-[clamp(1.625rem,3vw,2.125rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
                Built across web, APIs, and systems
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Core programming languages, backend and frontend frameworks, and
                daily engineering tools used in production internships and
                academic builds.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="surface-panel grid grid-cols-1 gap-6 p-6 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                    <h3 className="text-xs font-medium text-[var(--ink-muted)]">
                      Core technologies
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                      {PROFILE.skills.length}
                    </span>
                  </div>
                  <ul
                    className="mt-4 flex flex-wrap gap-2"
                    aria-label="Technical skills"
                  >
                    {PROFILE.skills.map((skill) => (
                      <li
                        key={skill}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1.5 text-sm font-medium text-[var(--ink-primary)]"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                    <h3 className="text-xs font-medium text-[var(--ink-muted)]">
                      Development tools
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                      {PROFILE.tools.length}
                    </span>
                  </div>
                  <ul
                    className="mt-4 flex flex-wrap gap-2"
                    aria-label="Development tools"
                  >
                    {PROFILE.tools.map((tool) => (
                      <li
                        key={tool}
                        className="rounded-md border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-sm text-[var(--ink-secondary)]"
                      >
                        {tool}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );

  return (
    <section
      id="home"
      tabIndex={-1}
      aria-labelledby="home-heading"
      className="relative"
    >
      <PinnedHeroOverlap hero={heroBand} cover={stackBand} />
    </section>
  );
}
