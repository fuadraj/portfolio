import { ParticlePortrait, type PortraitEngine } from "./ParticlePortrait";
import { ParticlePortrait2D } from "./ParticlePortrait2D";

export type { PortraitEngine };

/**
 * Prefers the WebGL engine; falls back to the Canvas-2D one when the browser
 * refuses a WebGL context (software rendering, hardened profiles, old GPUs).
 */
export function createPortrait(opts: {
  container: HTMLElement;
  photoUrl: string;
  photoLightUrl?: string;
  maskUrl: string;
  density?: number;
  reducedMotion?: boolean;
  theme?: "dark" | "light";
}): PortraitEngine {
  if (webglAvailable()) {
    try {
      return new ParticlePortrait(opts);
    } catch (err) {
      console.warn("[portrait] WebGL engine unavailable, using 2D fallback.", err);
    }
  }
  return new ParticlePortrait2D(opts);
}

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    const gl =
      c.getContext("webgl2") ||
      c.getContext("webgl") ||
      (c.getContext("experimental-webgl") as WebGLRenderingContext | null);
    if (!gl) return false;
    const lose = (gl as WebGLRenderingContext).getExtension?.("WEBGL_lose_context");
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}
