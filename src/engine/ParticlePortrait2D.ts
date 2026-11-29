import {
  buildCloud,
  loadImage,
  DARK_PALETTE,
  LIGHT_PALETTE,
  type Cloud,
  type EngineTheme,
  type PortraitEngine,
} from "./ParticlePortrait";

type Opts = {
  container: HTMLElement;
  photoUrl: string;
  maskUrl: string;
  density?: number;
  reducedMotion?: boolean;
};

type Mode = "blit" | "splat";

/* ------------------------------------------------------------------ *
 * Sprite atlas + CPU splat renderer for the Canvas-2D fallback.
 *
 * Two look-identical renderers, picked per device by timing a few frames
 * of each on load:
 *   blit  — pre-rendered atlas cells (4 colours × 6 sizes × 5 alpha
 *           levels) blitted 1:1 with integer drawImage calls, so scroll
 *           and paint never touch a scale or a per-particle globalAlpha.
 *   splat — particles stamped straight into one reused frame buffer and
 *           uploaded with a single putImageData per frame. Wins wherever
 *           the canvas is software-rendered (no GPU) because it replaces
 *           thousands of drawImage calls with tight integer loops.
 *
 * Both share the same sampling (matte^1.5 × luminance), the same push,
 * morph and assemble animation, and the same photo reveal: the portrait
 * is pre-scaled once to device pixels and only the small square around
 * the cursor is composited, through a feathered radial mask.
 * ------------------------------------------------------------------ */

const SIZE_LV = 6;
const ALPHA_LV = 5;
const SIZE_MIN = 2.0; // sprite diameter, CSS px
const SIZE_MAX = 8.0;
const COLOR_COUNT = 4;
// The CPU buffer stays fully transparent where no particle lands, so it composites
// additively over the aura and the page without lifting a visible rectangle.
const CLEAR32 = 0;

// The four particle inks, per theme.
const RGB_DARK: [number, number, number][] = [
  [245, 245, 245],
  [192, 192, 192],
  [139, 0, 21],
  [87, 0, 13],
];
// deep blue / cool grey inks for light mode
const RGB_LIGHT: [number, number, number][] = [
  [26, 46, 74],
  [67, 84, 107],
  [36, 75, 120],
  [20, 42, 70],
];
let RGB: [number, number, number][] = RGB_DARK;

const ALPHA_AT = (ai: number) => 0.1 + (0.9 * ai) / (ALPHA_LV - 1);

/** Softens the four edges of a canvas in place (destination-out over the full
 *  canvas: a composite op restricted to a sub-rect would clear everything else). */
function featherEdges(g: CanvasRenderingContext2D, w: number, h: number, f: number) {
  g.globalCompositeOperation = "destination-out";
  const edges: [number, number, number, number][] = [
    [0, 0, f, 0],
    [w, 0, w - f, 0],
    [0, 0, 0, f],
    [0, h, 0, h - f],
  ];
  for (const [x0, y0, x1, y1] of edges) {
    const grd = g.createLinearGradient(x0, y0, x1, y1);
    grd.addColorStop(0, "rgba(0,0,0,1)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  }
  g.globalCompositeOperation = "source-over";
}



export class ParticlePortrait2D implements PortraitEngine {
  private opts: Opts;
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private reduced: boolean;

  private mode: Mode = "blit";
  private perf: { blit: number; splat: number } | null = null;
  private work: number[] = [];
  private debug = false;
  private phase = { stamp: [] as number[], upload: [] as number[], comp: [] as number[] };

  private photo?: HTMLImageElement;
  private cloud?: Cloud;
  private aura?: HTMLCanvasElement;

  private dpr = 1;
  private w = 1;
  private h = 1;
  private rect = { x: 0, y: 0, w: 1, h: 1 };
  private anchor = { x: 0.5, y: 0.5 };

  // particle state
  private live!: Uint8Array;
  private ci!: Uint8Array;
  private ai!: Uint8Array;
  private baseD!: Float32Array;
  private ox!: Float32Array;
  private oy!: Float32Array;

  // sprites + CPU buffers
  private atlas?: HTMLCanvasElement;
  private cell = 0;
  private dims: number[] = [];
  private stamps: Uint8Array[][] = [];
  private frameImg?: ImageData;
  private fb?: Uint8ClampedArray;
  private fb32?: Uint32Array;
  private off?: HTMLCanvasElement;
  private offCtx?: CanvasRenderingContext2D;

  // photo reveal
  private photoLayer?: HTMLCanvasElement;
  private revealMask?: HTMLCanvasElement;
  private revealScratch?: HTMLCanvasElement;
  private revealCtx?: CanvasRenderingContext2D;

  private box = { x: 0, y: 0, w: 1, h: 1 };
  private dirty = { x: 0, y: 0, w: 0, h: 0 };
  private prevDirty = { x: 0, y: 0, w: 0, h: 0 };

  private raf = 0;
  private running = false;
  private disposed = false;
  private t0 = performance.now();
  private assembleAt = Infinity;
  private form = 0;
  private morph = 0;
  private morphTarget = 0;

  private cur = { x: -9999, y: -9999 };
  private target = { x: -9999, y: -9999 };
  private active = 0;
  private activeTarget = 0;
  private hasRevealed = false;
  private theme: EngineTheme;
  private maskImg?: HTMLImageElement;
  private onFirstReveal?: () => void;
  private io?: IntersectionObserver;
  private ro?: ResizeObserver;
  private touchHeld = false;
  private detach?: () => void;

  constructor(opts: Opts) {
    this.opts = opts;
    this.container = opts.container;
    this.reduced = !!opts.reducedMotion;
    this.theme = (opts as any).theme ?? "dark";
    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
    this.container.appendChild(this.canvas);
    const c = this.canvas.getContext("2d", { alpha: true });
    if (!c) throw new Error("canvas2d unavailable");
    this.ctx = c;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.buildAtlas();
    this.measure();
    this.bind();

    this.ro = new ResizeObserver(() => this.measure());
    this.ro.observe(this.container);
    this.io = new IntersectionObserver(
      (e) => {
        const vis = e.some((x) => x.isIntersecting);
        vis ? this.start() : this.stop();
      },
      { threshold: 0.01 }
    );
    this.io.observe(this.container);
    this.start();
  }

  /* ---------------------------- sprites ---------------------------- */

  private buildAtlas() {
    const dpr = this.dpr;
    this.dims = [];
    for (let i = 0; i < SIZE_LV; i++) {
      const d = SIZE_MIN + ((SIZE_MAX - SIZE_MIN) * i) / (SIZE_LV - 1);
      this.dims.push(Math.max(3, Math.ceil(d * dpr) + 1));
    }
    this.cell = Math.max(...this.dims) + 2;

    const cv = document.createElement("canvas");
    cv.width = this.cell * SIZE_LV * ALPHA_LV;
    cv.height = this.cell * COLOR_COUNT;
    const g = cv.getContext("2d")!;

    for (let si = 0; si < SIZE_LV; si++) {
      const dim = this.dims[si];
      const rad = dim / 2;
      for (let ai = 0; ai < ALPHA_LV; ai++) {
        const a = ALPHA_AT(ai);
        for (let k = 0; k < COLOR_COUNT; k++) {
          const [r, gg, b] = RGB[k];
          const x0 = (si * ALPHA_LV + ai) * this.cell;
          const y0 = k * this.cell;
          const grad = g.createRadialGradient(x0 + rad, y0 + rad, 0, x0 + rad, y0 + rad, rad);
          grad.addColorStop(0, `rgba(${r},${gg},${b},${a})`);
          grad.addColorStop(0.4, `rgba(${r},${gg},${b},${a})`);
          grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
          g.fillStyle = grad;
          g.fillRect(x0, y0, dim, dim);
        }
      }
    }
    this.atlas = cv;

    // CPU stamps: the same coverage profile, alpha baked in, one per cell
    const masks: Uint8Array[][] = [];
    for (let si = 0; si < SIZE_LV; si++) {
      const dim = this.dims[si];
      const r = dim / 2;
      const row: Uint8Array[] = [];
      for (let ai = 0; ai < ALPHA_LV; ai++) {
        const a = ALPHA_AT(ai);
        const buf = new Uint8Array(dim * dim);
        for (let y = 0; y < dim; y++) {
          for (let x = 0; x < dim; x++) {
            const dx = x + 0.5 - r;
            const dy = y + 0.5 - r;
            const t = Math.sqrt(dx * dx + dy * dy) / r;
            const cov = t >= 1 ? 0 : t < 0.4 ? 1 : 1 - (t - 0.4) / 0.6;
            buf[y * dim + x] = Math.round(cov * a * 255);
          }
        }
        row.push(buf);
      }
      masks.push(row);
    }
    this.stamps = masks;
  }

  private buildRevealMask() {
    const dpr = this.dpr;
    const R = Math.max(8, Math.round(this.pushRadius() * dpr));
    const cv = document.createElement("canvas");
    cv.width = cv.height = R * 2;
    const g = cv.getContext("2d")!;
    const grd = g.createRadialGradient(R, R, 0, R, R, R);
    grd.addColorStop(0, "rgba(0,0,0,1)");
    grd.addColorStop(0.55, "rgba(0,0,0,0.97)");
    grd.addColorStop(0.82, "rgba(0,0,0,0.42)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, R * 2, R * 2);
    this.revealMask = cv;

    const sc = document.createElement("canvas");
    sc.width = sc.height = R * 2;
    this.revealScratch = sc;
    this.revealCtx = sc.getContext("2d")!;
  }

  /* ----------------------------- load ------------------------------ */

  onRevealStart(cb: () => void) {
    this.onFirstReveal = cb;
  }

  setTheme(theme: EngineTheme) {
    if (theme === this.theme) return;
    this.theme = theme;
    RGB = theme === "light" ? RGB_LIGHT : RGB_DARK;
    this.buildAtlas();
    if (this.maskImg) this.buildAura(this.maskImg);
    this.draw();
  }

  setAnchor(x: number, y: number) {
    if (x === this.anchor.x && y === this.anchor.y) return;
    this.anchor = { x, y };
    this.measure();
  }

  setMorph(v: number) {
    this.morphTarget = Math.max(0, Math.min(1, v));
    if (this.reduced) this.morph = this.morphTarget;
  }

  assemble(delay = 0) {
    this.assembleAt = performance.now() + delay;
    if (this.reduced) this.form = 1;
  }

  async load() {
    const [photo, mask] = await Promise.all([
      loadImage(this.opts.photoUrl),
      loadImage(this.opts.maskUrl),
    ]);
    if (this.disposed) return;
    this.photo = photo;
    this.maskImg = mask;
    this.buildAura(mask);

    const budget = Math.min((this.opts.density ?? 6000) * 0.2, 11000);
    this.cloud = buildCloud(photo, mask, Math.round(budget));
    this.buildParticles();
    this.measure();
    this.calibrate();
    this.exposeDebug();
    this.draw();
  }

  private buildParticles() {
    const cl = this.cloud!;
    const n = cl.count;
    this.live = new Uint8Array(n);
    this.ci = new Uint8Array(n);
    this.ai = new Uint8Array(n);
    this.baseD = new Float32Array(n);
    this.ox = new Float32Array(n);
    this.oy = new Float32Array(n);

    for (let i = 0; i < n; i++) {
      const r = cl.color[i * 3];
      const g = cl.color[i * 3 + 1];
      let ci: number;
      if (g > 0.3) ci = r > 0.9 ? 0 : 1; // white / silver
      else ci = r > 0.7 ? 2 : 3; // ember / deep red

      const a = Math.min(1, cl.bright[i] * 0.95 * (0.42 + cl.fade[i] * 0.5));
      let ai = Math.round(((a - 0.1) / 0.9) * (ALPHA_LV - 1));
      ai = Math.max(0, Math.min(ALPHA_LV - 1, ai));

      // the old per-frame alpha styles are gone: very faint dust is culled
      if (a < 0.055) continue;

      this.live[i] = 1;
      this.ci[i] = ci;
      this.ai[i] = ai;
      this.baseD[i] = cl.size[i] * 2.6;
    }
  }

  private buildAura(mask: HTMLImageElement) {
    const w = 260;
    const h = Math.max(1, Math.round((w * mask.naturalHeight) / mask.naturalWidth));
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const c = cv.getContext("2d")!;
    c.drawImage(mask, 0, 0, w, h);
    c.globalCompositeOperation = "source-in";
    const grd = c.createLinearGradient(0, 0, 0, h);
    if (this.theme === "light") {
      grd.addColorStop(0, "rgba(196, 208, 222, 0.95)");
      grd.addColorStop(0.55, "rgba(178, 194, 212, 0.97)");
      grd.addColorStop(1, "rgba(150, 172, 196, 0.97)");
    } else {
      grd.addColorStop(0, "rgba(26, 4, 9, 0.92)");
      grd.addColorStop(0.55, "rgba(58, 6, 15, 0.95)");
      grd.addColorStop(1, "rgba(96, 8, 22, 0.95)");
    }
    c.fillStyle = grd;
    c.fillRect(0, 0, w, h);

    // soften the aura's own rectangular edge so it never reads as a panel
    featherEdges(c, w, h, Math.max(3, Math.round(w * 0.14)));
    this.aura = cv;
  }

  /* ---------------------------- layout ----------------------------- */

  private pushRadius() {
    return Math.min(190, Math.max(110, Math.max(this.rect.w, this.rect.h) * 0.3));
  }

  private measure() {
    const r = this.container.getBoundingClientRect();
    this.w = Math.max(1, r.width);
    this.h = Math.max(1, r.height);
    const cw = Math.round(this.w * this.dpr);
    const ch = Math.round(this.h * this.dpr);
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }

    const ar = this.photo ? this.photo.naturalWidth / this.photo.naturalHeight : 0.75;
    const cx = this.w * this.anchor.x;
    const cy = this.h * this.anchor.y;
    const halfH = Math.min(cy, this.h - cy);
    const halfW = Math.min(cx, this.w - cx);
    let ph = halfH * 2 * 0.9;
    let pw = ph * ar;
    if (pw > halfW * 2 * 0.97) {
      pw = halfW * 2 * 0.97;
      ph = pw / ar;
    }
    this.rect = { x: cx - pw / 2, y: cy - ph / 2, w: pw, h: ph };

    this.computeBox();
    this.buildRevealMask();
    this.buildPhotoLayer();

    // CPU frame buffers (full stage, device px)
    this.frameImg = this.ctx.createImageData(cw, ch);
    this.fb = this.frameImg.data;
    this.fb32 = new Uint32Array(this.fb.buffer);
    if (!this.off) this.off = document.createElement("canvas");
    this.off.width = cw;
    this.off.height = ch;
    this.offCtx = this.off.getContext("2d")!;

    this.draw();
  }

  /** Bounding box of the resting particle field, so the CPU path only touches what it must. */
  private computeBox() {
    const cl = this.cloud;
    if (!cl) {
      this.box = { ...this.rect };
      return;
    }
    const cxP = this.rect.x + this.rect.w / 2;
    const cyP = this.rect.y + this.rect.h / 2;
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let i = 0; i < cl.count; i++) {
      const bx = cxP + cl.target[i * 3] * this.rect.h;
      const by = cyP - cl.target[i * 3 + 1] * this.rect.h;
      if (bx < x0) x0 = bx;
      if (bx > x1) x1 = bx;
      if (by < y0) y0 = by;
      if (by > y1) y1 = by;
    }
    if (!isFinite(x0)) {
      this.box = { ...this.rect };
      return;
    }
    this.box = { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
  }

  private buildPhotoLayer() {
    if (!this.photo) return;
    const dpr = this.dpr;
    const lw = Math.max(1, Math.round(this.rect.w * dpr));
    const lh = Math.max(1, Math.round(this.rect.h * dpr));
    if (!this.photoLayer) this.photoLayer = document.createElement("canvas");
    this.photoLayer.width = lw;
    this.photoLayer.height = lh;
    const g = this.photoLayer.getContext("2d", { alpha: true })!;
    g.clearRect(0, 0, lw, lh);
    g.imageSmoothingQuality = "high";
    g.drawImage(this.photo, 0, 0, lw, lh);

    // the reveal circle can reach past the fitted portrait: feather the edges
    // so it fades out instead of ending on a straight seam
    featherEdges(g, lw, lh, Math.max(2, Math.round(16 * dpr)));
  }

  /* ----------------------------- input ----------------------------- */

  private bind() {
    const rectOf = () => this.container.getBoundingClientRect();
    const hit = (x: number, y: number) =>
      Math.abs(x - (this.rect.x + this.rect.w / 2)) < this.rect.w * 0.6 &&
      Math.abs(y - (this.rect.y + this.rect.h / 2)) < this.rect.h * 0.6;

    const move = (e: PointerEvent) => {
      const r = rectOf();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (e.pointerType === "touch") {
        if (this.touchHeld) this.setPointer(x, y);
        return;
      }
      if (hit(x, y)) this.setPointer(x, y);
      else this.activeTarget = 0;
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      const r = rectOf();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (!hit(x, y)) return;
      this.touchHeld = true;
      this.setPointer(x, y);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      this.touchHeld = false;
      window.setTimeout(() => {
        if (!this.touchHeld) this.activeTarget = 0;
      }, 1100);
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      this.activeTarget = 0;
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("pointercancel", up, { passive: true });
    window.addEventListener("pointerout", leave, { passive: true });
    this.detach = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("pointerout", leave);
    };
  }

  private setPointer(x: number, y: number) {
    this.target.x = x;
    this.target.y = y;
    this.activeTarget = 1;
    if (!this.hasRevealed) {
      this.hasRevealed = true;
      this.onFirstReveal?.();
    }
    if (this.reduced) {
      this.cur.x = x;
      this.cur.y = y;
      this.active = 1;
      this.draw();
    }
  }

  /* ----------------------------- loop ------------------------------ */

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.step();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private step() {
    if (!this.cloud) return;
    const now = performance.now();
    if (!this.reduced && this.form < 1 && now >= this.assembleAt) {
      this.form = Math.min(1, this.form + 0.018);
    }
    const k = this.reduced ? 1 : 0.16;
    this.cur.x += (this.target.x - this.cur.x) * k;
    this.cur.y += (this.target.y - this.cur.y) * k;
    this.active += (this.activeTarget - this.active) * (this.reduced ? 1 : 0.12);
    this.morph += (this.morphTarget - this.morph) * (this.reduced ? 1 : 0.08);
    this.draw(now);
  }

  /* ----------------------------- draw ------------------------------ */

  private draw(now = performance.now()) {
    const t0 = performance.now();
    this.drawFrame(now);
    if (this.debug) {
      this.work.push(performance.now() - t0);
      if (this.work.length > 240) this.work.shift();
    }
  }

  private drawFrame(now = performance.now()) {
    if (!this.photo || !this.cloud || !this.atlas) return;
    const form = this.reduced ? 1 : this.form;
    const revealOn = this.active > 0.004;
    if (this.mode === "splat" && this.fb && this.off && this.offCtx) {
      this.drawSplat(now, form, revealOn);
    } else {
      this.drawBlit(now, form, revealOn);
    }
  }

  private drawBlit(now: number, form: number, revealOn: boolean) {
    const { ctx, canvas, atlas } = this;
    const dpr = this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.paintAura(ctx, form);

    if (revealOn) this.paintReveal(ctx);

    if (!atlas) return;
    const cl = this.cloud!;
    const ta = cl.target;
    const al = cl.alt;
    const sc = cl.scatter;
    const sd = cl.seed;
    const n = cl.count;
    const r = this.rect;
    const cxP = r.x + r.w / 2;
    const cyP = r.y + r.h / 2;
    const R = this.pushRadius();
    const morph = this.morph;
    const t = (now - this.t0) / 1000;
    const R2 = R * R;
    const push = this.reduced ? 0 : this.active;
    const minX = this.cur.x - R;
    const maxX = this.cur.x + R;
    const minY = this.cur.y - R;
    const maxY = this.cur.y + R;
    const cell = this.cell;
    const dims = this.dims;
    const ease = 0.16;
    const dCount = SIZE_LV - 1;
    const dSpan = SIZE_MAX - SIZE_MIN;

    ctx.globalCompositeOperation = this.theme === "light" ? "source-over" : "lighter";
    ctx.globalAlpha = 0.25 + 0.75 * form;

    for (let i = 0; i < n; i++) {
      if (!this.live[i]) continue;

      let bx = cxP + ta[i * 3] * r.h;
      let by = cyP - ta[i * 3 + 1] * r.h;
      if (morph > 0.001) {
        bx += (cxP + al[i * 3] * r.h * 1.4 - bx) * morph;
        by += (cyP - al[i * 3 + 1] * r.h - by) * morph;
      }
      if (form < 1) {
        const sx = cxP + sc[i * 3] * r.h;
        const sy = cyP - sc[i * 3 + 1] * r.h;
        bx = sx + (bx - sx) * form;
        by = sy + (by - sy) * form;
      }

      let tx = 0;
      let ty = 0;
      if (push > 0.001 && bx > minX && bx < maxX && by > minY && by < maxY) {
        const dx = bx - this.cur.x;
        const dy = by - this.cur.y;
        const dd = dx * dx + dy * dy;
        if (dd < R2) {
          const dist = Math.sqrt(dd) || 0.001;
          const f = 1 - dist / R;
          const disp = R * f * f * push;
          tx = (dx / dist) * disp;
          ty = (dy / dist) * disp;
        }
      }

      let z = 0;
      let offX = 0;
      let offY = 0;
      if (!this.reduced) {
        offX = this.ox[i] + (tx - this.ox[i]) * ease;
        offY = this.oy[i] + (ty - this.oy[i]) * ease;
        this.ox[i] = offX;
        this.oy[i] = offY;
        bx += Math.sin(t * 0.55 + sd[i] * 6.28) * 1.4;
        by += Math.cos(t * 0.47 + sd[i] * 10.6) * 1.4;
        z = Math.sin(t * (0.6 + sd[i] * 1.6) + sd[i] * 6.28);
      }

      let d = this.baseD[i] * (1 + 0.12 * z);
      let si = Math.round(((d - SIZE_MIN) / dSpan) * dCount);
      si = si < 0 ? 0 : si > dCount ? dCount : si;
      const dim = dims[si];
      const half = dim >> 1;
      const px = ((bx + offX) * dpr - half) | 0;
      const py = ((by + offY) * dpr - half) | 0;
      const cw = canvas.width;
      const chh = canvas.height;
      if (px < -dim || py < -dim || px > cw || py > chh) continue;
      ctx.drawImage(atlas, (si * ALPHA_LV + this.ai[i]) * cell, this.ci[i] * cell, dim, dim, px, py, dim, dim);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  private drawSplat(now: number, form: number, revealOn: boolean) {
    const { fb, fb32, off, offCtx, ctx, canvas } = this;
    if (!fb || !fb32 || !off || !offCtx) return;
    const dpr = this.dpr;
    const fw = canvas.width;
    const fh = canvas.height;

    // Only the box the particles can occupy is filled, uploaded and composited.
    // While the cloud is still forming or morphing to ash it covers the stage,
    // so those frames fall back to the whole canvas.
    const spread = this.morph > 0.01 || form < 0.999;
    const pad = (this.pushRadius() + 18) * dpr;
    const bb = this.box; // particle bounds in CSS px, from the last layout
    const dx0 = spread ? 0 : Math.max(0, Math.floor(bb.x * dpr - pad));
    const dy0 = spread ? 0 : Math.max(0, Math.floor(bb.y * dpr - pad));
    const dx1 = spread ? fw : Math.min(fw, Math.ceil((bb.x + bb.w) * dpr + pad));
    const dy1 = spread ? fh : Math.min(fh, Math.ceil((bb.y + bb.h) * dpr + pad));
    this.dirty = { x: dx0, y: dy0, w: Math.max(1, dx1 - dx0), h: Math.max(1, dy1 - dy0) };

    for (let y = dy0; y < dy1; y++) fb32.fill(CLEAR32, y * fw + dx0, y * fw + dx1);
    const tp = this.debug ? performance.now() : 0;

    const cl = this.cloud!;
    const ta = cl.target;
    const al = cl.alt;
    const sc = cl.scatter;
    const sd = cl.seed;
    const n = cl.count;
    const r = this.rect;
    const cxP = r.x + r.w / 2;
    const cyP = r.y + r.h / 2;
    const R = this.pushRadius();
    const morph = this.morph;
    const t = (now - this.t0) / 1000;
    const R2 = R * R;
    const push = this.reduced ? 0 : this.active;
    const minX = this.cur.x - R;
    const maxX = this.cur.x + R;
    const minY = this.cur.y - R;
    const maxY = this.cur.y + R;
    const ease = 0.16;
    const dCount = SIZE_LV - 1;
    const dSpan = SIZE_MAX - SIZE_MIN;

    for (let i = 0; i < n; i++) {
      if (!this.live[i]) continue;

      let bx = cxP + ta[i * 3] * r.h;
      let by = cyP - ta[i * 3 + 1] * r.h;
      if (morph > 0.001) {
        bx += (cxP + al[i * 3] * r.h * 1.4 - bx) * morph;
        by += (cyP - al[i * 3 + 1] * r.h - by) * morph;
      }
      if (form < 1) {
        const sx = cxP + sc[i * 3] * r.h;
        const sy = cyP - sc[i * 3 + 1] * r.h;
        bx = sx + (bx - sx) * form;
        by = sy + (by - sy) * form;
      }

      let tx = 0;
      let ty = 0;
      if (push > 0.001 && bx > minX && bx < maxX && by > minY && by < maxY) {
        const dx = bx - this.cur.x;
        const dy = by - this.cur.y;
        const dd = dx * dx + dy * dy;
        if (dd < R2) {
          const dist = Math.sqrt(dd) || 0.001;
          const f = 1 - dist / R;
          const disp = R * f * f * push;
          tx = (dx / dist) * disp;
          ty = (dy / dist) * disp;
        }
      }

      let z = 0;
      let offX = 0;
      let offY = 0;
      if (!this.reduced) {
        offX = this.ox[i] + (tx - this.ox[i]) * ease;
        offY = this.oy[i] + (ty - this.oy[i]) * ease;
        this.ox[i] = offX;
        this.oy[i] = offY;
        bx += Math.sin(t * 0.55 + sd[i] * 6.28) * 1.4;
        by += Math.cos(t * 0.47 + sd[i] * 10.6) * 1.4;
        z = Math.sin(t * (0.6 + sd[i] * 1.6) + sd[i] * 6.28);
      }

      const d = this.baseD[i] * (1 + 0.12 * z);
      let si = Math.round(((d - SIZE_MIN) / dSpan) * dCount);
      si = si < 0 ? 0 : si > dCount ? dCount : si;
      const dim = this.dims[si];
      const half = dim >> 1;
      const px = ((bx + offX) * dpr - half) | 0;
      const py = ((by + offY) * dpr - half) | 0;
      if (px < 0 || py < 0 || px + dim > fw || py + dim > fh) continue;

      const st = this.stamps[si][this.ai[i]];
      const c = RGB[this.ci[i]];
      const cr = c[0];
      const cg = c[1];
      const cb = c[2];
      let s2 = 0;
      for (let y = 0; y < dim; y++) {
        let o = ((py + y) * fw + px) << 2;
        for (let x = 0; x < dim; x++, s2++, o += 4) {
          const w = st[s2];
          if (w === 0) continue;
          // add light, never replace: the alpha stays opaque only where a particle is
          fb[o] += (cr * w) >> 8;
          fb[o + 1] += (cg * w) >> 8;
          fb[o + 2] += (cb * w) >> 8;
          fb[o + 3] = 255;
        }
      }
    }

    const t1 = this.debug ? performance.now() : 0;
    if (this.debug) this.phase.stamp.push(t1 - tp);
    offCtx.putImageData(this.frameImg!, 0, 0, dx0, dy0, this.dirty.w, this.dirty.h);
    const t2 = this.debug ? performance.now() : 0;
    if (this.debug) this.phase.upload.push(t2 - t1);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    // clear this frame's box plus whatever the last frame painted
    const p = this.prevDirty;
    const cx0 = Math.min(dx0, p.w ? p.x : dx0);
    const cy0 = Math.min(dy0, p.h ? p.y : dy0);
    const cx1 = Math.max(dx1, p.w ? p.x + p.w : dx1);
    const cy1 = Math.max(dy1, p.h ? p.y + p.h : dy1);
    ctx.clearRect(cx0, cy0, cx1 - cx0, cy1 - cy0);
    this.prevDirty = { ...this.dirty };

    this.paintAura(ctx, form);
    // photo under the particles, exactly as in the blit path
    if (revealOn) this.paintReveal(ctx);
    // additive composite of just the painted box: the buffer's near-black base
    // adds ~nothing, so the page background and glow behind the stage stay visible
    ctx.globalCompositeOperation = this.theme === "light" ? "source-over" : "lighter";
    ctx.globalAlpha = 0.25 + 0.75 * form;
    ctx.drawImage(off, dx0, dy0, this.dirty.w, this.dirty.h, dx0, dy0, this.dirty.w, this.dirty.h);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (this.debug) {
      this.phase.comp.push(performance.now() - t2);
      for (const k of ["stamp", "upload", "comp"] as const) {
        if (this.phase[k].length > 240) this.phase[k].shift();
      }
    }
  }

  private paintAura(ctx: CanvasRenderingContext2D, form: number) {
    if (!this.aura) return;
    const dpr = this.dpr;
    ctx.globalAlpha = 0.62 * form;
    ctx.drawImage(
      this.aura,
      this.rect.x * dpr,
      this.rect.y * dpr,
      this.rect.w * dpr,
      this.rect.h * dpr
    );
    ctx.globalAlpha = 1;
  }

  /** Only the square the reveal circle touches is composited, through a pre-built mask. */
  private paintReveal(ctx: CanvasRenderingContext2D) {
    const layer = this.photoLayer;
    const mask = this.revealMask;
    const scratch = this.revealScratch;
    const sc = this.revealCtx;
    if (!layer || !mask || !scratch || !sc) return;
    const rev = this.active;
    if (rev <= 0.004) return;

    const dpr = this.dpr;
    const D = mask.width; // full diameter, device px
    const s = Math.max(2, Math.round(D * (0.6 + 0.4 * rev)));
    const sx = Math.round(this.cur.x * dpr - s / 2);
    const sy = Math.round(this.cur.y * dpr - s / 2);
    const ox = Math.round(this.rect.x * dpr);
    const oy = Math.round(this.rect.y * dpr);

    const x0 = Math.max(ox, sx);
    const y0 = Math.max(oy, sy);
    const x1 = Math.min(ox + layer.width, sx + s);
    const y1 = Math.min(oy + layer.height, sy + s);
    if (x1 <= x0 || y1 <= y0) return;

    sc.globalCompositeOperation = "source-over";
    sc.globalAlpha = 1;
    sc.clearRect(0, 0, D, D);
    sc.drawImage(layer, x0 - ox, y0 - oy, x1 - x0, y1 - y0, x0 - sx, y0 - sy, x1 - x0, y1 - y0);
    sc.globalCompositeOperation = "destination-in";
    sc.drawImage(mask, 0, 0, s, s);
    sc.globalCompositeOperation = "source-over";

    ctx.globalAlpha = Math.min(1, rev * 1.15);
    ctx.drawImage(scratch, 0, 0, s, s, sx, sy, s, s);
    ctx.globalAlpha = 1;
  }

  /* -------------------------- calibration -------------------------- */

  /** Time a few frames of each renderer once and keep the faster one. */
  private calibrate() {
    if (this.disposed || !this.cloud) return;
    const forced = (location.search.match(/[?&]portrait=(blit|splat)\b/) || [])[1] as Mode | undefined;
    if (forced) {
      this.mode = forced;
      return;
    }
    const saved = {
      cur: { ...this.cur },
      active: this.active,
      form: this.form,
      morph: this.morph,
    };
    this.cur.x = this.rect.x + this.rect.w / 2;
    this.cur.y = this.rect.y + this.rect.h * 0.42;
    this.active = 1;
    this.form = 1;
    this.morph = 0;

    const time = (m: Mode) => {
      this.mode = m;
      let best = Infinity;
      for (let k = 0; k < 6; k++) {
        const t0 = performance.now();
        this.draw(t0);
        // flush queued canvas work into the measurement
        this.ctx.getImageData(0, 0, 1, 1);
        if (k > 0) best = Math.min(best, performance.now() - t0);
      }
      return best;
    };
    const tb = time("blit");
    const ts = time("splat");
    this.mode = ts < tb * 0.85 ? "splat" : "blit";
    this.perf = { blit: +tb.toFixed(2), splat: +ts.toFixed(2) };

    this.cur = saved.cur;
    this.active = saved.active;
    this.form = saved.form;
    this.morph = saved.morph;
    if (this.ox) this.ox.fill(0);
    if (this.oy) this.oy.fill(0);
    this.draw();
  }

  /** `?portrait=debug` in the URL prints renderer + frame cost to the console and exposes a handle. */
  private exposeDebug() {
    if (!/[?&]portrait=debug\b/.test(location.search)) return;
    this.debug = true;
    (window as unknown as Record<string, unknown>).__portrait2d = {
      mode: () => this.mode,
      state: () => ({
        mode: this.mode,
        active: +this.active.toFixed(3),
        form: +this.form.toFixed(3),
        morph: +this.morph.toFixed(3),
        cur: { x: Math.round(this.cur.x), y: Math.round(this.cur.y) },
        rect: { x: Math.round(this.rect.x), y: Math.round(this.rect.y), w: Math.round(this.rect.w), h: Math.round(this.rect.h) },
        box: { x: Math.round(this.box.x), y: Math.round(this.box.y), w: Math.round(this.box.w), h: Math.round(this.box.h) },
        dirty: { ...this.dirty },
        reduced: this.reduced,
        layer: this.photoLayer ? this.photoLayer.width + "x" + this.photoLayer.height : null,
        maskW: this.revealMask ? this.revealMask.width : null,
      }),
      perf: () => this.perf,
      stats: () => {
        const a = this.work.slice().sort((x, y) => x - y);
        if (!a.length) return null;
        const avg = (arr: number[]) =>
          arr.length ? +(arr.reduce((x, y) => x + y, 0) / arr.length).toFixed(2) : 0;
        return {
          mode: this.mode,
          particles: this.cloud?.count ?? 0,
          frames: a.length,
          avg: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2),
          p95: +a[Math.floor(a.length * 0.95)].toFixed(2),
          stamp: avg(this.phase.stamp),
          upload: avg(this.phase.upload),
          comp: avg(this.phase.comp),
          dirty: { ...this.dirty },
        };
      },
    };
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.ro?.disconnect();
    this.io?.disconnect();
    this.detach?.();
    this.canvas.remove();
  }
}
