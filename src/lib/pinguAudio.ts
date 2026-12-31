/**
 * Real cartoon Pingu "Noot noot!" audio player backed by /audio/noot-noot.mp3.
 * Uses Web Audio API AudioBuffer for instant zero-latency playback with subtle
 * playbackRate nuance per gesture, falling back cleanly to HTMLAudioElement.
 */

export type PinguSoundKind = "wave" | "jump" | "bow" | "twirl" | "opening";

const AUDIO_SRC = "/audio/noot-noot.mp3";

const GESTURE_TUNING: Record<PinguSoundKind, { rate: number; gain: number }> = {
  wave: { rate: 1.0, gain: 0.9 },
  jump: { rate: 1.12, gain: 0.92 },
  bow: { rate: 0.92, gain: 0.82 },
  twirl: { rate: 1.06, gain: 0.9 },
  opening: { rate: 1.0, gain: 0.72 },
};

let sharedCtx: AudioContext | null = null;
let decodedBuffer: AudioBuffer | null = null;
let bufferLoadPromise: Promise<AudioBuffer | null> | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (sharedCtx && sharedCtx.state !== "closed") return sharedCtx;

  const Ctx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;

  try {
    sharedCtx = new Ctx();
    return sharedCtx;
  } catch {
    return null;
  }
}

function loadBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (decodedBuffer) return Promise.resolve(decodedBuffer);
  if (bufferLoadPromise) return bufferLoadPromise;

  bufferLoadPromise = fetch(AUDIO_SRC)
    .then((res) => {
      if (!res.ok) throw new Error("Failed to load Pingu audio");
      return res.arrayBuffer();
    })
    .then((arr) => ctx.decodeAudioData(arr))
    .then((buf) => {
      decodedBuffer = buf;
      return buf;
    })
    .catch(() => {
      bufferLoadPromise = null;
      return null;
    });

  return bufferLoadPromise;
}

function playHtmlAudioFallback(kind: PinguSoundKind): void {
  try {
    const audio = new Audio(AUDIO_SRC);
    const { rate, gain } = GESTURE_TUNING[kind];
    audio.playbackRate = rate;
    audio.volume = Math.min(1, gain);
    audio.play().catch(() => {
      // Ignore autoplay blocks cleanly
    });
  } catch {
    // Ignore audio errors
  }
}

export function playPinguSound(
  kind: PinguSoundKind,
  options?: { fromUserGesture?: boolean }
): void {
  const ctx = getAudioContext();
  if (!ctx) {
    if (options?.fromUserGesture) playHtmlAudioFallback(kind);
    return;
  }

  const triggerBuffer = (buf: AudioBuffer | null) => {
    if (ctx.state !== "running") return;
    if (!buf) {
      if (options?.fromUserGesture) playHtmlAudioFallback(kind);
      return;
    }

    const { rate, gain } = GESTURE_TUNING[kind];
    const source = ctx.createBufferSource();
    const gainNode = ctx.createGain();
    source.buffer = buf;
    source.playbackRate.value = rate;
    gainNode.gain.value = gain;

    source.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start(0);
  };

  if (ctx.state === "running") {
    if (decodedBuffer) {
      triggerBuffer(decodedBuffer);
    } else {
      loadBuffer(ctx).then(triggerBuffer);
    }
    return;
  }

  if (options?.fromUserGesture) {
    Promise.all([ctx.resume(), loadBuffer(ctx)])
      .then(([, buf]) => triggerBuffer(buf))
      .catch(() => {
        playHtmlAudioFallback(kind);
      });
  }
}

/** Unlock AudioContext and preload /audio/noot-noot.mp3 on first interaction */
export function unlockPinguAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  loadBuffer(ctx);
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {
      // Ignore
    });
  }
}
