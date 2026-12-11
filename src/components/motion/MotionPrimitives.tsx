"use client";

import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

export const EDITORIAL_EASE: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

const PARALLAX_SPRING = {
  stiffness: 170,
  damping: 30,
  mass: 0.25,
};

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);

  return matches;
}

export function PortfolioMotionProvider({
  children,
}: {
  children: ReactNode;
}) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 10,
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.36, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.05,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 10 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.32, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface HeroScrollParallaxProps {
  children: ReactNode;
  className?: string;
  /** Distance in px to translate vertically as the hero scrolls out of view. */
  exitY?: number;
  desktopOnly?: boolean;
}

export function HeroScrollParallax({
  children,
  className,
  exitY = -36,
  desktopOnly = true,
}: HeroScrollParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const rawY = useTransform(scrollYProgress, (progress) => {
    if (prefersReduced || (desktopOnly && !isDesktop)) {
      return 0;
    }
    return progress * exitY;
  });

  const y = useSpring(rawY, PARALLAX_SPRING);

  return (
    <div ref={ref} className={`relative ${className ?? ""}`.trim()}>
      <motion.div style={{ y }} className="h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

interface ScrollTimelineRailProps {
  children: ReactNode;
  className?: string;
}

/**
 * Interactive scroll-linked timeline spine: draws the Cobalt accent line
 * down the neutral structural rail as the reader progresses through roles.
 */
export function ScrollTimelineRail({
  children,
  className,
}: ScrollTimelineRailProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 78%", "end 68%"],
  });

  const smoothScaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const tipTop = useTransform(smoothScaleY, (v) => `${(v * 100).toFixed(2)}%`);

  return (
    <div ref={ref} className={`relative ${className ?? ""}`.trim()}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 top-0 w-[2px] bg-[var(--border-subtle)]"
      >
        <motion.div
          style={{ scaleY: prefersReduced ? 1 : smoothScaleY }}
          className="h-full w-full origin-top bg-[var(--accent)] will-change-transform"
        />
        {!prefersReduced && (
          <motion.span
            style={{ top: tipTop }}
            className="absolute -left-[3px] h-2 w-2 -translate-y-1/2 rounded-full border border-[var(--accent)] bg-white"
          />
        )}
      </div>

      {children}
    </div>
  );
}

interface PinnedHeroOverlapProps {
  hero: ReactNode;
  cover: ReactNode;
}

/**
 * Pinned curtain transition: on desktop (>=1024px), keeps the Hero pinned
 * below the sticky navbar while gently receding as the Technical Stack band
 * glides up and covers it.
 */
export function PinnedHeroOverlap({ hero, cover }: PinnedHeroOverlapProps) {
  const coverRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isWideDesktop = useMediaQuery("(min-width: 1024px)");

  const { scrollYProgress } = useScroll({
    target: coverRef,
    offset: ["start end", "start 64px"],
  });

  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);

  const scale = useTransform(smoothProgress, (p) => {
    if (prefersReduced || !isWideDesktop) return 1;
    return 1 - p * 0.045;
  });

  const opacity = useTransform(smoothProgress, (p) => {
    if (prefersReduced || !isWideDesktop) return 1;
    return 1 - p * 0.5;
  });

  return (
    <div className="relative">
      <div className="lg:sticky lg:top-16 lg:z-0">
        <motion.div
          style={{ scale, opacity }}
          className="origin-top will-change-transform"
        >
          {hero}
        </motion.div>
      </div>
      <div ref={coverRef} className="relative z-10">
        {cover}
      </div>
    </div>
  );
}

interface PinnedSectionTrackProps {
  children: ReactNode;
  aside: ReactNode;
  totalItems: number;
  className?: string;
}

/**
 * Pinned 2-column section layout: pins the left header (`lg:sticky lg:top-24`)
 * with a live Cobalt progress bar and active step counter synced to the
 * scrolling right-hand column.
 */
export function PinnedSectionTrack({
  children,
  aside,
  totalItems,
  className,
}: PinnedSectionTrackProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 72%", "end 68%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const activeIndexLabel = useTransform(smoothProgress, (p) => {
    const idx = Math.min(
      totalItems,
      Math.max(1, Math.round(p * (totalItems - 1)) + 1)
    );
    return `${String(idx).padStart(2, "0")} / ${String(totalItems).padStart(2, "0")}`;
  });

  return (
    <div
      ref={trackRef}
      className={`relative grid grid-cols-1 gap-10 lg:grid-cols-12 ${className ?? ""}`.trim()}
    >
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-24">
          {aside}

          <div className="mt-6 hidden border-t border-[var(--border-subtle)] pt-4 lg:block">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-[var(--ink-muted)]">Progress</span>
              <motion.span className="font-mono tabular-nums text-[var(--ink-secondary)]">
                {activeIndexLabel}
              </motion.span>
            </div>
            <div
              className="mt-2.5 h-[2px] w-full rounded-full bg-[var(--border-subtle)]"
              aria-hidden="true"
            >
              <motion.div
                style={{ scaleX: prefersReduced ? 1 : smoothProgress }}
                className="h-full origin-left rounded-full bg-[var(--accent)] will-change-transform"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8">{children}</div>
    </div>
  );
}
