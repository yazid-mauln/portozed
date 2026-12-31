"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  cubicBezier,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";
import {
  BOARD,
  BOARD_PLACEMENTS,
  clampBoardPos,
  computeCordSegments,
  createInitialPositions,
  type BoardPlacement,
  type CardPositions,
} from "@/lib/portfolioLogic";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import { BOTANICAL_EASE } from "@/components/motion/KineticPrimitives";

interface CameraStop {
  id: string;
  labelEn: string;
  labelId: string;
  x: number;
  y: number;
  z: number;
  t: readonly [number, number];
}

const CAMERA_STOPS: CameraStop[] = [
  {
    id: "intro",
    labelEn: "Start",
    labelId: "Mulai",
    x: 470,
    y: 800,
    z: 1.0,
    t: [0.0, 0.07],
  },
  {
    id: "danadyaksa",
    labelEn: "01 Danadyaksa",
    labelId: "01 Danadyaksa",
    x: 1245,
    y: 350,
    z: 1.12,
    t: [0.14, 0.2],
  },
  {
    id: "dybro",
    labelEn: "02 Dybro",
    labelId: "02 Dybro",
    x: 1885,
    y: 415,
    z: 1.12,
    t: [0.27, 0.33],
  },
  {
    id: "bangundev",
    labelEn: "03 BangunDev",
    labelId: "03 BangunDev",
    x: 2535,
    y: 360,
    z: 1.12,
    t: [0.4, 0.46],
  },
  {
    id: "jenius",
    labelEn: "04 Jenius",
    labelId: "04 Jenius",
    x: 2495,
    y: 1150,
    z: 1.12,
    t: [0.53, 0.59],
  },
  {
    id: "bagidunia",
    labelEn: "05 Bagi Dunia",
    labelId: "05 Bagi Dunia",
    x: 1845,
    y: 1215,
    z: 1.12,
    t: [0.66, 0.72],
  },
  {
    id: "anized",
    labelEn: "06 Anized",
    labelId: "06 Anized",
    x: 1195,
    y: 1155,
    z: 1.12,
    t: [0.79, 0.85],
  },
  {
    id: "all",
    labelEn: "All",
    labelId: "Semua",
    x: 1480,
    y: 840,
    z: 0.49,
    t: [0.91, 1.0],
  },
];

const CAMERA_EASE = cubicBezier(0.65, 0, 0.35, 1);
const STOP_INPUTS = CAMERA_STOPS.flatMap((s) => [s.t[0], s.t[1]]);
const STOP_XS = CAMERA_STOPS.flatMap((s) => [s.x, s.x]);
const STOP_YS = CAMERA_STOPS.flatMap((s) => [s.y, s.y]);
const STOP_ZS = CAMERA_STOPS.flatMap((s) => [s.z, s.z]);
const STOP_EASES = STOP_INPUTS.slice(1).map((_, idx) =>
  idx % 2 === 0 ? (v: number) => v : CAMERA_EASE
);

function BoardPin({ dragging = false }: { dragging?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -top-3 left-1/2 z-30 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border bg-[var(--paper-2)] transition-transform duration-200 ${
        dragging
          ? "scale-125 border-[var(--signal)] shadow-[0_10px_18px_-4px_rgba(169,62,24,0.55)]"
          : "border-[var(--pine)]/28 shadow-[0_6px_14px_-4px_rgba(22,20,18,0.42)]"
      }`}
    >
      <span
        className={`h-2.5 w-2.5 rounded-full transition-colors ${
          dragging ? "bg-[var(--signal)]" : "bg-[var(--moss)]"
        }`}
      />
    </span>
  );
}

function DragGripDots() {
  return (
    <svg
      width="14"
      height="10"
      viewBox="0 0 14 10"
      fill="none"
      aria-hidden="true"
      className="shrink-0 opacity-45 transition-opacity group-hover:opacity-85"
    >
      <circle cx="2" cy="2" r="1.3" fill="currentColor" />
      <circle cx="7" cy="2" r="1.3" fill="currentColor" />
      <circle cx="12" cy="2" r="1.3" fill="currentColor" />
      <circle cx="2" cy="8" r="1.3" fill="currentColor" />
      <circle cx="7" cy="8" r="1.3" fill="currentColor" />
      <circle cx="12" cy="8" r="1.3" fill="currentColor" />
    </svg>
  );
}

function ProjectBoardCard({
  project,
  active,
  draggableMode = false,
  isDragging = false,
  onInspect,
  onFocusCard,
  onDragPointerDown,
  onKeyboardNudge,
}: {
  project: ProjectItem;
  active: boolean;
  draggableMode?: boolean;
  isDragging?: boolean;
  onInspect: (project: ProjectItem, trigger: HTMLElement | null) => void;
  onFocusCard?: () => void;
  onDragPointerDown?: (e: React.PointerEvent<HTMLElement>) => void;
  onKeyboardNudge?: (dx: number, dy: number) => void;
}) {
  const { lang, t } = usePortfolio();

  const cardClasses = `group relative block w-full rounded-[24px] border bg-[var(--paper-2)] p-4 text-left select-none transition-shadow duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--moss)] focus-visible:ring-offset-4 ${
    isDragging
      ? "cursor-grabbing border-[var(--moss)] shadow-[0_42px_90px_-24px_rgba(22,20,18,0.55)]"
      : active
        ? `${draggableMode ? "cursor-grab" : "cursor-pointer"} border-[var(--pine)]/32 shadow-[0_32px_70px_-34px_rgba(22,20,18,0.45)]`
        : `${draggableMode ? "cursor-grab" : "cursor-pointer"} border-[var(--pine)]/16 shadow-[0_14px_34px_-26px_rgba(22,20,18,0.2)] hover:border-[var(--pine)]/30`
  }`;

  const innerContent = (
    <>
      <BoardPin dragging={isDragging} />

      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--moss)]">
          {draggableMode && <DragGripDots />}
          <span>{project.index}</span>
          <span className="text-[var(--pine)]/25">/</span>
          <span>{project.category[lang]}</span>
        </span>
        <span className="rounded-full bg-[var(--mint)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--pine)]">
          {project.period[lang]}
        </span>
      </div>

      <div
        className={`overflow-hidden rounded-[16px] border border-[var(--pine)]/12 bg-[var(--paper)] transition-opacity duration-500 ${
          active || isDragging
            ? "opacity-100"
            : "opacity-88 group-hover:opacity-100 group-focus-visible:opacity-100"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.thumbnailPath}
          alt={t(`${project.title} preview`, `Pratinjau ${project.title}`)}
          width={1200}
          height={810}
          draggable={false}
          className="pointer-events-none aspect-[1.52/1] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-2xl font-extrabold tracking-[-0.035em] text-[var(--pine)]">
            {project.title}
          </h3>
          {draggableMode ? (
            <button
              type="button"
              data-no-drag="true"
              data-cursor={t("Inspect", "Lihat")}
              onClick={(e) => {
                e.stopPropagation();
                onInspect(project, e.currentTarget);
              }}
              className="inline-flex min-h-9 items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--moss)] transition-colors hover:bg-[var(--mint)] hover:text-[var(--pine)]"
            >
              <span>{t("Details", "Detail")}</span>
              <span aria-hidden="true">↗</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--moss)] transition-transform duration-300 group-hover:translate-x-1">
              <span>{t("Details", "Detail")}</span>
              <span aria-hidden="true">↗</span>
            </span>
          )}
        </div>

        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--fog)]">
          {project.caption[lang]}
        </p>

        <ul className="mt-3.5 flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 3).map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-[var(--pine)]/12 bg-[var(--paper)] px-2.5 py-1 font-mono text-[10.5px] font-medium text-[var(--pine)]"
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </>
  );

  if (!draggableMode) {
    return (
      <button
        type="button"
        onClick={(e) => onInspect(project, e.currentTarget)}
        onFocus={onFocusCard}
        data-cursor={t("Inspect", "Lihat")}
        className={cardClasses}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <article
      tabIndex={0}
      aria-roledescription={t("draggable project card", "kartu proyek dapat diseret")}
      aria-label={t(
        `${project.title}. Drag or use arrow keys to move card and stretch cord, or press Enter to inspect details.`,
        `${project.title}. Seret atau gunakan tombol panah untuk menggeser kartu dan menarik tali, atau tekan Enter untuk melihat detail.`
      )}
      data-cursor={isDragging ? t("Drop", "Lepas") : t("Drag", "Geser")}
      onPointerDown={onDragPointerDown}
      onFocus={onFocusCard}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onInspect(project, e.currentTarget);
          return;
        }
        if (!onKeyboardNudge) return;
        const step = e.shiftKey ? 80 : 32;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          onKeyboardNudge(-step, 0);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          onKeyboardNudge(step, 0);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          onKeyboardNudge(0, -step);
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          onKeyboardNudge(0, step);
        }
      }}
      className={cardClasses}
      style={{ touchAction: "none" }}
    >
      {innerContent}
    </article>
  );
}

function SpatialCameraBoard({
  progress,
  activeStop,
  isAllShown,
  tiltX,
  tiltY,
  positions,
  draggingId,
  dragZMap,
  dragVelocityTilt,
  onStartDrag,
  onKeyboardNudge,
  onInspect,
  onJumpToStop,
  scaleRef,
}: {
  progress: MotionValue<number>;
  activeStop: number;
  isAllShown: boolean;
  tiltX: MotionValue<number>;
  tiltY: MotionValue<number>;
  positions: CardPositions;
  draggingId: string | null;
  dragZMap: Record<string, number>;
  dragVelocityTilt: number;
  onStartDrag: (
    placement: BoardPlacement,
    project: ProjectItem,
    e: React.PointerEvent<HTMLElement>
  ) => void;
  onKeyboardNudge: (placement: BoardPlacement, dx: number, dy: number) => void;
  onInspect: (project: ProjectItem, trigger: HTMLElement | null) => void;
  onJumpToStop: (stopIndex: number) => void;
  scaleRef: React.MutableRefObject<number>;
}) {
  const { t } = usePortfolio();

  const vpW = useMotionValue(
    typeof window !== "undefined" ? window.innerWidth : 1440
  );
  const vpH = useMotionValue(
    typeof window !== "undefined" ? window.innerHeight : 900
  );
  const vpFit = useMotionValue(
    typeof window !== "undefined"
      ? Math.min(window.innerWidth / 1500, window.innerHeight / 950)
      : 0.94
  );

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      vpW.set(w);
      vpH.set(h);
      vpFit.set(Math.min(w / 1500, h / 950));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [vpW, vpH, vpFit]);

  const camX = useTransform(progress, STOP_INPUTS, STOP_XS, {
    ease: STOP_EASES,
  });
  const camY = useTransform(progress, STOP_INPUTS, STOP_YS, {
    ease: STOP_EASES,
  });
  const camZ = useTransform(progress, STOP_INPUTS, STOP_ZS, {
    ease: STOP_EASES,
  });

  const scale = useTransform(
    [camZ, vpFit],
    ([z, fit]: number[]) => fit * z
  );

  useMotionValueEvent(scale, "change", (latest) => {
    scaleRef.current = latest || 1;
  });

  useEffect(() => {
    scaleRef.current = scale.get() || 1;
  }, [scale, scaleRef]);

  const boardX = useTransform(
    [camX, scale, tiltX, vpW],
    ([cx, sc, tx, w]: number[]) => w / 2 - cx * sc - tx * 18
  );
  const boardY = useTransform(
    [camY, scale, tiltY, vpH],
    ([cy, sc, ty, h]: number[]) => h / 2 - cy * sc - ty * 12
  );

  const projectById = useMemo(
    () => new Map(PROJECTS.map((p) => [p.id, p])),
    []
  );

  // Live elastic catenary cord geometry recalculated whenever any card moves
  const { pins, segments } = useMemo(
    () => computeCordSegments(positions),
    [positions]
  );

  return (
    <motion.div
      style={{
        x: boardX,
        y: boardY,
        scale,
        originX: 0,
        originY: 0,
        width: BOARD.w,
        height: BOARD.h,
      }}
      className="dot-grid-board absolute left-0 top-0 will-change-transform"
    >
      {/* Intro anchor on left side of the spatial board */}
      <div className="absolute" style={{ left: 100, top: 530, width: 730 }}>
        <p className="font-mono text-sm font-semibold uppercase tracking-[0.14em] text-[var(--moss)]">
          {t("Selected Work · 06 Projects", "Karya Pilihan · 06 Proyek")}
        </p>
        <h2
          id="projects-heading"
          className="mt-4 font-display text-[90px] font-extrabold leading-[0.92] tracking-[-0.055em] text-[var(--pine)]"
        >
          {t("Six real projects,", "Enam proyek nyata,")}
          <br />
          <span className="font-serif font-semibold italic text-[var(--moss)]">
            {t("up close.", "dari dekat.")}
          </span>
        </h2>
        <p className="mt-6 max-w-[34em] text-[20px] leading-relaxed text-[var(--fog)]">
          {t(
            "Scroll through each project one by one. Once all six appear together at the end, grab any card to move it around and pull the cord.",
            "Gulir untuk melihat tiap proyek satu per satu. Begitu keenamnya muncul bersamaan di akhir, tarik kartu mana pun untuk menggesernya dan mengulur talinya."
          )}
        </p>
      </div>

      {/* Live Elastic Hanging Cord SVG (stretches & shortens dynamically as cards move!) */}
      <svg
        aria-hidden="true"
        width={BOARD.w}
        height={BOARD.h}
        className="pointer-events-none absolute inset-0 z-10 overflow-visible"
      >
        {/* Soft dropped cord shadow for physical gallery depth */}
        {segments.map((seg, idx) => (
          <path
            key={`shadow-${idx}`}
            d={seg.shadowD}
            fill="none"
            stroke="rgba(22, 20, 18, 0.13)"
            strokeWidth={seg.strokeWidth + 1.5}
            strokeLinecap="round"
          />
        ))}

        {/* Elastic Terracotta / Signal cord whose tension reacts to distance */}
        {segments.map((seg, idx) => {
          const isTaut = seg.stretchRatio > 1.28;
          const isReached = activeStop >= idx + 1 || draggingId !== null;
          return (
            <path
              key={`cord-${idx}`}
              d={seg.d}
              fill="none"
              stroke={
                isTaut
                  ? "#ff4f1f"
                  : isReached
                    ? "#a93e18"
                    : "rgba(169, 62, 24, 0.55)"
              }
              strokeWidth={seg.strokeWidth}
              strokeDasharray={isReached ? undefined : "10 8"}
              strokeLinecap="round"
            />
          );
        })}

        {/* Intro origin brass tack */}
        <circle
          cx={pins[0][0]}
          cy={pins[0][1]}
          r="9"
          fill="#fdfbf7"
          stroke="#161412"
          strokeWidth="2.5"
        />
        <circle cx={pins[0][0]} cy={pins[0][1]} r="4" fill="#a93e18" />
      </svg>

      {/* Six pinned project plates (draggable only once all projects are shown at the end) */}
      {BOARD_PLACEMENTS.map((place) => {
        const project = projectById.get(place.id);
        if (!project) return null;
        const pos = positions[place.id] ?? { x: place.x, y: place.y };
        const isDragging = isAllShown && draggingId === place.id;
        const isFocused = activeStop === place.chapter || isAllShown;
        const zIndex = isDragging ? 40 : 20 + (dragZMap[place.id] ?? 0);

        return (
          <motion.div
            key={place.id}
            animate={{
              x: pos.x,
              y: pos.y,
              scale: isDragging
                ? 1.055
                : activeStop === place.chapter
                  ? 1.03
                  : isFocused
                    ? 1
                    : 0.97,
              rotate: isDragging
                ? Math.max(-7, Math.min(7, dragVelocityTilt))
                : place.rotate,
            }}
            transition={
              isDragging
                ? {
                    x: { duration: 0 },
                    y: { duration: 0 },
                    scale: { type: "spring", stiffness: 360, damping: 26 },
                    rotate: { type: "spring", stiffness: 280, damping: 22 },
                  }
                : {
                    type: "spring",
                    stiffness: 240,
                    damping: 26,
                    mass: 0.7,
                  }
            }
            style={{
              left: 0,
              top: 0,
              width: place.w,
              zIndex,
            }}
            className="absolute"
          >
            <ProjectBoardCard
              project={project}
              active={activeStop === place.chapter}
              draggableMode={isAllShown}
              isDragging={isDragging}
              onInspect={onInspect}
              onDragPointerDown={
                isAllShown ? (e) => onStartDrag(place, project, e) : undefined
              }
              onKeyboardNudge={
                isAllShown
                  ? (dx, dy) => onKeyboardNudge(place, dx, dy)
                  : undefined
              }
              onFocusCard={() => {
                if (activeStop !== place.chapter && !isAllShown) {
                  onJumpToStop(place.chapter);
                }
              }}
            />
          </motion.div>
        );
      })}
    </motion.div>
  );
}

/**
 * Dedicated desktop runner mounted ONLY when `useSpatialMode` is true so
 * `useScroll({ target: runwayRef })` always binds to a hydrated DOM element.
 */
function SpatialBoardRunner({
  onInspect,
}: {
  onInspect: (project: ProjectItem, trigger: HTMLElement | null) => void;
}) {
  const { lang, t, scrollToTarget } = usePortfolio();
  const [activeStop, setActiveStop] = useState(0);
  const [positions, setPositions] = useState<CardPositions>(
    createInitialPositions
  );
  const [hasMoved, setHasMoved] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragZMap, setDragZMap] = useState<Record<string, number>>({});
  const [dragVelocityTilt, setDragVelocityTilt] = useState(0);

  const runwayRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef<number>(1);
  const zCounterRef = useRef<number>(1);
  const isAllShown = activeStop === CAMERA_STOPS.length - 1;
  const isAllShownRef = useRef(isAllShown);
  const activeDragCancelRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isAllShownRef.current = isAllShown;
    if (!isAllShown && activeDragCancelRef.current) {
      activeDragCancelRef.current();
    }
  }, [isAllShown]);

  useEffect(() => {
    return () => {
      activeDragCancelRef.current?.();
    };
  }, []);

  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, { stiffness: 120, damping: 24 });
  const tiltY = useSpring(rawTiltY, { stiffness: 120, damping: 24 });

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    let next = 0;
    CAMERA_STOPS.forEach((stop, idx) => {
      const threshold =
        idx === CAMERA_STOPS.length - 1 ? stop.t[0] - 0.005 : stop.t[0] - 0.04;
      if (latest >= threshold) {
        next = idx;
      }
    });
    setActiveStop((prev) => (prev === next ? prev : next));
  });

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingId || e.pointerType !== "mouse") return;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    rawTiltX.set(nx);
    rawTiltY.set(ny);
  };

  const handleStartDrag = useCallback(
    (
      placement: BoardPlacement,
      project: ProjectItem,
      e: React.PointerEvent<HTMLElement>
    ) => {
      if (!isAllShownRef.current) return;
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-no-drag="true"]')) return;

      // Cancel any prior active drag (e.g. second finger on a touchscreen laptop)
      activeDragCancelRef.current?.();

      const cardEl = e.currentTarget;
      const pointerId = e.pointerId;
      const startClientX = e.clientX;
      const startClientY = e.clientY;
      let prevClientX = startClientX;

      const origin = positions[placement.id] ?? {
        x: placement.x,
        y: placement.y,
      };
      let movedBeyondThreshold = false;

      try {
        cardEl.setPointerCapture(pointerId);
      } catch {
        // Ignore if capture unsupported
      }

      zCounterRef.current += 1;
      const nextZ = zCounterRef.current;
      setDragZMap((prev) => ({ ...prev, [placement.id]: nextZ }));

      const cleanup = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onEnd);
        window.removeEventListener("pointercancel", onEnd);
        activeDragCancelRef.current = null;
        try {
          if (cardEl.hasPointerCapture(pointerId)) {
            cardEl.releasePointerCapture(pointerId);
          }
        } catch {
          // Ignore
        }
        setDraggingId(null);
        setDragVelocityTilt(0);
      };

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        if (!isAllShownRef.current) {
          cleanup();
          return;
        }
        const dxScreen = ev.clientX - startClientX;
        const dyScreen = ev.clientY - startClientY;
        const dist = Math.hypot(dxScreen, dyScreen);

        if (!movedBeyondThreshold && dist > 6) {
          movedBeyondThreshold = true;
          setDraggingId(placement.id);
          setHasMoved(true);
        }

        if (!movedBeyondThreshold) return;

        const invScale = 1 / Math.max(0.25, scaleRef.current);
        const clamped = clampBoardPos(
          origin.x + dxScreen * invScale,
          origin.y + dyScreen * invScale,
          placement.w
        );

        const vx = ev.clientX - prevClientX;
        prevClientX = ev.clientX;
        setDragVelocityTilt(Math.max(-6.5, Math.min(6.5, vx * 0.35)));
        setPositions((prev) => ({
          ...prev,
          [placement.id]: clamped,
        }));
      };

      const onEnd = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        cleanup();

        if (!movedBeyondThreshold) {
          onInspect(project, cardEl);
        }
      };

      activeDragCancelRef.current = cleanup;
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onEnd);
      window.addEventListener("pointercancel", onEnd);
    },
    [positions, onInspect]
  );

  const handleKeyboardNudge = useCallback(
    (placement: BoardPlacement, dx: number, dy: number) => {
      if (!isAllShownRef.current) return;
      setHasMoved(true);
      setPositions((prev) => {
        const cur = prev[placement.id] ?? { x: placement.x, y: placement.y };
        return {
          ...prev,
          [placement.id]: clampBoardPos(cur.x + dx, cur.y + dy, placement.w),
        };
      });
    },
    []
  );

  const handleResetLayout = () => {
    setPositions(createInitialPositions());
    setHasMoved(false);
    setDragZMap({});
  };

  const handleJumpToStop = useCallback(
    (stopIndex: number) => {
      const runway = runwayRef.current;
      const stop = CAMERA_STOPS[stopIndex];
      if (!runway || !stop) return;
      const rect = runway.getBoundingClientRect();
      const runwayTop = rect.top + window.scrollY;
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const midpoint = (stop.t[0] + stop.t[1]) / 2;
      scrollToTarget(runwayTop + midpoint * scrollable);
    },
    [scrollToTarget]
  );

  return (
    <div
      ref={runwayRef}
      onPointerMove={handleBoardPointerMove}
      className="relative h-[620vh]"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <SpatialCameraBoard
          progress={scrollYProgress}
          activeStop={activeStop}
          isAllShown={isAllShown}
          tiltX={tiltX}
          tiltY={tiltY}
          positions={positions}
          draggingId={draggingId}
          dragZMap={dragZMap}
          dragVelocityTilt={dragVelocityTilt}
          onStartDrag={handleStartDrag}
          onKeyboardNudge={handleKeyboardNudge}
          onInspect={onInspect}
          onJumpToStop={handleJumpToStop}
          scaleRef={scaleRef}
        />

        {/* Drag-mode unlocked pill (only shown once all 6 projects are displayed) */}
        <AnimatePresence>
          {isAllShown && (
            <motion.div
              key="drag-unlocked-pill"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: BOTANICAL_EASE }}
              className="pointer-events-none absolute inset-x-0 bottom-[78px] z-30 flex justify-center px-4"
            >
              <div
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--moss)]/28 bg-[var(--paper-2)]/92 px-4 py-1.5 font-mono text-[11px] font-semibold text-[var(--pine)] shadow-[0_14px_32px_-16px_rgba(22,20,18,0.38)] backdrop-blur-md"
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[var(--signal)]"
                />
                <span>
                  {t(
                    "All 6 projects shown · Drag any card to pull the cord",
                    "Semua 6 proyek tampil · Tarik kartu mana pun untuk mengulur talinya"
                  )}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Bottom Chapter Jump Navigation + Reset Layout pill */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex justify-center px-4">
          <nav
            aria-label={t("Project board chapters", "Navigasi papan proyek")}
            className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[var(--pine)]/15 bg-[var(--paper-2)]/92 p-1.5 shadow-[0_18px_40px_-20px_rgba(22,20,18,0.42)] backdrop-blur-md"
          >
            {CAMERA_STOPS.map((stop, idx) => {
              const active = activeStop === idx;
              return (
                <button
                  key={stop.id}
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => handleJumpToStop(idx)}
                  className={`min-h-10 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-colors duration-200 ${
                    active
                      ? "bg-[var(--pine)] text-[var(--mint)]"
                      : "text-[var(--fog)] hover:bg-[var(--paper)] hover:text-[var(--pine)]"
                  }`}
                >
                  {lang === "id" ? stop.labelId : stop.labelEn}
                </button>
              );
            })}

            {hasMoved && (
              <button
                type="button"
                onClick={handleResetLayout}
                className="ml-1 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--moss)]/35 bg-[var(--mint)] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[var(--moss)] transition-colors hover:bg-[var(--moss)] hover:text-[var(--paper-2)]"
              >
                <span aria-hidden="true">↺</span>
                <span>{t("Reset", "Reset")}</span>
              </button>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}

function ProjectLinksRow({ project }: { project: ProjectItem }) {
  const { t } = usePortfolio();
  const activeLinks = [
    project.links.demoUrl
      ? { label: t("Live demo", "Demo langsung"), href: project.links.demoUrl }
      : null,
    project.links.repoUrl
      ? { label: t("Repository", "Repositori"), href: project.links.repoUrl }
      : null,
    project.links.figmaUrl
      ? {
          label: t("Figma prototype", "Prototipe Figma"),
          href: project.links.figmaUrl,
        }
      : null,
  ].filter((item): item is { label: string; href: string } => item !== null);

  if (activeLinks.length === 0) {
    return (
      <span className="font-mono text-xs text-[var(--fog)]">
        {t("Links not published yet", "Tautan belum dipublikasikan")}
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
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--moss)] underline decoration-[var(--moss)]/40 underline-offset-4 transition-colors hover:text-[var(--pine)]"
        >
          <span>{link.label}</span>
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  );
}

export function ProjectsSection() {
  const prefersReduced = useReducedMotion();
  const { lang, t, setInquirySubject, scrollToTarget, setScrollLocked } =
    usePortfolio();

  const [isDesktop, setIsDesktop] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const useSpatialMode = isDesktop && !prefersReduced;

  const handleOpenProject = useCallback(
    (project: ProjectItem, trigger: HTMLElement | null) => {
      lastTriggerRef.current = trigger;
      setSelectedProject(project);
    },
    []
  );

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
    if (lastTriggerRef.current && lastTriggerRef.current.isConnected) {
      lastTriggerRef.current.focus();
    } else {
      document.getElementById("projects")?.focus();
    }
  }, []);

  const handleInquire = (project: ProjectItem) => {
    setInquirySubject(
      lang === "id"
        ? `Diskusi proyek ${project.title} (${project.role.id})`
        : `Inquiry about ${project.title} (${project.role.en})`
    );
    setSelectedProject(null);
    window.setTimeout(() => {
      scrollToTarget("#contact");
      document.getElementById("contact-subject")?.focus({ preventScroll: true });
    }, 120);
  };

  // Focus trap & scroll lock while Project Detail Modal is open
  useEffect(() => {
    if (!selectedProject) {
      setScrollLocked(false);
      return;
    }

    setScrollLocked(true);
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseModal();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const activeEl = document.activeElement as HTMLElement | null;

        if (!activeEl || !dialogRef.current.contains(activeEl)) {
          event.preventDefault();
          first.focus();
          return;
        }

        if (event.shiftKey && activeEl === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && activeEl === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      setScrollLocked(false);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProject, handleCloseModal, setScrollLocked]);

  return (
    <section
      id="projects"
      tabIndex={-1}
      data-theme="paper-2"
      aria-labelledby="projects-heading"
      className="relative border-y border-[var(--pine)]/10 text-[var(--pine)] focus:outline-none"
    >
      {useSpatialMode ? (
        <SpatialBoardRunner onInspect={handleOpenProject} />
      ) : (
        /* Mobile, Portrait Tablet (<1024px) & Reduced-Motion Clean Dot-Grid Stack */
        <div className="dot-grid-board px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--moss)]">
                {t("Selected Work · 06 Projects", "Karya Pilihan · 06 Proyek")}
              </p>
              <h2
                id="projects-heading"
                className="mt-4 font-display text-[clamp(2rem,8vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-[var(--pine)]"
              >
                {t("Six real projects,", "Enam proyek nyata,")}{" "}
                <span className="font-serif font-semibold italic text-[var(--moss)]">
                  {t("up close.", "dari dekat.")}
                </span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--fog)]">
                {t(
                  "Select any project card to read what problem it solves, how it is structured, and which tools built it.",
                  "Pilih kartu proyek mana pun untuk membaca masalah yang diselesaikan, alur sistemnya, dan teknologi di baliknya."
                )}
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2">
              {PROJECTS.map((project, idx) => (
                <div
                  key={project.id}
                  style={{
                    transform: prefersReduced
                      ? undefined
                      : `rotate(${idx % 2 === 0 ? -0.9 : 0.9}deg)`,
                  }}
                >
                  <ProjectBoardCard
                    project={project}
                    active={false}
                    onInspect={handleOpenProject}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Accessible Focus-Trapped Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            key="project-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[var(--pine)]/65 p-4 backdrop-blur-sm"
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
              data-lenis-prevent
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.24, ease: BOTANICAL_EASE }}
              className="max-h-[90svh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-[28px] border border-[var(--pine)]/18 bg-[var(--paper-2)] p-6 text-[var(--pine)] shadow-[0_32px_80px_-24px_rgba(22,20,18,0.52)] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--pine)]/12 pb-5">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--moss)]">
                    {selectedProject.index} · {selectedProject.category[lang]} ·{" "}
                    {selectedProject.period[lang]}
                  </p>
                  <h3
                    id="project-modal-title"
                    className="mt-2 font-display text-3xl font-extrabold tracking-[-0.04em] text-[var(--pine)]"
                  >
                    {selectedProject.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[var(--fog)]">
                    {selectedProject.role[lang]}
                  </p>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={handleCloseModal}
                  aria-label={t("Close project details", "Tutup detail proyek")}
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--pine)]/22 bg-[var(--paper)] px-4 text-xs font-semibold text-[var(--pine)] transition-colors hover:border-[var(--pine)] hover:bg-[var(--pine)] hover:text-[var(--mint)]"
                >
                  <span>{t("Close", "Tutup")}</span>
                  <span aria-hidden="true">✕</span>
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <div className="overflow-hidden rounded-2xl border border-[var(--pine)]/12 bg-[var(--paper)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedProject.thumbnailPath}
                    alt={t(
                      `${selectedProject.title} interface preview`,
                      `Pratinjau antarmuka ${selectedProject.title}`
                    )}
                    width={1200}
                    height={810}
                    className="aspect-[1.48/1] w-full object-cover object-top"
                  />
                </div>

                <p className="text-[15px] leading-relaxed text-[var(--fog)]">
                  {selectedProject.summary[lang]}
                </p>

                <div>
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--moss)]">
                    {t("Key scope & outcomes", "Cakupan & hasil utama")}
                  </h4>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--pine)]">
                    {selectedProject.highlights[lang].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--moss)]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--moss)]">
                    {t("Technologies & disciplines", "Teknologi & disiplin")}
                  </h4>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {selectedProject.techStack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-[var(--pine)]/14 bg-[var(--mint)]/55 px-3 py-1 font-mono text-xs font-medium text-[var(--pine)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="rounded-2xl border border-[var(--pine)]/12 bg-[var(--paper)] px-4 py-3 text-xs leading-relaxed text-[var(--fog)]">
                  {selectedProject.pendingNote[lang]}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--pine)]/12 pt-5">
                <ProjectLinksRow project={selectedProject} />
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleInquire(selectedProject)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--pine)] px-5 py-2 text-sm font-semibold text-[var(--mint)] transition-transform hover:scale-[1.02]"
                  >
                    <span>
                      {t("Ask about this project", "Tanyakan proyek ini")}
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
