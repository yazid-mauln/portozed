"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import { BOTANICAL_EASE } from "@/components/motion/KineticPrimitives";
import {
  FLIGHT_TIMING,
  type PinguFlightController,
} from "@/components/ui/pinguFlight";
import { playPinguSound, unlockPinguAudio } from "@/lib/pinguAudio";

export function BootPreloader() {
  const prefersReduced = useReducedMotion();
  const { t, bootDone, markBootDone, scrollToTarget } = usePortfolio();

  const [displayCount, setDisplayCount] = useState(0);
  const [flightActive, setFlightActive] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastRoundedRef = useRef(0);

  const irisRadius = useMotionValue(-4);
  const irisSoft = useTransform(irisRadius, (r) => r + 2);
  const irisMask = useMotionTemplate`radial-gradient(circle at 50% 50%, transparent ${irisRadius}px, #000 ${irisSoft}px)`;

  useEffect(() => {
    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => markBootDone());
      return () => window.cancelAnimationFrame(id);
    }

    const html = document.documentElement;
    html.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const saveData = Boolean(conn?.saveData);

    let disposed = false;
    let cancelled = false;
    let rafId = 0;
    let timerA = 0;
    let timerB = 0;
    let timerC = 0;
    let timerD = 0;
    let timerSound = 0;
    let irisAnim: { stop: () => void } | null = null;
    let flightCtrl: PinguFlightController | null = null;
    let glbProgress = 0;

    const finishReveal = () => {
      html.style.overflow = "";
      setUnmounted(true);
      const hash = window.location.hash;
      if (hash.length > 1 && document.getElementById(hash.slice(1))) {
        window.requestAnimationFrame(() => scrollToTarget(hash));
      }
    };

    // Unlock AudioContext if visitor clicks/presses any key during preloader
    const onEarlyGesture = () => unlockPinguAudio();
    window.addEventListener("pointerdown", onEarlyGesture, { once: true });
    window.addEventListener("keydown", onEarlyGesture, { once: true });

    // Load pingu2.glb flight scene asynchronously (skipped on Data Saver)
    const flightPromise: Promise<PinguFlightController | null> = saveData
      ? Promise.resolve(null)
      : import("@/components/ui/pinguFlight")
          .then(({ createPinguFlight }) => {
            if (disposed || cancelled || !canvasRef.current) return null;
            return createPinguFlight(canvasRef.current, (ratio) => {
              glbProgress = Math.max(glbProgress, ratio);
            });
          })
          .then((ctrl) => {
            if (disposed || cancelled) {
              ctrl?.dispose();
              return null;
            }
            flightCtrl = ctrl;
            return ctrl;
          })
          .catch(() => null);

    const startReveal = (ctrl: PinguFlightController | null) => {
      if (disposed) return;
      setFlightActive(true);
      const maxR =
        Math.hypot(window.innerWidth, window.innerHeight) / 2 + 64;

      if (ctrl) {
        // BuiltByValentino synchronized Pingu2 flight + staged radial iris peephole
        ctrl.play();
        timerSound = window.setTimeout(() => {
          playPinguSound("opening");
        }, Math.round((FLIGHT_TIMING.land + 0.08) * 1000));
        const peepR = Math.min(window.innerWidth, window.innerHeight) * 0.22;
        const totalIris = FLIGHT_TIMING.diveStart + 1.15;
        const tLand = FLIGHT_TIMING.land / totalIris;
        const tOpen = (FLIGHT_TIMING.land + 0.55) / totalIris;
        const tPulse = FLIGHT_TIMING.diveStart / totalIris;

        irisAnim = animate(
          irisRadius,
          [-4, -4, peepR, peepR * 0.9, peepR * 1.45, maxR],
          {
            duration: totalIris,
            times: [
              0,
              tLand,
              tOpen,
              Math.max(tOpen + 0.05, tPulse - 0.08),
              Math.min(0.92, tPulse + 0.02),
              1,
            ],
            ease: [
              "linear",
              [0.2, 0.8, 0.3, 1],
              "easeInOut",
              [0.3, 0, 0.3, 1],
              [0.7, 0, 0.12, 1],
            ],
          }
        );

        // Trigger Hero kinetic reveal right as Pingu2 dives into the portal
        timerB = window.setTimeout(() => {
          markBootDone();
        }, Math.round((FLIGHT_TIMING.diveStart + 0.06) * 1000));

        // Dispose flight 3D scene right after Pingu2 clears the viewport
        timerC = window.setTimeout(() => {
          ctrl.dispose();
          flightCtrl = null;
        }, Math.round((FLIGHT_TIMING.total + 0.12) * 1000));

        // Unlock scroll, unmount overlay, and honor any deep-link hash
        timerD = window.setTimeout(
          finishReveal,
          Math.round((totalIris + 0.12) * 1000)
        );
      } else {
        // Dispose any late-resolving flight scene so slow networks never leak WebGL contexts
        cancelled = true;
        flightCtrl?.dispose();
        flightCtrl = null;

        irisAnim = animate(irisRadius, [-4, 48, 18, maxR], {
          duration: 1.4,
          times: [0, 0.22, 0.42, 1],
          ease: [
            [0.2, 0.8, 0.3, 1],
            [0.6, 0, 0.4, 1],
            [0.7, 0, 0.12, 1],
          ],
        });
        timerB = window.setTimeout(() => markBootDone(), 560);
        timerD = window.setTimeout(finishReveal, 1500);
      }
    };

    const start = performance.now();
    const minCountMs = 1150;

    const tickCount = (now: number) => {
      const elapsed = now - start;
      const baseRatio = 1 - Math.pow(1 - Math.min(1, elapsed / minCountMs), 3);
      const blended = Math.min(
        1,
        baseRatio * 0.8 + glbProgress * 0.2 + (elapsed >= minCountMs ? 0.2 : 0)
      );
      const rounded = Math.min(100, Math.round(blended * 100));

      if (rounded !== lastRoundedRef.current) {
        lastRoundedRef.current = rounded;
        setDisplayCount(rounded);
      }

      if (elapsed < minCountMs || rounded < 100) {
        rafId = requestAnimationFrame(tickCount);
        return;
      }

      // Wait briefly for pingu2.glb to finish compiling (hard 3.5s safety cap)
      timerA = window.setTimeout(() => {
        Promise.race([
          flightPromise,
          new Promise<null>((resolve) =>
            window.setTimeout(() => resolve(null), 3500)
          ),
        ]).then((ctrl) => {
          if (!disposed) startReveal(ctrl);
        });
      }, 180);
    };

    rafId = requestAnimationFrame(tickCount);

    return () => {
      disposed = true;
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointerdown", onEarlyGesture);
      window.removeEventListener("keydown", onEarlyGesture);
      window.clearTimeout(timerA);
      window.clearTimeout(timerB);
      window.clearTimeout(timerC);
      window.clearTimeout(timerD);
      window.clearTimeout(timerSound);
      irisAnim?.stop();
      flightCtrl?.dispose();
      flightCtrl = null;
      html.style.overflow = "";
    };
  }, [prefersReduced, markBootDone, irisRadius, scrollToTarget]);

  if (prefersReduced || unmounted || (bootDone && !flightActive)) {
    return null;
  }

  const formattedCount = String(displayCount).padStart(3, "0");

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{
          WebkitMaskImage: irisMask,
          maskImage: irisMask,
          pointerEvents: flightActive ? "none" : "auto",
        }}
        className="fixed inset-0 z-[100] flex flex-col justify-between bg-[var(--pine)] p-6 text-[var(--mint)] select-none sm:p-10"
      >
        {/* Top Tawf editorial framing + Valentino boot status */}
        <motion.div
          animate={{ opacity: flightActive ? 0 : 1 }}
          transition={{ duration: 0.28 }}
          className="flex items-start justify-between gap-4 text-xs font-semibold sm:text-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: BOTANICAL_EASE }}
            className="space-y-0.5"
          >
            <p className="tracking-[-0.02em] text-[var(--mint)]">
              Yazid Maulana Rizky
            </p>
            <p className="font-mono text-[11px] font-normal text-[var(--pine-muted)]">
              portfolio · v2026
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: BOTANICAL_EASE }}
            className="flex flex-col items-end gap-1 text-right"
          >
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mint)]">
              <span
                className="h-2 w-2 rounded-full bg-[var(--signal)]"
                aria-hidden="true"
              />
              {t("LOADING PORTFOLIO", "MEMUAT PORTOFOLIO")}
            </span>
            <span className="text-xs font-normal text-[var(--pine-muted)]">
              Software Engineer · Jakarta
            </span>
          </motion.div>
        </motion.div>

        {/* Bottom tagline + giant 3-digit counter + Tawf 1px hairline progress bar */}
        <motion.div
          animate={{ opacity: flightActive ? 0 : 1 }}
          transition={{ duration: 0.28 }}
        >
          <div className="flex items-end justify-between gap-4 sm:gap-8">
            <div className="min-w-0 overflow-hidden pb-1">
              <motion.p
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{
                  duration: 0.8,
                  delay: 0.2,
                  ease: BOTANICAL_EASE,
                }}
                className="font-display text-[clamp(1.1rem,3vw,2.35rem)] font-extrabold leading-[1.06] tracking-[-0.035em] text-[var(--mint)]"
              >
                {t(
                  "Web apps and connected tools, built in Jakarta.",
                  "Aplikasi web dan sistem terhubung dari Jakarta."
                )}
              </motion.p>
            </div>

            <span className="shrink-0 font-display text-[clamp(3.5rem,16vw,13rem)] font-extrabold leading-[0.8] tracking-[-0.06em] tabular-nums text-[var(--mint)]">
              {formattedCount}
            </span>
          </div>

          <div className="mt-6 h-px w-full overflow-hidden bg-[var(--mint)]/18">
            <div
              className="h-full origin-left bg-[var(--mint)] transition-transform duration-100 ease-out"
              style={{ transform: `scaleX(${displayCount / 100})` }}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Fullscreen transparent Three.js stage for pingu2.glb opening flight */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[101] h-full w-full"
      />
    </>
  );
}
