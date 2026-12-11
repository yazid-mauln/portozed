"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";
import { trackPortfolioEvent } from "@/lib/analytics";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import {
  ArcGallery,
  type ArcGalleryHandle,
  type ArcItem,
} from "@/components/ui/arc-gallery";

const PROJECT_ARTWORK: Record<string, string> = {
  danadyaksa: "/projects/danadyaksa.svg",
  dybro: "/projects/dybro.svg",
  bangundev: "/projects/bangundev.svg",
  jenius: "/projects/jenius.svg",
};

const PROJECT_CAPTIONS: Record<string, string> = {
  danadyaksa:
    "POS and General Ledger web platform built to simplify daily MSME accounting",
  dybro:
    "IoT sensor hardware paired with a mobile app to monitor study focus telemetry",
  bangundev:
    "Responsive React.js frontend connected to dynamic backend REST APIs",
  jenius:
    "End-to-end Figma UI/UX prototype across learning, testimony, and sign-up flows",
};

function ProjectLinksRow({ project }: { project: ProjectItem }) {
  const activeLinks = [
    project.links.demoUrl
      ? { label: "Live demo", href: project.links.demoUrl }
      : null,
    project.links.repoUrl
      ? { label: "Repository", href: project.links.repoUrl }
      : null,
    project.links.figmaUrl
      ? { label: "Figma prototype", href: project.links.figmaUrl }
      : null,
  ].filter((item): item is { label: string; href: string } => item !== null);

  if (activeLinks.length === 0) {
    return (
      <span className="text-xs text-[var(--ink-muted)]">
        External links pending upload
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {activeLinks.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackPortfolioEvent("project_link_click", {
              project: project.id,
              kind: link.label,
            })
          }
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 transition-colors duration-150 hover:text-[var(--accent-hover)]"
        >
          <span>{link.label}</span>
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
      ))}
    </div>
  );
}

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const runwayRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<ArcGalleryHandle>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const arcItems: ArcItem[] = useMemo(
    () =>
      PROJECTS.map((project) => ({
        image:
          project.thumbnailPath ||
          PROJECT_ARTWORK[project.id] ||
          "/projects/danadyaksa.svg",
        title: project.title,
        caption: PROJECT_CAPTIONS[project.id] || project.summary,
        href: `#project-${project.id}`,
      })),
    []
  );

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start 64px", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (prefersReduced) return;
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    galleryRef.current?.setScrollOffset(latest * (PROJECTS.length - 0.5));
  });

  useEffect(() => {
    if (!selectedProject) {
      return;
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProject(null);
        lastTriggerRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProject]);

  const handleOpenProject = useCallback(
    (project: ProjectItem, trigger?: HTMLElement | null) => {
      lastTriggerRef.current = trigger ?? null;
      setSelectedProject(project);
      trackPortfolioEvent("project_open", { project: project.id });
    },
    []
  );

  const handleSelectArcItem = useCallback(
    (_item: ArcItem, index: number) => {
      const project = PROJECTS[index];
      if (project) {
        handleOpenProject(project, document.activeElement as HTMLElement | null);
      }
    },
    [handleOpenProject]
  );

  const handleCloseModal = () => {
    setSelectedProject(null);
    lastTriggerRef.current?.focus();
  };

  return (
    <section
      id="projects"
      tabIndex={-1}
      aria-labelledby="projects-heading"
      className="relative scroll-mt-16 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
    >
      <div
        ref={runwayRef}
        className={prefersReduced ? "relative" : "relative md:h-[235svh]"}
      >
        <div
          className={
            prefersReduced
              ? "relative"
              : "relative md:sticky md:top-16 md:h-[calc(100svh-4rem)]"
          }
        >
          <ArcGallery
            ref={galleryRef}
            items={arcItems}
            curve={1}
            split={1}
            parallax={1}
            ratio={1.48}
            accent="#111827"
            ink="#4b5565"
            titleWeight={500}
            captionWeight={400}
            wheelMode="horizontal-only"
            stageClassName="h-[calc(100svh-4rem)] min-h-[540px]"
            onSelect={handleSelectArcItem}
            cursor={
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-medium text-white shadow-[0_8px_24px_rgba(17,24,39,0.18)]">
                View
              </span>
            }
          >
            {/* Quiet edge-to-edge section header */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 w-full px-5 pt-7 sm:px-8 sm:pt-9 lg:px-12">
              <div className="flex flex-col gap-2.5 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end sm:justify-between">
                <h2
                  id="projects-heading"
                  className="text-balance text-[clamp(1.75rem,3.5vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[var(--ink-primary)]"
                >
                  Projects
                </h2>
                <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Four featured engineering and product design works spanning
                  business finance, IoT hardware integration, React.js web apps,
                  and UI/UX prototyping.
                </p>
              </div>
            </div>
          </ArcGallery>
        </div>
      </div>

      {/* Accessible detail modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            key="project-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 p-4 text-[var(--ink-primary)]"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                handleCloseModal();
              }
            }}
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 6 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-[0_16px_40px_rgba(17,24,39,0.14)]"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <p className="text-xs font-medium text-[var(--ink-muted)]">
                    {selectedProject.category} · {selectedProject.period}
                  </p>
                  <h3
                    id="project-modal-title"
                    className="mt-1.5 text-2xl font-medium leading-tight text-[var(--ink-primary)]"
                  >
                    {selectedProject.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                    {selectedProject.role}
                  </p>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={handleCloseModal}
                  aria-label="Close project details"
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-control)] bg-white px-3 text-sm font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <span>Close</span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              <div className="mt-5 space-y-5">
                <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      selectedProject.thumbnailPath ||
                      PROJECT_ARTWORK[selectedProject.id] ||
                      "/projects/danadyaksa.svg"
                    }
                    alt={`${selectedProject.title} system schematic`}
                    width={1200}
                    height={810}
                    className="aspect-[1.48/1] w-full object-cover"
                  />
                </div>

                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {selectedProject.summary}
                </p>

                <div>
                  <h4 className="text-xs font-medium text-[var(--ink-muted)]">
                    Key scope and outcomes
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-sm text-[var(--ink-primary)]">
                    {selectedProject.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink-muted)]/60"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-medium text-[var(--ink-muted)]">
                    Technologies and disciplines
                  </h4>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {selectedProject.techStack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedProject.pendingNote && (
                  <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {selectedProject.pendingNote}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                <ProjectLinksRow project={selectedProject} />
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="inline-flex min-h-11 items-center rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-medium text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
