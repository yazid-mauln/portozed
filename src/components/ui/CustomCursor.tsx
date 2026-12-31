"use client";

import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { usePortfolio } from "@/components/providers/PortfolioContext";

export function CustomCursor() {
  const prefersReduced = useReducedMotion();
  const { activeTheme, bootDone } = usePortfolio();
  const [finePointer, setFinePointer] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);
  const x = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.45 });

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!finePointer || prefersReduced || !bootDone) return;

    let shown = false;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!shown) {
        shown = true;
        setVisible(true);
      }
    };

    const onOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest<HTMLElement>(
        "a, button, [data-cursor]"
      );
      setHoverInteractive(Boolean(interactive));
      const label =
        target?.closest<HTMLElement>("[data-cursor]")?.getAttribute(
          "data-cursor"
        ) ?? null;
      setCursorLabel(label);
    };

    const onLeave = () => {
      shown = false;
      setVisible(false);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [finePointer, prefersReduced, bootDone, rawX, rawY]);

  if (!finePointer || prefersReduced || !bootDone) {
    return null;
  }

  const dark = activeTheme === "pine";
  const size = cursorLabel ? 84 : hoverInteractive ? 48 : 24;

  const filledStyle = dark
    ? "border-[var(--mint)]/70 bg-[var(--mint)] text-[var(--pine)]"
    : "border-[var(--pine)]/60 bg-[var(--pine)] text-[var(--mint)]";

  const hollowStyle = dark
    ? "border-[var(--mint)]/55 bg-transparent"
    : "border-[var(--pine)]/40 bg-transparent";

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      className="pointer-events-none fixed left-0 top-0 z-[90]"
    >
      <motion.div
        animate={{
          width: size,
          height: size,
          opacity: visible ? 1 : 0,
        }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-colors duration-300 ${
          cursorLabel ? filledStyle : hollowStyle
        }`}
      >
        {cursorLabel && (
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
            {cursorLabel}
          </span>
        )}
      </motion.div>
    </motion.div>
  );
}
