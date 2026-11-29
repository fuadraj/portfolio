import React from "react";
import { experience } from "../data/content";
import { Index } from "./Bits";

export default function Experience() {
  return (
    <section id="experience" className="relative py-24 md:py-36">
      <div className="shell">
        <div data-reveal>
          <Index n="05" label="Experience" />
        </div>

        <div className="mt-9 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2
            data-reveal
            className="max-w-[20ch] font-display text-[clamp(1.9rem,4.6vw,3.6rem)] leading-[1.02] tracking-[-0.02em] text-bone"
          >
            A timeline of <span className="text-crimson">doing</span>.
          </h2>
          <p data-reveal className="max-w-[36ch] text-[0.88rem] leading-[1.75] text-silver/55">
            Four years of professional editing running alongside study, leadership and the shift
            into building interfaces.
          </p>
        </div>

        <ol className="relative mt-16">
          {/* rail */}
          <div className="absolute bottom-2 left-[5px] top-2 w-px bg-white/8 md:left-[7px]" aria-hidden="true">
            <div
              data-timeline-fill
              className="h-full w-full origin-top bg-gradient-to-b from-crimson via-crimson/60 to-transparent"
              style={{ transform: "scaleY(0)" }}
            />
          </div>

          {experience.map((e, i) => (
            <li key={e.org} className="relative pb-10 pl-8 last:pb-0 md:pl-14" data-reveal>
              <span
                className="absolute left-0 top-2 flex h-[11px] w-[11px] items-center justify-center md:left-[2px]"
                aria-hidden="true"
              >
                <span className={`h-[11px] w-[11px] rounded-full border ${i === 0 ? "border-crimson bg-crimson shadow-[0_0_16px_2px_rgba(139,0,21,0.8)]" : "border-white/25 bg-ink"}`} />
              </span>

              <div className="flex flex-col gap-3 md:flex-row md:gap-8">
                <div className="shrink-0 md:w-[168px] md:pt-1">
                  <span className="font-mono text-[0.62rem] tracking-[0.18em] text-silver/45">{e.period}</span>
                  <p className="mt-1 hidden font-mono text-[0.55rem] uppercase tracking-[0.2em] text-crimson/80 md:block">
                    {e.type}
                  </p>
                </div>

                <div className="glass group relative flex-1 overflow-hidden rounded-[22px] p-6 transition-all duration-500 hover:-translate-y-1 hover:border-white/18 md:p-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="font-display text-[1.15rem] leading-tight text-bone">{e.role}</h3>
                    <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-silver/40">
                      {e.type}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[0.64rem] uppercase tracking-[0.16em] text-crimson/90">
                    {e.org}
                  </p>
                  <p className="mt-4 max-w-[58ch] text-[0.86rem] leading-[1.75] text-silver/60">{e.body}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {e.tags.map((t) => (
                      <span key={t} className="chip !text-[0.56rem]">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="pointer-events-none absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-crimson/0 blur-2xl transition-all duration-700 group-hover:bg-crimson/35" />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
