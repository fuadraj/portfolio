# Fuad Raj — Portfolio

An immersive, cinematic personal portfolio: a WebGL particle portrait that reveals the
photograph under the cursor, chrome typography, liquid-glass interface, and a scroll-driven
animation timeline.

**Live build:** `npm run build` → `dist/`

---

## Stack

| Layer | Choice |
| --- | --- |
| Framework | React 18 + TypeScript |
| Build | Vite 5 |
| Styling | Tailwind CSS 3 + a hand-written design-token layer |
| Animation | GSAP + ScrollTrigger |
| 3D / particles | Three.js (custom `ShaderMaterial` point cloud) |
| Fallback | Canvas 2D particle engine when WebGL is unavailable |
| Type | Self-hosted Archivo Black, Inter, JetBrains Mono (via Fontsource) |

No runtime CDN dependencies — fonts and images are bundled.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production bundle in dist/
npm run preview   # serve the production bundle
```

Node 18+ recommended.

## Structure

```
src/
  engine/
    ParticlePortrait.ts     WebGL point-cloud engine (sampling, cursor displacement, reveal, morph)
    ParticlePortrait2D.ts   Canvas-2D fallback with the same behaviour
    createPortrait.ts       picks WebGL or 2D at runtime
  components/               Intro, Nav, Hero, About, Skills, Projects, Experience,
                            Achievements, Contact, plus the chrome/glass/button primitives
  data/content.ts           All copy and CV-derived content in one place
  lib/                      device tiering, reduced-motion, GSAP registration
  assets/                   Portrait photo, silhouette matte, project artwork
public/
  Fuad-Raj-CV.pdf
```

## How the particle portrait works

1. The photograph is sampled once into a point cloud (~20k–92k points by device tier).
   Density is weighted by an alpha matte (so the silhouette survives even where the
   clothing is black) and by luminance (so highlights are dense).
2. Every point carries its own colour (silver / white / deep red), size, depth and an
   edge flag that drives a red rim light around the silhouette.
3. The vertex shader displaces points radially away from the cursor with eased falloff;
   a fragment-shader mask on a plane behind them reveals the original photograph in the
   gap that opens up. Moving away eases everything back into dust.
4. Scroll progress drives `setMorph()`, which loosens the figure into drifting ash.

## Accessibility & performance

- `prefers-reduced-motion` is honoured throughout — no intro animation, no parallax,
  static particles, and the reveal still works.
- Particle budget and pixel ratio scale with device class; rendering pauses when the
  canvas leaves the viewport or the tab is hidden.
- Every interactive control is a real link or button with a visible focus ring.

## Palette

| Token | Value |
| --- | --- |
| Background | `#050505` / `#0A0A0A` |
| Dark burgundy | `#160509` |
| Deep red | `#57000D` |
| Crimson | `#8B0015` |
| Metallic silver | `#C0C0C0` |
| White | `#F5F5F5` |
