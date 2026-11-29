import * as THREE from "three";

/**
 * ParticlePortrait
 * ---------------------------------------------------------------------------
 * A GPU point-cloud reconstruction of a photograph.
 *
 *  • Thousands of points are sampled from the photo, weighted by an alpha matte
 *    so the silhouette survives (and by luminance so highlights are dense).
 *  • Every point carries its own colour (silver / white / crimson), size,
 *    depth, brightness and an edge flag used for red rim-light.
 *  • A cursor brush physically pushes points away from itself and a soft mask
 *    reveals the untouched photograph in the gap that opens up.
 *  • Scroll drives `setMorph()` which re-forms the cloud into a vortex.
 *
 * The engine owns no DOM decisions: hand it a container and it fills it.
 */

const VERT = /* glsl */ `
  attribute vec3 aTarget;
  attribute vec3 aAlt;
  attribute vec3 aScatter;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aBright;
  attribute float aSeed;
  attribute float aFade;

  uniform float uTime;
  uniform float uMorph;
  uniform float uForm;
  uniform float uScale;
  uniform float uSizeScale;
  uniform vec2  uMouse;
  uniform float uRadius;
  uniform float uPush;
  uniform float uActive;
  uniform float uWander;

  varying vec3  vColor;
  varying float vBright;
  varying float vAlpha;

  void main() {
    vec3 base = mix(aTarget, aAlt, uMorph) * uScale;

    float ph = aSeed * 6.2831853;
    base.x += sin(uTime * 0.55 + ph) * uWander * uScale;
    base.y += cos(uTime * 0.47 + ph * 1.7) * uWander * uScale;
    base.z += sin(uTime * 0.33 + ph * 2.3) * uWander * 0.9;

    vec3 pos = mix(aScatter * uScale, base, uForm);

    // — cursor displacement —
    vec2  m    = uMouse * uScale;
    vec2  d    = pos.xy - m;
    float dist = length(d);
    float infl = 1.0 - smoothstep(0.0, uRadius * uScale, dist);
    infl = pow(infl, 1.45) * uActive;

    vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0, 1.0);
    float swirl = infl * uScale * 0.16;
    vec2  perp  = vec2(-dir.y, dir.x);
    pos.xy += dir * infl * uPush * uScale * (0.45 + aSeed * 1.1) + perp * swirl * (0.35 + aSeed * 0.9);
    pos.z  += infl * 0.6;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = aSize * (1.0 + infl * 0.9 + uMorph * 0.55);
    gl_PointSize = size * uSizeScale;

    vColor  = aColor;
    vBright = aBright * (0.62 + infl * 0.55);
    vAlpha  = aFade * mix(0.0, 1.0, uForm);
  }
`;

const FRAG = /* glsl */ `
  varying vec3  vColor;
  varying float vBright;
  varying float vAlpha;

  void main() {
    vec2  c  = gl_PointCoord - 0.5;
    float r2 = dot(c, c) * 4.0;
    float a  = 1.0 - smoothstep(0.45, 1.0, r2);
    float core = 1.0 - smoothstep(0.0, 0.34, r2);
    vec3 col = vColor * (0.30 + vBright) + vec3(core * 0.30 * vBright);
    gl_FragColor = vec4(col, a * vAlpha * 1.0);
  }
`;

const AURA_FRAG = /* glsl */ `
  uniform sampler2D uMask;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float m = texture2D(uMask, vUv).r;
    if (m < 0.01) discard;

    float mx = texture2D(uMask, vUv + vec2(0.005, 0.0)).r - texture2D(uMask, vUv - vec2(0.005, 0.0)).r;
    float my = texture2D(uMask, vUv + vec2(0.0, 0.005)).r - texture2D(uMask, vUv - vec2(0.0, 0.005)).r;
    float edge = clamp(length(vec2(mx, my)) * 4.0, 0.0, 1.0);

    vec3 base = mix(vec3(0.085, 0.008, 0.014), vec3(0.010, 0.009, 0.013), vUv.y);
    vec3 rim  = vec3(0.34, 0.010, 0.030);
    vec3 col  = mix(base, rim, edge * 0.55 * (1.0 - vUv.y));

    float a = m * (0.20 + 0.40 * (1.0 - vUv.y) + edge * 0.18) * uOpacity;
    gl_FragColor = vec4(col, a);
  }
`;

const PHOTO_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PHOTO_FRAG = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2  uMouse;
  uniform float uAspect;
  uniform float uRadius;
  uniform float uActive;
  uniform float uOpacity;

  varying vec2 vUv;

  void main() {
    vec2  p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float d = length(p - uMouse);

    float mask = 1.0 - smoothstep(uRadius * 0.05, uRadius * 0.98, d);
    mask = pow(mask, 1.35) * uActive * uOpacity;

    // red light bleeding just past the reveal boundary
    float rim = smoothstep(uRadius * 0.62, uRadius * 0.98, d)
              * (1.0 - smoothstep(uRadius * 0.98, uRadius * 1.22, d));

    vec3 tex = texture2D(uTex, vUv).rgb;
    tex = pow(max(tex, 0.0), vec3(0.90)) * 1.16 + 0.012;

    vec3 col = tex + vec3(0.62, 0.015, 0.05) * rim * 0.30;

    gl_FragColor = vec4(col, mask + rim * 0.14 * uActive * uOpacity);
  }
`;

export interface PortraitEngine {
  load(): Promise<void>;
  assemble(delay?: number): void;
  setMorph(v: number): void;
  setAnchor(x: number, y: number): void;
  onRevealStart(cb: () => void): void;
  dispose(): void;
}

export type EngineOptions = {
  container: HTMLElement;
  photoUrl: string;
  maskUrl: string;
  /** particles to aim for on a desktop-class device */
  density?: number;
  /** 0.42 on wide viewports → portrait centre sits at that fraction of width */
  anchorX?: number;
  anchorY?: number;
  reducedMotion?: boolean;
};

type Layout = {
  w: number;
  h: number;
  aspect: number;
  scale: number;
  cx: number;
  cy: number;
  rw: number;
  rh: number;
  sizeScale: number;
};

const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export class ParticlePortrait implements PortraitEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.OrthographicCamera;
  private group = new THREE.Group();

  private points!: THREE.Points;
  private pointsMat!: THREE.ShaderMaterial;
  private photo!: THREE.Mesh;
  private photoMat!: THREE.ShaderMaterial;
  private aura!: THREE.Mesh;
  private auraMat!: THREE.ShaderMaterial;

  private layout: Layout = { w: 1, h: 1, aspect: 1, scale: 1, cx: 0, cy: 0, rw: 1, rh: 1, sizeScale: 1 };

  private raf = 0;
  private clock = new THREE.Clock();
  private running = false;
  private visible = true;
  private disposed = false;

  private reduced = false;

  // pointer state (unit space around portrait centre, see layout())
  private mouseTarget = new THREE.Vector2(0, 1.6);
  private mouse = new THREE.Vector2(0, 1.6);
  private activeTarget = 0;
  private active = 0;

  private assembleAt = Infinity;
  private formDone = false;
  private formDur = 1700;

  private morphTarget = 0;
  private morph = 0;

  private ro?: ResizeObserver;
  private io?: IntersectionObserver;
  private detachPointer?: () => void;

  private onFirstReveal?: () => void;
  private hasRevealed = false;

  constructor(opts: EngineOptions) {
    this.opts = opts;
    this.container = opts.container;
    this.reduced = !!opts.reducedMotion;

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: "high-performance",
      premultipliedAlpha: false,
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
    this.container.appendChild(this.renderer.domElement);

    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    this.camera.position.z = 10;
    this.scene.add(this.group);

    this.layoutNow();
    this.bindPointer();

    this.ro = new ResizeObserver(() => this.layoutNow());
    this.ro.observe(this.container);

    this.io = new IntersectionObserver(
      (entries) => {
        this.visible = entries.some((e) => e.isIntersecting);
        this.visible ? this.start() : this.stop();
      },
      { threshold: 0.01 }
    );
    this.io.observe(this.container);

    document.addEventListener("visibilitychange", this.onDocVis);
    this.start();
  }

  /** Called once the intro has played — points fly into the portrait. */
  assemble(delay = 0) {
    this.assembleAt = this.clock.getElapsedTime() * 1000 + delay;
    if (this.reduced) {
      this.formDone = true;
      if (this.pointsMat) this.pointsMat.uniforms.uForm.value = 1;
    }
  }

  onRevealStart(cb: () => void) {
    this.onFirstReveal = cb;
  }

  /** Reposition the portrait anchor (fraction of the container) — responsive. */
  setAnchor(x: number, y: number) {
    this.anchorX = x;
    this.anchorY = y;
    this.layoutNow();
  }

  setMorph(v: number) {
    this.morphTarget = clamp(v, 0, 1);
    if (this.reduced) this.pointsMat.uniforms.uMorph.value = this.morphTarget;
  }

  // ---------------------------------------------------------------- pointer
  private bindPointer() {
    const rectOf = () => this.container.getBoundingClientRect();

    // Listening on window keeps the portrait interactive even when other
    // layers sit above the canvas; hit-testing decides when it engages.
    const onMove = (e: PointerEvent) => {
      const r = rectOf();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (e.pointerType === "touch") {
        if (this.touchHeld) this.set(x, y, true);
        return;
      }
      if (this.hitTest(x, y)) this.set(x, y, true);
      else this.activeTarget = 0;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      const r = rectOf();
      if (!this.hitTest(e.clientX - r.left, e.clientY - r.top)) return;
      this.touchHeld = true;
      this.set(e.clientX - r.left, e.clientY - r.top, true);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      this.touchHeld = false;
      window.setTimeout(() => {
        if (!this.touchHeld) this.activeTarget = 0;
      }, 1100);
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      this.activeTarget = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchstart", () => {}, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("pointerout", onLeave, { passive: true });

    this.detachPointer = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("pointerout", onLeave);
    };
  }

  private set(x: number, y: number, engage: boolean) {
    this.mouseTarget.copy(this.toUnit(x, y));
    if (engage) {
      this.activeTarget = 1;
      if (!this.hasRevealed) {
        this.hasRevealed = true;
        this.onFirstReveal?.();
      }
    }
  }

  private touchHeld = false;

  private hitTest(x: number, y: number) {
    const r = this.layout;
    return Math.abs(x - r.cx) < r.rw * 0.62 && Math.abs(y - r.cy) < r.rh * 0.62;
  }

  /** client px → unit space where the portrait is 1.0 tall and `aspect` wide */
  private toUnit(x: number, y: number) {
    const r = this.layout;
    const ar = this.photoAspect;
    return new THREE.Vector2(
      ((x - r.cx) / r.rw) * ar,
      -((y - r.cy) / r.rh)
    );
  }

  private photoAspect = 0.724;

  // ---------------------------------------------------------------- layout
  private layoutNow() {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const aspect = w / h;

    this.camera.left = -aspect;
    this.camera.right = aspect;
    this.camera.top = 1;
    this.camera.bottom = -1;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(w, h, false);

    const anchorX = this.anchorX;
    const anchorY = this.anchorY;
    const cx = w * anchorX;
    const cy = h * anchorY;

    const halfW = Math.min(cx, w - cx) / w; // 0..0.5
    const halfH = Math.min(cy, h - cy) / h;

    const byHeight = 2 * halfH * 0.98 * 2; // portrait height in plane units
    const byWidth = (2 * halfW * 2 * aspect) / this.photoAspect;
    const scale = Math.min(byHeight, byWidth, 2 * 0.9);

    const planeX = (cx / w) * 2 * aspect - aspect;
    const planeY = 1 - (cy / h) * 2;
    this.group.position.set(planeX, planeY, 0);

    const rw = (this.photoAspect * scale * w) / (2 * aspect);
    const rh = (scale * h) / 2;

    this.layout = { w, h, aspect, scale, cx, cy, rw, rh, sizeScale: (rh / 620) * this.renderer.getPixelRatio() };

    if (this.pointsMat) {
      this.pointsMat.uniforms.uScale.value = scale;
      this.pointsMat.uniforms.uSizeScale.value = this.layout.sizeScale;
      this.photoMat.uniforms.uOpacity.value = 1;
    }
    if (this.photo) {
      this.photo.scale.setScalar(scale);
    }
    if (this.aura) {
      this.aura.scale.setScalar(scale);
    }
    this.render();
  }

  private anchorX = 0.5;
  private anchorY = 0.5;

  // ---------------------------------------------------------------- build
  async load() {
    const [photo, mask] = await Promise.all([
      loadImage(this.opts.photoUrl),
      loadImage(this.opts.maskUrl),
    ]);
    if (this.disposed) return;

    this.photoAspect = photo.naturalWidth / photo.naturalHeight;
    this.anchorX = this.opts.anchorX ?? 0.5;
    this.anchorY = this.opts.anchorY ?? 0.5;

    const target = this.opts.density ?? 26000;
    const cloud = buildCloud(photo, mask, target);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(cloud.count * 3), 3));
    geo.setAttribute("aTarget", new THREE.BufferAttribute(cloud.target, 3));
    geo.setAttribute("aAlt", new THREE.BufferAttribute(cloud.alt, 3));
    geo.setAttribute("aScatter", new THREE.BufferAttribute(cloud.scatter, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(cloud.color, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(cloud.size, 1));
    geo.setAttribute("aBright", new THREE.BufferAttribute(cloud.bright, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(cloud.seed, 1));
    geo.setAttribute("aFade", new THREE.BufferAttribute(cloud.fade, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);

    this.pointsMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uForm: { value: this.reduced ? 1 : 0 },
        uScale: { value: this.layout.scale },
        uSizeScale: { value: this.layout.sizeScale },
        uMouse: { value: new THREE.Vector2(0, 1.6) },
        uRadius: { value: 0.30 },
        uPush: { value: 0.17 },
        uActive: { value: 0 },
        uWander: { value: this.reduced ? 0 : 0.0022 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geo, this.pointsMat);
    this.points.renderOrder = 2;
    this.points.frustumCulled = false;
    this.group.add(this.points);

    // — faint silhouette behind everything: grounds the body in the dark —
    const maskTex = new THREE.Texture(mask);
    maskTex.colorSpace = THREE.NoColorSpace;
    maskTex.minFilter = THREE.LinearFilter;
    maskTex.magFilter = THREE.LinearFilter;
    maskTex.generateMipmaps = false;
    maskTex.needsUpdate = true;

    this.auraMat = new THREE.ShaderMaterial({
      vertexShader: PHOTO_VERT,
      fragmentShader: AURA_FRAG,
      uniforms: {
        uMask: { value: maskTex },
        uOpacity: { value: this.reduced ? 0.9 : 0 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    this.aura = new THREE.Mesh(new THREE.PlaneGeometry(this.photoAspect, 1, 1, 1), this.auraMat);
    this.aura.renderOrder = 0;
    this.aura.scale.setScalar(this.layout.scale);
    this.group.add(this.aura);

    // — the photograph, revealed only through the cursor ————————
    const tex = new THREE.Texture(photo);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;

    this.photoMat = new THREE.ShaderMaterial({
      vertexShader: PHOTO_VERT,
      fragmentShader: PHOTO_FRAG,
      uniforms: {
        uTex: { value: tex },
        uMouse: { value: new THREE.Vector2(0, 1.6) },
        uAspect: { value: this.photoAspect },
        uRadius: { value: 0.30 },
        uActive: { value: 0 },
        uOpacity: { value: 1 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    this.photo = new THREE.Mesh(new THREE.PlaneGeometry(this.photoAspect, 1, 1, 1), this.photoMat);
    this.photo.renderOrder = 1;
    this.photo.scale.setScalar(this.layout.scale);
    this.group.add(this.photo);

    this.layoutNow();
    this.render();
  }

  // ---------------------------------------------------------------- loop
  private onDocVis = () => {
    document.hidden ? this.stop() : this.visible && this.start();
  };

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.clock.start();
    const tick = () => {
      if (!this.running) return;
      this.update();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private update() {
    if (!this.pointsMat) return;
    const t = this.clock.getElapsedTime() * 1000;

    // form-in
    let f = 1;
    if (!this.formDone) {
      const p = clamp((t - this.assembleAt) / this.formDur, 0, 1);
      f = easeOutQuint(p);
      if (p >= 1) this.formDone = true;
      else f = f * 0.999 + 0.001;
    }
    const spread = this.reduced ? 1 : 0.35 + f * 0.65;
    this.pointsMat.uniforms.uForm.value = f;

    // smoothing
    const k = this.reduced ? 1 : 0.16;
    this.mouse.lerp(this.mouseTarget, k);
    this.active += (this.activeTarget - this.active) * (this.reduced ? 1 : 0.11);
    this.morph += (this.morphTarget - this.morph) * (this.reduced ? 1 : 0.07);

    if (this.auraMat) {
      this.auraMat.uniforms.uOpacity.value = 0.55 * Math.min(1, f * 1.4);
    }

    const u = this.pointsMat.uniforms;
    u.uTime.value = this.clock.getElapsedTime();
    u.uMouse.value.copy(this.mouse);
    u.uActive.value = this.active * spread;
    u.uMorph.value = this.morph;
    u.uRadius.value = 0.30 + this.morph * 0.25;

    const pu = this.photoMat.uniforms;
    pu.uMouse.value.copy(this.mouse);
    pu.uActive.value = this.active;
    pu.uRadius.value = 0.30;

    const hidden = this.active < 0.005;
    this.photo.visible = !hidden;

    this.render();
  }

  private render() {
    if (this.disposed) return;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.ro?.disconnect();
    this.io?.disconnect();
    this.detachPointer?.();
    document.removeEventListener("visibilitychange", this.onDocVis);
    this.points?.geometry.dispose();
    (this.pointsMat as THREE.ShaderMaterial | undefined)?.dispose();
    (this.photoMat as THREE.ShaderMaterial | undefined)?.dispose();
    (this.auraMat as THREE.ShaderMaterial | undefined)?.dispose();
    this.aura?.geometry.dispose();
    this.photo?.geometry.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private opts: EngineOptions;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image failed: " + src));
    img.src = src;
  });
}

// ---------------------------------------------------------------------------
// sampling
// ---------------------------------------------------------------------------
export type Cloud = {
  count: number;
  target: Float32Array;
  alt: Float32Array;
  scatter: Float32Array;
  color: Float32Array;
  size: Float32Array;
  bright: Float32Array;
  seed: Float32Array;
  fade: Float32Array;
};

const SAMPLE_W = 420;

export function buildCloud(photo: HTMLImageElement, mask: HTMLImageElement, count: number): Cloud {
  const ar = photo.naturalWidth / photo.naturalHeight;
  const sw = SAMPLE_W;
  const sh = Math.max(1, Math.round(sw / ar));

  const pc = document.createElement("canvas");
  pc.width = sw;
  pc.height = sh;
  const pctx = pc.getContext("2d", { willReadFrequently: true })!;
  pctx.drawImage(photo, 0, 0, sw, sh);
  const pd = pctx.getImageData(0, 0, sw, sh).data;

  const mc = document.createElement("canvas");
  mc.width = sw;
  mc.height = sh;
  const mctx = mc.getContext("2d", { willReadFrequently: true })!;
  mctx.drawImage(mask, 0, 0, sw, sh);
  const md = mctx.getImageData(0, 0, sw, sh).data;

  const maskAt = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= sw || y >= sh) return 0;
    return md[(y * sw + x) * 4] / 255;
  };

  const target = new Float32Array(count * 3);
  const alt = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const bright = new Float32Array(count);
  const seed = new Float32Array(count);
  const fade = new Float32Array(count);

  // palette
  const SILVER = [0.74, 0.75, 0.78];
  const WHITE = [1.0, 0.99, 0.97];
  const CRIMSON = [0.52, 0.015, 0.05];
  const EMBER = [0.86, 0.05, 0.09];
  const DUST = [0.30, 0.31, 0.34];

  let i = 0;
  let guard = count * 60;
  while (i < count && guard-- > 0) {
    const dust = i >= count * 0.93;
    const x = (Math.random() * sw) | 0;
    const y = (Math.random() * sh) | 0;
    const o = (y * sw + x) * 4;

    const m = maskAt(x, y);
    const px = pd[o] / 255;
    const py = pd[o + 1] / 255;
    const pz = pd[o + 2] / 255;
    const lum = 0.2126 * px + 0.7152 * py + 0.0722 * pz;

    if (!dust) {
      // density: silhouette decides *where*, luminance decides *how much*
      const w = m * (0.28 + 1.2 * Math.pow(lum, 0.8));
      if (w <= 0.02 || Math.random() > w / 0.92) continue;
    }

    // edge strength → red rim light around the silhouette
    const edge =
      Math.abs(maskAt(x + 3, y) - maskAt(x - 3, y)) + Math.abs(maskAt(x, y + 3) - maskAt(x, y - 3));

    const u = (x + Math.random()) / sw;
    const v = (y + Math.random()) / sh;

    const tx = (u - 0.5) * ar;
    const ty = 0.5 - v;

    // depth: brighter pixels sit forward, plus jitter
    const z = (Math.random() - 0.5) * 0.06 + lum * 0.05 + edge * 0.03;

    target[i * 3] = tx;
    target[i * 3 + 1] = ty;
    target[i * 3 + 2] = z;

    // scroll morph: the figure loosens and drifts upward like ash
    const spread = 1.35 + Math.random() * 1.15;
    alt[i * 3] = tx * spread + (Math.random() - 0.5) * 0.55;
    alt[i * 3 + 1] = ty * spread * 0.72 + 0.30 + Math.random() * 0.85;
    alt[i * 3 + 2] = (Math.random() - 0.5) * 0.9;

    // far-away starting cloud
    const sr = 1.4 + Math.random() * 1.9;
    const sa = Math.random() * Math.PI * 2;
    const sp = Math.acos(2 * Math.random() - 1);
    scatter[i * 3] = Math.sin(sp) * Math.cos(sa) * sr;
    scatter[i * 3 + 1] = Math.cos(sp) * sr * 0.9;
    scatter[i * 3 + 2] = Math.sin(sp) * Math.sin(sa) * sr;

    // colour: brightness and silhouette edge pick from the palette
    let c: number[];
    const t = Math.random();
    if (dust) c = DUST;
    else if (edge > 0.85 && t < 0.5) c = t < 0.3 ? EMBER : CRIMSON;
    else if (lum > 0.7 && t < 0.32) c = WHITE;
    else if (t < 0.075) c = CRIMSON;
    else if (t < 0.1) c = EMBER;
    else c = SILVER;

    color[i * 3] = c[0];
    color[i * 3 + 1] = c[1];
    color[i * 3 + 2] = c[2];

    size[i] = dust ? 0.4 + Math.random() * 0.45 : 0.5 + Math.random() * 0.75 + Math.pow(lum, 1.3) * 1.1;
    bright[i] = dust ? 0.06 + Math.random() * 0.12 : 0.12 + Math.pow(lum, 0.8) * 1.55;
    seed[i] = Math.random();
    fade[i] = dust ? 0.18 : 0.45 + Math.random() * 0.35 + lum * 0.2;

    // dissolve the frame edges so the silhouette never ends on a straight cut
    const edgeFade =
      Math.min(1, Math.max(0, (ty + 0.5) / 0.12)) *
      Math.min(1, Math.max(0, (0.5 - ty) / 0.04)) *
      Math.min(1, Math.max(0, (tx / ar + 0.5) / 0.035)) *
      Math.min(1, Math.max(0, (0.5 - tx / ar) / 0.035));
    fade[i] *= Math.max(0.06, edgeFade);

    i++;
  }

  const used = i || 1;
  return {
    count: used,
    target: target.slice(0, used * 3),
    alt: alt.slice(0, used * 3),
    scatter: scatter.slice(0, used * 3),
    color: color.slice(0, used * 3),
    size: size.slice(0, used),
    bright: bright.slice(0, used),
    seed: seed.slice(0, used),
    fade: fade.slice(0, used),
  };
}
