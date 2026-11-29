import React, { useState } from "react";
import { person } from "../data/content";
import { Index } from "./Bits";
import Button, { ArrowIcon, DownArrow } from "./Button";

function CopyField({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = href;
    }
  };

  return (
    <div className="glass group relative flex items-center justify-between gap-4 overflow-hidden rounded-[18px] px-5 py-4">
      <div className="min-w-0">
        <p className="mono-label">{label}</p>
        <a
          href={href}
          className="mt-1 block truncate text-[0.86rem] text-bone/90 transition-colors hover:text-white"
        >
          {value}
        </a>
      </div>
      <button
        onClick={copy}
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/5 text-silver/70 transition-all duration-300 hover:border-crimson/50 hover:text-white active:scale-90"
        aria-label={`Copy ${label}`}
      >
        {copied ? (
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M2 7.5L5.2 10.7L12 3.5" stroke="#8B0015" strokeWidth="1.8" strokeLinecap="square" />
          </svg>
        ) : (
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <rect x="4.5" y="4.5" width="8" height="8" rx="1.4" stroke="currentColor" strokeWidth="1.2" />
            <path d="M9.5 4.5V2.9A1.4 1.4 0 0 0 8.1 1.5H2.9A1.4 1.4 0 0 0 1.5 2.9v5.2a1.4 1.4 0 0 0 1.4 1.4h1.6" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden pb-14 pt-24 md:pt-36">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70vh]"
        style={{
          background:
            "radial-gradient(60% 60% at 40% 100%, rgba(139,0,21,0.30), transparent 70%), radial-gradient(44% 44% at 82% 88%, rgba(87,0,13,0.34), transparent 72%)",
        }}
      />

      <div className="shell relative">
        <div data-reveal>
          <Index n="07" label="Contact" />
        </div>

        <div className="mt-10 grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div>
            <h2
              data-reveal
              className="font-display text-[clamp(2rem,5.4vw,4.2rem)] leading-[1.0] tracking-[-0.03em] text-bone"
            >
              Let's create
              <br />
              something{" "}
              <span className="chrome-glow inline-block">
                <span className="chrome-plate inline-block" data-text="extraordinary">
                  <span className="chrome">extraordinary</span>
                </span>
              </span>
              <span className="text-crimson">.</span>
            </h2>

            <p data-reveal className="mt-7 max-w-[46ch] text-[0.95rem] leading-[1.8] text-silver/60">
              Open to internships, freelance builds and collaborations in full-stack development,
              interface design or anything that needs a cinematic finish. The fastest way in is
              email — I read everything.
            </p>

            <div data-reveal className="mt-9 flex flex-wrap gap-3">
              <Button href={`mailto:${person.email}`} variant="primary" icon={<ArrowIcon />}>
                Email me
              </Button>
              <Button href={person.github} newTab icon={<ArrowIcon />}>
                GitHub
              </Button>
              <Button href={person.linkedin} newTab icon={<ArrowIcon />}>
                LinkedIn
              </Button>
              <Button href="./Fuad-Raj-CV.pdf" newTab variant="ghost" icon={<DownArrow />}>
                Download CV
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div data-reveal>
              <CopyField label="Email" value={person.email} href={`mailto:${person.email}`} />
            </div>
            <div data-reveal style={{ transitionDelay: "40ms" }}>
              <CopyField label="Phone" value={person.phone} href={`tel:${person.phoneHref}`} />
            </div>
            <div data-reveal style={{ transitionDelay: "80ms" }}>
              <CopyField label="LinkedIn" value="in/fuad-raj-a3b7aa407" href={person.linkedin} />
            </div>
            <div data-reveal style={{ transitionDelay: "120ms" }}>
              <CopyField label="GitHub" value="github.com/fuadraj" href={person.github} />
            </div>
            <div data-reveal className="glass glass-panel rounded-[18px] px-5 py-4" style={{ transitionDelay: "160ms" }}>
              <p className="mono-label">Location</p>
              <p className="mt-1 text-[0.86rem] text-bone/90">{person.location}</p>
              <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-silver/35">
                UTC+06 · available worldwide
              </p>
            </div>
          </div>
        </div>

        {/* footer */}
        <footer className="mt-24 border-t border-white/8 pt-8 md:mt-32">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <span className="font-display text-[0.95rem] tracking-tight text-bone/85">
                {person.name}
              </span>
              <span className="h-3 w-px bg-white/15" />
              <span className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-silver/40">
                {person.identity}
              </span>
            </div>

            <div className="flex items-center gap-6">
              <span className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-silver/30">
                © 2026 — All rights reserved
              </span>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="group flex items-center gap-2 font-mono text-[0.56rem] uppercase tracking-[0.2em] text-silver/50 transition-colors hover:text-bone"
              >
                Back to top
                <span className="transition-transform duration-500 group-hover:-translate-y-1">↑</span>
              </button>
            </div>
          </div>

          <p className="mt-6 max-w-[70ch] font-mono text-[0.55rem] leading-relaxed tracking-[0.08em] text-silver/20">
            Built from scratch — React, TypeScript, GSAP ScrollTrigger and a custom WebGL particle
            engine. The portrait is a point-cloud reconstruction of a real photograph.
          </p>
        </footer>
      </div>
    </section>
  );
}
