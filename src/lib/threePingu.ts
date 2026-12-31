import type * as ThreeNS from "three";

const TEXTURE_KEYS = [
  "map",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "alphaMap",
  "bumpMap",
  "envMap",
] as const;

interface BoneBinding {
  bone: ThreeNS.Object3D;
  baseQ: ThreeNS.Quaternion;
  axisX: ThreeNS.Vector3;
  axisY: ThreeNS.Vector3;
  axisZ: ThreeNS.Vector3;
}

export function isSaveDataEnabled(): boolean {
  const conn = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  return Boolean(conn?.saveData);
}

export function getPinguDpr(): number {
  return Math.min(window.devicePixelRatio || 1, window.innerWidth >= 1024 ? 2 : 1.5);
}

export function createPinguRenderer(
  THREE: typeof ThreeNS,
  canvas: HTMLCanvasElement,
  exposure: number
): ThreeNS.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  return renderer;
}

/** Normalize scale to targetHeight, center at origin, and clamp material roughness. */
export function normalizePinguModel(
  THREE: typeof ThreeNS,
  model: ThreeNS.Object3D,
  targetHeight: number,
  minRoughness: number
): void {
  model.updateMatrixWorld(true);
  const rawSize = new THREE.Box3()
    .setFromObject(model)
    .getSize(new THREE.Vector3());
  model.scale.multiplyScalar(targetHeight / Math.max(0.001, rawSize.y));
  model.updateMatrixWorld(true);

  const center = new THREE.Box3()
    .setFromObject(model)
    .getCenter(new THREE.Vector3());
  model.position.sub(center);
  model.updateMatrixWorld(true);

  model.traverse((obj) => {
    const mesh = obj as ThreeNS.Mesh;
    if (!mesh.isMesh) return;
    mesh.frustumCulled = false;
    const mats = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];
    mats.forEach((m) => {
      const std = m as ThreeNS.MeshStandardMaterial;
      if (std && "roughness" in std) {
        std.roughness = Math.max(std.roughness ?? 0.5, minRoughness);
      }
    });
  });
}

/** Build dot-stripped bone lookup (Three.js GLTFLoader strips "." from Blender bone names). */
export function createBoneBinder(
  THREE: typeof ThreeNS,
  model: ThreeNS.Object3D
) {
  const boneMap = new Map<string, ThreeNS.Object3D>();
  const normKey = (s: string) => s.replace(/[^a-z0-9]/gi, "").toLowerCase();

  model.traverse((obj) => {
    if (obj.name) boneMap.set(normKey(obj.name), obj);
    const skinned = obj as ThreeNS.SkinnedMesh;
    if (skinned.isSkinnedMesh && skinned.skeleton) {
      skinned.skeleton.bones.forEach((b) => {
        if (b.name) boneMap.set(normKey(b.name), b);
      });
    }
  });

  const qTmp = new THREE.Quaternion();

  const bind = (name: string): BoneBinding | null => {
    const bone = model.getObjectByName(name) ?? boneMap.get(normKey(name));
    if (!bone) return null;
    bone.updateMatrixWorld(true);
    const parentWorldQ = new THREE.Quaternion();
    if (bone.parent) bone.parent.getWorldQuaternion(parentWorldQ);
    const invParent = parentWorldQ.clone().invert();
    return {
      bone,
      baseQ: bone.quaternion.clone(),
      axisX: new THREE.Vector3(1, 0, 0).applyQuaternion(invParent).normalize(),
      axisY: new THREE.Vector3(0, 1, 0).applyQuaternion(invParent).normalize(),
      axisZ: new THREE.Vector3(0, 0, 1).applyQuaternion(invParent).normalize(),
    };
  };

  const applyRot = (b: BoneBinding | null, rx = 0, ry = 0, rz = 0) => {
    if (!b) return;
    b.bone.quaternion.copy(b.baseQ);
    if (rz !== 0) {
      qTmp.setFromAxisAngle(b.axisZ, rz);
      b.bone.quaternion.premultiply(qTmp);
    }
    if (rx !== 0) {
      qTmp.setFromAxisAngle(b.axisX, rx);
      b.bone.quaternion.premultiply(qTmp);
    }
    if (ry !== 0) {
      qTmp.setFromAxisAngle(b.axisY, ry);
      b.bone.quaternion.premultiply(qTmp);
    }
  };

  return { bind, applyRot };
}

export function disposeThreeTree(
  root: { traverse: (cb: (obj: unknown) => void) => void } | null
): void {
  if (!root) return;
  root.traverse((obj) => {
    const mesh = obj as {
      isMesh?: boolean;
      geometry?: { dispose?: () => void };
      material?: Record<string, unknown> | Array<Record<string, unknown>>;
    };
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose?.();
    const mats = Array.isArray(mesh.material)
      ? mesh.material
      : mesh.material
        ? [mesh.material]
        : [];
    mats.forEach((mat) => {
      for (const key of TEXTURE_KEYS) {
        const tex = mat[key] as { dispose?: () => void } | undefined;
        tex?.dispose?.();
      }
      (mat as { dispose?: () => void }).dispose?.();
    });
  });
}
