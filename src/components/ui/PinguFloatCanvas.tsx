"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import { BOTANICAL_EASE } from "@/components/motion/KineticPrimitives";
import { playPinguSound } from "@/lib/pinguAudio";
import {
  createBoneBinder,
  disposeThreeTree,
  normalizePinguModel,
} from "@/lib/threePingu";

interface PinguFloatCanvasProps {
  onFallback?: (fallback: boolean) => void;
}

type PinguGesture = "wave" | "jump" | "bow" | "twirl";

interface GestureConfig {
  id: PinguGesture;
  duration: number;
  badgeEn: string;
  badgeId: string;
}

const GESTURES: GestureConfig[] = [
  {
    id: "wave",
    duration: 2.35,
    badgeEn: "Noot noot!! Hi there!",
    badgeId: "Noot noot!! Halo!",
  },
  {
    id: "jump",
    duration: 2.1,
    badgeEn: "Noot noot. Scroll down to see the projects.",
    badgeId: "Noot noot. Gulir ke bawah untuk lihat proyeknya.",
  },
  {
    id: "bow",
    duration: 2.15,
    badgeEn: "Thanks for stopping by.",
    badgeId: "Terima kasih sudah mampir.",
  },
  {
    id: "twirl",
    duration: 2.35,
    badgeEn: "Tip: you can drag the project cards at the bottom.",
    badgeId: "Tips: kartu proyek di bawah bisa digeser nanti.",
  },
];

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export function PinguFloatCanvas({ onFallback }: PinguFloatCanvasProps) {
  const prefersReduced = useReducedMotion();
  const { lang, t, bootDone } = usePortfolio();

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gestureTriggerRef = useRef<((gesture: PinguGesture) => void) | null>(
    null
  );
  const nextGestureIdxRef = useRef(0);
  const onFallbackRef = useRef(onFallback);

  useEffect(() => {
    onFallbackRef.current = onFallback;
  }, [onFallback]);

  const [loaded, setLoaded] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [activeBadge, setActiveBadge] = useState<GestureConfig | null>(null);
  const badgeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (badgeTimerRef.current !== null) {
        window.clearTimeout(badgeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Wait until the opening pingu2.glb flight finishes so both 11 MB models
    // never compete for initial bandwidth or WebGL GPU memory simultaneously
    if (!bootDone && !prefersReduced) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;

    let disposed = false;
    let rafId = 0;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let cleanupListeners: (() => void) | null = null;
    let renderer: { dispose: () => void } | null = null;
    let loadedRoot: { traverse: (cb: (obj: unknown) => void) => void } | null =
      null;

    const cleanupAll = () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      cleanupListeners?.();
      disposeThreeTree(loadedRoot);
      loadedRoot = null;
      renderer?.dispose();
      renderer = null;
    };

    const triggerFallback = () => {
      if (disposed) return;
      cleanupAll();
      setFallback(true);
      onFallbackRef.current?.(true);
    };

    const init = async () => {
      if (conn?.saveData) {
        await Promise.resolve();
        triggerFallback();
        return;
      }

      try {
        const [THREE, { GLTFLoader }] = await Promise.all([
          import("three"),
          import("three/examples/jsm/loaders/GLTFLoader.js"),
        ]);

        if (disposed || !canvasRef.current || !containerRef.current) return;

        let webglRenderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          webglRenderer = new THREE.WebGLRenderer({
            canvas: canvasRef.current,
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          });
          renderer = webglRenderer;
        } catch {
          triggerFallback();
          return;
        }

        const onContextLost = (event: Event) => {
          event.preventDefault();
          triggerFallback();
        };
        canvas.addEventListener("webglcontextlost", onContextLost);

        const getDprCap = () => (window.innerWidth >= 1024 ? 2 : 1.5);
        webglRenderer.setClearColor(0x000000, 0);
        webglRenderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, getDprCap())
        );
        webglRenderer.outputColorSpace = THREE.SRGBColorSpace;
        webglRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        webglRenderer.toneMappingExposure = 1.12;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

        const hemi = new THREE.HemisphereLight(0xfdfbf7, 0x2b2521, 1.55);
        const keyLight = new THREE.DirectionalLight(0xfff7ea, 1.85);
        keyLight.position.set(3.5, 5.5, 6);
        const fillLight = new THREE.DirectionalLight(0xf4ece1, 0.95);
        fillLight.position.set(-4.5, 2.2, 4);
        const rimLight = new THREE.DirectionalLight(0xe09b6b, 1.1);
        rimLight.position.set(0.5, 3.8, -5.5);
        scene.add(hemi, keyLight, fillLight, rimLight);

        const loader = new GLTFLoader();
        const gltf = await loader.loadAsync("/models/pingu.glb");

        loadedRoot = gltf.scene;

        if (disposed) {
          canvas.removeEventListener("webglcontextlost", onContextLost);
          cleanupAll();
          return;
        }

        const model = gltf.scene;
        const pivot = new THREE.Group();
        pivot.add(model);
        scene.add(pivot);

        normalizePinguModel(THREE, model, 2.15, 0.42);
        const { bind, applyRot: applyModelRot } = createBoneBinder(THREE, model);

        const bones = {
          spine1: bind("spine.001_9"),
          spine2: bind("spine.002_8"),
          spine3: bind("spine.003_7"),
          head: bind("spine.006_0"),
          upperArmL: bind("upper_arm.L_2"),
          forearmL: bind("forearm.L_1"),
          upperArmR: bind("upper_arm.R_5"),
          forearmR: bind("forearm.R_4"),
          thighL: bind("thigh.L_13"),
          footL: bind("foot.L_11"),
          thighR: bind("thigh.R_17"),
          footR: bind("foot.R_15"),
        };

        const fitSize = new THREE.Box3()
          .setFromObject(pivot)
          .getSize(new THREE.Vector3());

        let hasRenderedInitial = false;

        const resize = () => {
          const el = containerRef.current;
          if (!el) return;
          const w = Math.max(1, el.clientWidth);
          const h = Math.max(1, el.clientHeight);
          webglRenderer.setPixelRatio(
            Math.min(window.devicePixelRatio || 1, getDprCap())
          );
          webglRenderer.setSize(w, h, false);
          camera.aspect = w / h;

          const vFov = THREE.MathUtils.degToRad(camera.fov);
          const fitH = fitSize.y * 1.52;
          const fitW = (fitSize.x * 1.48) / Math.max(0.5, camera.aspect);
          const dist = Math.max(fitH, fitW) / (2 * Math.tan(vFov / 2));
          camera.position.set(0, 0.18, dist + fitSize.z * 0.55);
          camera.lookAt(0, 0.14, 0);
          camera.updateProjectionMatrix();

          if (hasRenderedInitial) {
            webglRenderer.render(scene, camera);
          }
        };

        resize();
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(container);

        if (typeof webglRenderer.compileAsync === "function") {
          await webglRenderer.compileAsync(scene, camera);
        }
        if (disposed) {
          canvas.removeEventListener("webglcontextlost", onContextLost);
          cleanupAll();
          return;
        }

        const targetLook = { x: 0, y: 0 };
        const smoothLook = { x: 0, y: 0 };
        const baseYaw = -THREE.MathUtils.degToRad(14);
        let inView = true;

        let activeGesture: PinguGesture | null = null;
        let gestureStart = -10;
        let gestureDuration = 2.2;

        const t0 = performance.now();
        let lastFrame = t0;

        gestureTriggerRef.current = (gesture: PinguGesture) => {
          const cfg = GESTURES.find((g) => g.id === gesture) ?? GESTURES[0];
          activeGesture = cfg.id;
          gestureDuration = cfg.duration;
          gestureStart = (performance.now() - t0) / 1000;
        };

        const onPointerMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse" || window.innerWidth < 1024) return;
          const nx = (e.clientX / window.innerWidth) * 2 - 1;
          const ny = -((e.clientY / window.innerHeight) * 2 - 1);
          targetLook.x = clamp(nx, -1, 1);
          targetLook.y = clamp(ny, -1, 1);
        };

        window.addEventListener("pointermove", onPointerMove, {
          passive: true,
        });
        cleanupListeners = () => {
          window.removeEventListener("pointermove", onPointerMove);
          canvas.removeEventListener("webglcontextlost", onContextLost);
          gestureTriggerRef.current = null;
        };

        intersectionObserver = new IntersectionObserver(
          ([entry]) => {
            inView = entry.isIntersecting;
          },
          { threshold: 0.05 }
        );
        intersectionObserver.observe(container);

        const renderFrame = (elapsed: number, dt: number, isStatic: boolean) => {
          smoothLook.x = isStatic
            ? 0
            : damp(smoothLook.x, targetLook.x, 5.5, dt);
          smoothLook.y = isStatic
            ? 0
            : damp(smoothLook.y, targetLook.y, 5.5, dt);

          // Gesture progress envelope [0..1]
          let gNorm = 0;
          let gEnv = 0;
          let currentGesture: PinguGesture | null = null;
          if (!isStatic && activeGesture) {
            const age = elapsed - gestureStart;
            if (age >= 0 && age <= gestureDuration) {
              currentGesture = activeGesture;
              gNorm = age / gestureDuration;
              gEnv =
                smoothstep(0, 0.16, gNorm) * (1 - smoothstep(0.82, 1.0, gNorm));
            } else if (age > gestureDuration) {
              activeGesture = null;
            }
          }

          // Idle subtle audience wave every ~8s when no click gesture is playing
          const idleCycle = elapsed % 8.2;
          const idleWaveEnv =
            !isStatic && !currentGesture && idleCycle > 1.5 && idleCycle < 3.1
              ? Math.sin(((idleCycle - 1.5) / 1.6) * Math.PI)
              : 0;
          const idleFlutter = isStatic ? 0 : Math.sin(elapsed * 2.2) * 0.06;

          // Base floating transform
          let posY = isStatic ? 0 : Math.sin(elapsed * 1.6) * 0.085;
          let yaw = baseYaw + smoothLook.x * THREE.MathUtils.degToRad(18);
          let pitch = -smoothLook.y * THREE.MathUtils.degToRad(7);
          let roll = isStatic ? 0 : Math.cos(elapsed * 1.15) * 0.035;

          // Per-bone model-space rotation deltas
          let sp1X = 0,
            sp2X = 0,
            sp3X = 0,
            sp3Z = 0;
          let headX = -smoothLook.y * THREE.MathUtils.degToRad(6);
          let headY = smoothLook.x * THREE.MathUtils.degToRad(10);
          let headZ = 0;

          // Flippers: negative Z raises right arm (viewer's left), positive Z raises left arm (viewer's right)
          let armRZ =
            -idleFlutter - idleWaveEnv * (0.95 + Math.sin(elapsed * 11) * 0.22);
          let armRX = -idleWaveEnv * 0.25;
          let foreRZ = -idleWaveEnv * (0.35 + Math.sin(elapsed * 11) * 0.25);

          let armLZ = idleFlutter;
          let armLX = 0;
          let foreLZ = 0;

          let thighLX = 0,
            footLX = 0;
          let thighRX = 0,
            footRX = 0;

          if (currentGesture === "wave") {
            // 1. Enthusiastic Wave to Audience: turn toward viewer, raise right flipper high & wave side-to-side
            yaw = yaw * (1 - gEnv) + 0.05 * gEnv;
            posY += Math.abs(Math.sin(gNorm * Math.PI * 3)) * 0.075 * gEnv;
            roll += Math.sin(elapsed * 8.5) * 0.055 * gEnv;

            sp3Z += 0.09 * gEnv;
            headZ -= 0.14 * gEnv;
            headY = headY * (1 - gEnv) + Math.sin(elapsed * 6) * 0.12 * gEnv;
            headX -= 0.08 * gEnv;

            const waveSwing = Math.sin(elapsed * 15) * 0.36;
            armRZ = -(1.95 + waveSwing * 0.55) * gEnv;
            armRX = -0.32 * gEnv;
            foreRZ = -(0.45 + waveSwing) * gEnv;

            // Left flipper perks slightly out for balance & right foot taps happily
            armLZ = 0.28 * gEnv;
            footRX = -Math.abs(Math.sin(elapsed * 10)) * 0.32 * gEnv;
          } else if (currentGesture === "jump") {
            // 2. Joyful Double-Flipper Jump & Happy Flap
            const hop = Math.sin(gNorm * Math.PI);
            yaw = yaw * (1 - gEnv) + Math.sin(gNorm * Math.PI * 2) * 0.22 * gEnv;
            posY += Math.pow(hop, 0.85) * 0.36;
            pitch -= hop * 0.08;

            const flap = Math.sin(elapsed * 18) * 0.35;
            armRZ = -(1.75 + flap) * gEnv;
            armRX = -0.25 * gEnv;
            foreRZ = -(0.35 + flap * 0.7) * gEnv;

            armLZ = (1.75 + flap) * gEnv;
            armLX = -0.25 * gEnv;
            foreLZ = (0.35 + flap * 0.7) * gEnv;

            headX -= 0.16 * hop;
            thighLX = -0.35 * hop;
            thighRX = -0.35 * hop;
            footLX = 0.4 * hop;
            footRX = 0.4 * hop;
          } else if (currentGesture === "bow") {
            // 3. Friendly Audience Bow & Greet
            const bowArc =
              smoothstep(0.05, 0.36, gNorm) *
              (1 - smoothstep(0.6, 0.92, gNorm));
            yaw = yaw * (1 - gEnv);
            posY -= bowArc * 0.06;

            // Forward bow toward +Z viewer
            sp1X = 0.18 * bowArc;
            sp2X = 0.22 * bowArc;
            sp3X = 0.22 * bowArc;
            headX = headX * (1 - bowArc) + 0.18 * bowArc;
            headZ = Math.sin(gNorm * Math.PI * 2) * 0.14 * (1 - bowArc) * gEnv;

            // Both flippers sweep gracefully open
            armRZ = -0.85 * bowArc;
            armRX = 0.3 * bowArc;
            armLZ = 0.85 * bowArc;
            armLX = 0.3 * bowArc;
          } else if (currentGesture === "twirl") {
            // 4. Playful 360-degree Twirl & Finish Wave
            const spin = easeInOutCubic(smoothstep(0.0, 0.78, gNorm));
            const finishWave =
              smoothstep(0.68, 0.82, gNorm) * (1 - smoothstep(0.9, 1.0, gNorm));
            yaw += spin * Math.PI * 2;
            posY += Math.sin(gNorm * Math.PI) * 0.18;
            roll += Math.sin(gNorm * Math.PI * 2) * 0.08;

            // Flippers spread out for twirl balance, then right waves at landing
            armRZ = -(1.15 * gEnv + finishWave * (0.75 + Math.sin(elapsed * 16) * 0.3));
            foreRZ = -finishWave * (0.35 + Math.sin(elapsed * 16) * 0.35);
            armLZ = 1.15 * gEnv * (1 - finishWave * 0.65);
            headZ = -0.12 * finishWave;
          }

          pivot.position.y = posY;
          pivot.rotation.y = yaw;
          pivot.rotation.x = pitch;
          pivot.rotation.z = roll;

          applyModelRot(bones.spine1, sp1X, 0, 0);
          applyModelRot(bones.spine2, sp2X, 0, 0);
          applyModelRot(bones.spine3, sp3X, 0, sp3Z);
          applyModelRot(bones.head, headX, headY, headZ);
          applyModelRot(bones.upperArmR, armRX, 0, armRZ);
          applyModelRot(bones.forearmR, 0, 0, foreRZ);
          applyModelRot(bones.upperArmL, armLX, 0, armLZ);
          applyModelRot(bones.forearmL, 0, 0, foreLZ);
          applyModelRot(bones.thighL, thighLX, 0, 0);
          applyModelRot(bones.footL, footLX, 0, 0);
          applyModelRot(bones.thighR, thighRX, 0, 0);
          applyModelRot(bones.footR, footRX, 0, 0);

          webglRenderer.render(scene, camera);
        };

        renderFrame(0, 1 / 60, Boolean(prefersReduced));
        hasRenderedInitial = true;
        setLoaded(true);

        const loop = (now: number) => {
          rafId = requestAnimationFrame(loop);
          if (!inView) {
            lastFrame = now;
            return;
          }
          const dt = Math.min(0.05, (now - lastFrame) / 1000);
          lastFrame = now;
          renderFrame((now - t0) / 1000, dt, false);
        };

        if (!prefersReduced) {
          rafId = requestAnimationFrame(loop);
        }
      } catch {
        triggerFallback();
      }
    };

    init();

    return () => {
      disposed = true;
      cleanupAll();
    };
  }, [bootDone, prefersReduced]);

  const handleInteract = () => {
    const gesture = GESTURES[nextGestureIdxRef.current % GESTURES.length];
    nextGestureIdxRef.current = (nextGestureIdxRef.current + 1) % GESTURES.length;

    gestureTriggerRef.current?.(gesture.id);
    playPinguSound(gesture.id, { fromUserGesture: true });
    setActiveBadge(gesture);
    if (badgeTimerRef.current !== null) {
      window.clearTimeout(badgeTimerRef.current);
    }
    badgeTimerRef.current = window.setTimeout(() => {
      setActiveBadge(null);
    }, Math.round(gesture.duration * 1000));
  };

  if (fallback) {
    return (
      <div className="relative mx-auto flex w-full max-w-[340px] flex-col items-center">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-[var(--pine)]/15 bg-[var(--paper-2)] shadow-[0_24px_60px_-30px_rgba(22,20,18,0.35)]">
          <Image
            src="/Ajid.png"
            alt={t(
              "Portrait of Yazid Maulana Rizky",
              "Potret Yazid Maulana Rizky"
            )}
            fill
            priority
            sizes="(max-width: 1024px) 320px, 380px"
            className="object-cover object-top"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <div
        ref={containerRef}
        onClick={handleInteract}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleInteract();
          }
        }}
        role="button"
        tabIndex={0}
        data-cursor={t("Wave", "Sapa")}
        aria-label={t(
          "Interactive 3D Pingu mascot. Press to wave and cycle animations.",
          "Maskot 3D Pingu interaktif. Tekan untuk melambai dan berganti animasi."
        )}
        className="group relative flex h-[270px] w-full items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--moss)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)] sm:h-[340px] lg:h-[520px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[240px] w-[240px] rounded-full bg-[radial-gradient(circle,rgba(224,155,107,0.34)_0%,rgba(239,227,208,0.36)_46%,transparent_72%)] transition-transform duration-700 group-hover:scale-105 sm:h-[320px] sm:w-[320px] lg:h-[420px] lg:w-[420px]"
        />

        <canvas
          ref={canvasRef}
          className={`relative z-10 h-full w-full transition-opacity duration-700 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-4 left-1/2 h-5 w-32 -translate-x-1/2 rounded-full bg-[var(--pine)]/15 blur-md transition-opacity duration-700 sm:bottom-6 sm:w-40 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />

        <AnimatePresence mode="wait">
          {activeBadge && (
            <motion.span
              key={activeBadge.id}
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.92 }}
              transition={{ duration: 0.26, ease: BOTANICAL_EASE }}
              className="pointer-events-none absolute right-2 top-2 z-20 rounded-full border border-[var(--pine)]/15 bg-[var(--pine)] px-4 py-1.5 font-mono text-xs font-semibold text-[var(--mint)] shadow-lg sm:right-4 sm:top-3"
            >
              {lang === "id" ? activeBadge.badgeId : activeBadge.badgeEn}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
