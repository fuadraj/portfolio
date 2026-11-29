import React from "react";
import { achievements } from "../data/content";
import { Index } from "./Bits";

export default function Achievements() {
  return (
    <section id="achievements" className="relative py-24 md:py-36">
      <div className="shell">
        <div data-reveal>
          <Index n="06" label="Achievements" />
        </div>

        <div className="mt-9 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2 className="max-w-[18ch] font-display text-[clamp(1.9rem,4.6vw,3.6rem)] leading-[1.02] tracking-[-0.02em] text-bone" data-reveal>
            Moments that <span className="text-crimson">moved</span> the work forward.
          </h2>
          <p data-reveal className="max-w-[36ch] text-[0.88rem] leading-[1.75] text-silver/55">
            A finalist run with a team, and a batch topped on the design floor — the two markers
            that mattered most.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          {achievements.map((a, i) => (
            <article
              key={a.title}
              data-reveal
              className={`group glass relative overflow-hidden ${
                i === 0 ? "rounded-[30px] p-8 md:p-11" : "rounded-[26px] p-7 md:p-9"
              } transition-all duration-500 hover:border-white/20`}
            >
              {i === 0 && (
                <>
                  <div
                    className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-70 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
                    style={{ background: "radial-gradient(circle, rgba(139,0,21,0.6), transparent 68%)" }}
                  />
                  <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                </>
              )}

              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="font-mono text-[0.58rem] uppercase tracking-[0.24em] text-crimson">
                    {a.meta}
                  </p>
                  <h3
                    className={`mt-3 font-display leading-[1.06] tracking-[-0.02em] text-bone ${
                      i === 0 ? "text-[clamp(1.5rem,3.2vw,2.5rem)]" : "text-[1.25rem]"
                    }`}
                  >
                    {a.title}
                  </h3>
                  <p className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-silver/45">
                    {a.detail}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[0.62rem] tracking-[0.18em] text-silver/35">
                  {a.year}
                </span>
              </div>

              <p
                className={`mt-6 max-w-[52ch] leading-[1.8] text-silver/65 ${
                  i === 0 ? "text-[0.94rem]" : "text-[0.86rem]"
                }`}
              >
                {a.body}
              </p>

              {i === 0 && (
                <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/8 pt-6">
                  <span className="chip !border-crimson/40 !bg-crimson/15 !text-bone">NASA Space Apps</span>
                  <span className="chip">Team Daydreammer</span>
                  <span className="chip">Finalist · 2026</span>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
