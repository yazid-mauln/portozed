"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

export const BOTANICAL_EASE = [0.22, 1, 0.36, 1] as const;

interface MaskLinesProps {
  lines: ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  play?: boolean;
}

export function MaskLines({
  lines,
  className = "",
  lineClassName = "",
  delay = 0,
  stagger = 0.08,
  play,
}: MaskLinesProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <span className={`block ${className}`}>
        {lines.map((line, i) => (
          <span key={i} className={`block ${lineClassName}`}>
            {line}
          </span>
        ))}
      </span>
    );
  }

  return (
    <motion.span
      className={`block ${className}`}
      initial="hidden"
      {...(play === undefined
        ? {
            whileInView: "show",
            viewport: { once: true, amount: "some" },
          }
        : {
            animate: play ? "show" : "hidden",
          })}
    >
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className={`block will-change-transform ${lineClassName}`}
            variants={{
              hidden: { y: "105%", opacity: 0.001 },
              show: {
                y: "0%",
                opacity: 1,
                transition: {
                  duration: 0.78,
                  delay: delay + i * stagger,
                  ease: BOTANICAL_EASE,
                },
              },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

export function RollText({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`roll-clip ${className}`}>
      <span className="roll-track">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </span>
  );
}

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·";

export function ScrambleText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const spanRef = useRef<HTMLSpanElement>(null);
  const [scrambled, setScrambled] = useState<{
    source: string;
    value: string;
  } | null>(null);
  const latestText = useRef(text);

  useEffect(() => {
    latestText.current = text;
  }, [text]);

  useEffect(() => {
    const el = spanRef.current;
    if (!el || prefersReduced) return;

    const host = el.closest("[data-scramble-host]") ?? el;
    let rafId = 0;

    const runScramble = () => {
      cancelAnimationFrame(rafId);
      const target = latestText.current;
      const start = performance.now();
      const duration = Math.min(460, Math.max(260, target.length * 16));

      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const locked = Math.floor(progress * target.length);

        let next = "";
        for (let i = 0; i < target.length; i++) {
          const ch = target[i];
          if (i < locked || ch === " " || ch === "·" || ch === "–") {
            next += ch;
          } else {
            next +=
              SCRAMBLE_GLYPHS[
                (Math.floor(now / 36) + i * 7) % SCRAMBLE_GLYPHS.length
              ];
          }
        }

        if (progress < 1) {
          setScrambled({ source: target, value: next });
          rafId = requestAnimationFrame(tick);
        } else {
          setScrambled(null);
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    host.addEventListener("pointerenter", runScramble);
    return () => {
      cancelAnimationFrame(rafId);
      host.removeEventListener("pointerenter", runScramble);
    };
  }, [prefersReduced]);

  const display =
    scrambled && scrambled.source === text ? scrambled.value : text;

  return (
    <span ref={spanRef} className={className}>
      {display}
    </span>
  );
}

interface MagneticPillProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticPill({
  children,
  className = "",
  strength = 0.22,
}: MagneticPillProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(Math.max(-9, Math.min(9, dx * strength)));
    y.set(Math.max(-9, Math.min(9, dy * strength)));
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (prefersReduced) {
    return <div className={`inline-block ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function Reveal({
  children,
  delay = 0,
  y = 22,
  className,
}: RevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.72, delay, ease: BOTANICAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function useJakartaTime(withSeconds = false): string {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        ...(withSeconds ? { second: "2-digit" } : {}),
        hour12: false,
      }).format(new Date());

    const initId = window.setTimeout(() => setTime(format()), 0);
    const id = window.setInterval(
      () => setTime(format()),
      withSeconds ? 1000 : 30_000
    );
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(id);
    };
  }, [withSeconds]);

  return time;
}
