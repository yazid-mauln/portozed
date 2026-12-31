/**
 * BuiltByValentino-inspired 3D opening flight choreography for /models/pingu2.glb.
 * Swoops in from the left, hovers inside the circular iris peephole with curious
 * damped look-arounds, hops into a 180-degree spin, and dives into the portal as
 * the iris opens across the full viewport.
 */

import {
  createBoneBinder,
  disposeThreeTree,
  normalizePinguModel,
} from "@/lib/threePingu";

export const FLIGHT_TIMING = {
  land: 1.2,
  crouch: 2.45,
  spinStart: 2.7,
  diveStart: 3.0,
  total: 3.45,
} as const;

export interface PinguFlightController {
  play: () => void;
  dispose: () => void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInCubic = (t: number) => Math.pow(clamp01(t), 3);

/** Damped spring step matching BuiltByValentino's look-around turns */
function springStep(
  t: number,
  start: number,
  delta: number,
  omega = 11,
  zeta = 0.52
): number {
  const dt = t - start;
  if (dt <= 0) return 0;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return (
    delta *
    (1 -
      Math.exp(-zeta * omega * dt) *
        (Math.cos(wd * dt) + ((zeta * omega) / wd) * Math.sin(wd * dt)))
  );
}

export async function createPinguFlight(
  canvas: HTMLCanvasElement,
  onProgress?: (ratio: number) => void
): Promise<PinguFlightController> {
  const [THREE, { GLTFLoader }] = await Promise.all([
    import("three"),
    import("three/examples/jsm/loaders/GLTFLoader.js"),
  ]);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  camera.position.set(0, 0, 14);

  // Warm gallery studio lighting calibrated for the Obsidian Espresso opening backdrop
  const hemi = new THREE.HemisphereLight(0xfdfbf7, 0x2b2521, 1.55);
  const key = new THREE.DirectionalLight(0xfff7e6, 2.2);
  key.position.set(-5, 6, 9);
  const rim = new THREE.DirectionalLight(0xe09b6b, 1.25);
  rim.position.set(6, 2, -5);
  scene.add(hemi, key, rim);

  const loader = new GLTFLoader();
  let gltf: Awaited<ReturnType<typeof loader.loadAsync>>;
  try {
    gltf = await new Promise((resolve, reject) => {
      loader.load(
        "/models/pingu2.glb",
        resolve,
        (xhr) => {
          if (xhr.lengthComputable && xhr.total > 0) {
            onProgress?.(xhr.loaded / xhr.total);
          }
        },
        reject
      );
    });
  } catch (err) {
    renderer.dispose();
    throw err;
  }

  const model = gltf.scene;
  normalizePinguModel(THREE, model, 2.4, 0.4);

  const { bind, applyRot: applyModelRot } = createBoneBinder(THREE, model);
  const bones = {
    head: bind("spine.006_0"),
    upperArmL: bind("upper_arm.L_2"),
    forearmL: bind("forearm.L_1"),
    upperArmR: bind("upper_arm.R_5"),
    forearmR: bind("forearm.R_4"),
    thighL: bind("thigh.L_13"),
    thighR: bind("thigh.R_17"),
  };

  const pivot = new THREE.Group();
  pivot.add(model);
  pivot.visible = false;
  scene.add(pivot);

  const handleResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, w >= 1024 ? 2 : 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  };
  handleResize();
  window.addEventListener("resize", handleResize);

  const halfHeightAtZero = 14 * Math.tan(THREE.MathUtils.degToRad(16));
  const halfWidthAtZero = () => halfHeightAtZero * camera.aspect;

  // Warm-compile shaders off-screen before first visible frame
  pivot.visible = true;
  pivot.position.set(0, 0, -30);
  if (typeof renderer.compileAsync === "function") {
    await renderer.compileAsync(scene, camera);
  }
  renderer.render(scene, camera);
  pivot.visible = false;
  renderer.clear();

  let rafId = 0;
  let startedAt = 0;
  let disposed = false;

  const tick = (now: number) => {
    if (disposed) return;
    const t = (now - startedAt) / 1000;
    if (t >= FLIGHT_TIMING.total) {
      pivot.visible = false;
      renderer.clear();
      return;
    }

    rafId = requestAnimationFrame(tick);

    const hw = halfWidthAtZero();
    let x = 0;
    let y = 0;
    let z = 0;
    let pitch = 0;
    let yaw = 0;
    let roll = 0;
    let sx = 1;
    let sy = 1;
    let baseScale = 1.25;
    let flapFreq = 4.6;
    let flapAmp = 0.72;
    let legKick = 0;

    if (t < FLIGHT_TIMING.land) {
      // Act 1: Swoop cleanly in from the left edge toward center
      const u = t / FLIGHT_TIMING.land;
      const e = easeOutCubic(u);
      x = -(hw + 2.6) * Math.pow(1 - u, 3.3);
      y = Math.sin(u * 8.5) * 0.12 * (1 - u) + 0.28 * (1 - e) * (1 - e);
      yaw = 1.15 * (1 - smoothstep((u - 0.38) / 0.62));
      roll = 0.22 * (1 - e) + Math.sin(u * 11) * 0.05 * (1 - u);
      flapFreq = 4.6 - 1.7 * u;
      flapAmp = 0.85 - 0.35 * u;
      legKick = 0.25 * (1 - u);
    } else if (t < FLIGHT_TIMING.diveStart) {
      // Act 2: Hover inside the peephole, look right -> left -> center, crouch & 180-deg spin!
      const h = t - FLIGHT_TIMING.land;
      sy = 1 + 0.085 * Math.exp(-7 * h) * Math.sin(18 * h);
      sx = 1 / Math.sqrt(sy);
      y = Math.sin(t * 3.4) * 0.055;

      const lookYaw =
        springStep(t, 1.4, 0.68) +
        springStep(t, 1.85, -1.36) +
        springStep(t, 2.28, 0.68);
      yaw = lookYaw;
      roll = -lookYaw * 0.14 + Math.sin(t * 7.2) * 0.025;
      pitch = Math.sin(lookYaw * 2.4) * 0.035;
      flapFreq = 3.0;
      flapAmp = 0.36;

      if (t >= FLIGHT_TIMING.crouch) {
        const crouch = smoothstep((t - FLIGHT_TIMING.crouch) / 0.25);
        const spinU = clamp01((t - FLIGHT_TIMING.spinStart) / 0.3);
        const hopArc = Math.sin(Math.PI * spinU);

        sy *= 1 - 0.13 * crouch * (1 - smoothstep(spinU * 4)) + 0.1 * hopArc;
        sx = 1 / Math.sqrt(sy);
        y += 0.56 * hopArc - 0.12 * crouch * (1 - smoothstep(spinU * 4));
        yaw += Math.PI * smoothstep(spinU * 1.15);
        flapFreq = 6.8;
        flapAmp = 0.62 + 0.38 * crouch;
        legKick = 0.45 * hopArc;
      }
    } else {
      // Act 3: Dive forward into the expanding iris portal
      const d = easeInCubic(
        (t - FLIGHT_TIMING.diveStart) /
          (FLIGHT_TIMING.total - FLIGHT_TIMING.diveStart)
      );
      yaw = Math.PI;
      y = -0.32 * d;
      z = -26 * d;
      baseScale = 1.25 * (1 - 0.68 * d);
      roll = 0.85 * d;
      flapFreq = 6.2;
      flapAmp = 0.72;
      legKick = 0.35 * d;
    }

    pivot.position.set(x, y, z);
    pivot.rotation.order = "YXZ";
    pivot.rotation.set(pitch, yaw, roll);
    pivot.scale.set(baseScale * sx, baseScale * sy, baseScale * sx);

    // Flapping flippers in model-space Z (negative raises right, positive raises left)
    const flap = Math.sin(t * 2 * Math.PI * flapFreq) * flapAmp + 0.82;
    applyModelRot(bones.upperArmR, -0.18, 0, -flap);
    applyModelRot(bones.forearmR, 0, 0, -flap * 0.28);
    applyModelRot(bones.upperArmL, -0.18, 0, flap);
    applyModelRot(bones.forearmL, 0, 0, flap * 0.28);
    applyModelRot(bones.head, -pitch * 0.5, 0, -roll * 0.4);
    applyModelRot(bones.thighL, -legKick, 0, 0);
    applyModelRot(bones.thighR, -legKick, 0, 0);

    pivot.visible = true;
    renderer.render(scene, camera);
  };

  return {
    play() {
      if (disposed) return;
      startedAt = performance.now();
      rafId = requestAnimationFrame(tick);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      disposeThreeTree(scene);
      renderer.dispose();
    },
  };
}
