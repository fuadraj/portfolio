import React from "react";
import { skillGroups } from "../data/content";
import { Index } from "./Bits";

type Kind = "layers" | "nodes" | "wire" | "shape" | "timeline" | "branch";

const ACCENT = "#8B0015";

function Layers() {
  return (
    <svg viewBox="0 0 168 56" className="h-14 w-full" fill="none" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <g key={i} className="skill-el" style={{ transitionDelay: `${i * 70}ms` }}>
          <rect
            x={18 + i * 16}
            y={10 + i * 11}
            width={104}
            height={26}
            rx={6}
            stroke={i === 2 ? ACCENT : "rgba(255,255,255,0.28)"}
            strokeWidth={i === 2 ? 1.2 : 1}
            fill={i === 2 ? "rgba(139,0,21,0.14)" : "rgba(255,255,255,0.03)"}
            className="origin-center transition-all duration-700"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        </g>
      ))}
      <circle cx={146} cy={44} r={2} fill={ACCENT} />
    </svg>
  );
}

function Nodes() {
  return (
    <svg viewBox="0 0 168 56" className="h-14 w-full" fill="none" aria-hidden="true">
      <path d="M14 38 L46 18 L84 34 L120 14 L154 36" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
      <path
        d="M14 38 L46 18 L84 34 L120 14 L154 36"
        stroke={ACCENT}
        strokeWidth="1.2"
        strokeDasharray="3 5"
        className="skill-dash"
      />
      {[
        [14, 38],
        [46, 18],
        [84, 34],
        [120, 14],
        [154, 36],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === 3 ? 3.2 : 2.2}
          fill={i === 3 ? ACCENT : "rgba(245,245,245,0.7)"}
          className="skill-node"
          style={{ animationDelay: `${i * 0.3}s` }}
        />
      ))}
    </svg>
  );
}

function Wire() {
  return (
    <svg viewBox="0 0 168 56" className="h-14 w-full" fill="none" aria-hidden="true">
      <rect x="16" y="8" width={136} height={40} rx={4} stroke="rgba(255,255,255,0.18)" />
      <line x1="16" y1="18" x2="152" y2="18" stroke="rgba(255,255,255,0.12)" />
      <rect x="22" y="24" width={34} height={18} rx={2} stroke={ACCENT} className="skill-el" />
      <rect x="62" y="24" width={40} height={7} rx={2} stroke="rgba(255,255,255,0.28)" className="skill-el" style={{ transitionDelay: "60ms" }} />
      <rect x="62" y="35" width={28} height={7} rx={2} stroke="rgba(255,255,255,0.28)" className="skill-el" style={{ transitionDelay: "110ms" }} />
      <rect x="110" y="24" width={36} height={18} rx={2} stroke="rgba(255,255,255,0.22)" className="skill-el" style={{ transitionDelay: "160ms" }} />
      <circle cx="22" cy="13" r="1.4" fill={ACCENT} />
      <circle cx="28" cy="13" r="1.4" fill="rgba(255,255,255,0.25)" />
    </svg>
  );
}

function Shape() {
  return (
    <svg viewBox="0 0 168 56" className="h-14 w-full" fill="none" aria-hidden="true">
      <path
        d="M12 42 C 44 6, 86 55, 158 16"
        stroke="rgba(255,255,255,0.6)"
        strokeWidth="1.2"
        className="skill-draw"
      />
      <path d="M12 42 C 44 6, 86 55, 158 16 L158 46 L12 46 Z" fill="url(#g1)" opacity="0.7" />
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.45" />
          <stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1="12" y1="42" x2="52" y2="28" stroke={ACCENT} strokeWidth="0.8" strokeDasharray="2 3" />
      <line x1="86" y1="34" x2="104" y2="14" stroke={ACCENT} strokeWidth="0.8" strokeDasharray="2 3" />
      <circle cx="12" cy="42" r="2.4" fill={ACCENT} />
      <circle cx="86" cy="34" r="2.4" fill="rgba(245,245,245,0.85)" />
      <circle cx="158" cy="16" r="2.4" fill={ACCENT} />
    </svg>
  );
}

function Timeline() {
  const bars = [10, 22, 14, 30, 18, 36, 12, 26, 40, 16, 28, 20, 34, 12, 24, 30, 14, 22, 36, 18];
  return (
    <svg viewBox="0 0 168 56" className="h-14 w-full" fill="none" aria-hidden="true">
      <line x1="10" y1="8" x2="10" y2="48" stroke={ACCENT} strokeWidth="1.4" />
      <line x1="16" y1="8" x2="158" y2="8" stroke="rgba(255,255,255,0.1)" />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={18 + i * 7}
          y={34 - h / 2}
          width="2.2"
          height={h}
          rx="1"
          fill={i % 7 === 0 ? ACCENT : "rgba(245,245,245,0.42)"}
          className="skill-bar"
          style={{ animationDelay: `${i * 0.05}s` }}
        />
      ))}
      <line x1="16" y1="48" x2="158" y2="48" stroke="rgba(255,255,255,0.08)" />
    </svg>
  );
}

function Branch() {
  return (
    <svg viewBox="0 0 168 56" className="h-14 w-full" fill="none" aria-hidden="true">
      <path d="M24 48 V12" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" />
      <path d="M24 34 C 48 34, 52 22, 78 22 H 140" stroke={ACCENT} strokeWidth="1.2" className="skill-dash" />
      <path d="M78 22 V 10" stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeDasharray="2 4" />
      {[48, 34, 22, 12].map((y, i) => (
        <circle key={i} cx={24} cy={y} r={3} fill={y === 34 ? ACCENT : "rgba(22,22,24,1)"} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
      ))}
      <circle cx={78} cy={22} r={3} fill="rgba(245,245,245,0.85)" />
      <circle cx={140} cy={22} r={3} fill="rgba(22,22,24,1)" stroke={ACCENT} strokeWidth="1.2" />
    </svg>
  );
}

const VISUALS: Record<Kind, () => JSX.Element> = {
  layers: Layers,
  nodes: Nodes,
  wire: Wire,
  shape: Shape,
  timeline: Timeline,
  branch: Branch,
};

export default function Skills() {
  return (
    <section id="skills" className="relative py-24 md:py-36">
      <div className="shell">
        <div data-reveal>
          <Index n="03" label="Skills" />
        </div>

        <div className="mt-9 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2
            data-reveal
            className="max-w-[16ch] font-display text-[clamp(1.9rem,4.6vw,3.6rem)] leading-[1.02] tracking-[-0.02em] text-bone"
          >
            The kit, in <span className="text-crimson">six</span> layers.
          </h2>
          <p data-reveal className="max-w-[38ch] text-[0.88rem] leading-[1.75] text-silver/55">
            No percentage bars, no invented proficiency scores — these are the tools I actually
            open, grouped by the kind of problem they solve.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((g, i) => {
            const V = VISUALS[g.visual];
            return (
              <article
                key={g.id}
                data-reveal
                className="group glass relative flex flex-col overflow-hidden rounded-[24px] p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20 hover:shadow-[0_40px_90px_-40px_rgba(139,0,21,0.75)]"
                style={{ transitionDelay: `${i * 30}ms` }}
              >
                <div
                  className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
                  style={{ background: "radial-gradient(circle, rgba(139,0,21,0.55), transparent 70%)" }}
                />
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-[1.02rem] leading-tight text-bone/95">{g.title}</h3>
                    <span className="mt-1 font-mono text-[0.55rem] tracking-[0.2em] text-silver/25">
                      0{i + 1}
                    </span>
                  </div>
                  <p className="mt-2 max-w-[30ch] text-[0.78rem] leading-relaxed text-silver/45">
                    {g.blurb}
                  </p>
                </div>

                <div className="my-6 opacity-80 transition-opacity duration-500 group-hover:opacity-100 [&>svg]:h-[62px]">
                  <V />
                </div>

                <ul className="mt-auto flex flex-wrap gap-1.5">
                  {g.items.map((it) => (
                    <li key={it} className="chip !text-[0.58rem]">
                      {it}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
