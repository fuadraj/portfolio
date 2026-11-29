import React, { useRef } from "react";
import { projects, person } from "../data/content";
import { Index } from "./Bits";
import Button, { ArrowIcon } from "./Button";
import imgAgri from "../assets/project-agrishift.jpg";
import imgApon from "../assets/project-aponbond.jpg";
import imgCommerce from "../assets/project-commerce.jpg";

const IMAGES: Record<string, string | undefined> = {
  agrishift: imgAgri,
  aponbond: imgApon,
  commerce: imgCommerce,
  hackathon: undefined,
};

function SignalPanel({ n }: { n: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink2">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 55%, rgba(139,0,21,0.42), transparent 68%), radial-gradient(90% 80% at 20% 10%, rgba(87,0,13,0.5), transparent 70%)",
        }}
      />
      <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 400 250" fill="none" aria-hidden="true">
        {[46, 78, 110, 142].map((r, i) => (
          <circle key={r} cx="200" cy="132" r={r} stroke="rgba(255,255,255,0.16)" strokeWidth="0.6" strokeDasharray={i % 2 ? "2 6" : undefined} />
        ))}
        {[0, 45, 90, 135].map((a) => (
          <line
            key={a}
            x1={200 + Math.cos((a * Math.PI) / 180) * 46}
            y1={132 + Math.sin((a * Math.PI) / 180) * 46}
            x2={200 + Math.cos((a * Math.PI) / 180) * 142}
            y2={132 + Math.sin((a * Math.PI) / 180) * 142}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="0.6"
          />
        ))}
        <circle cx="200" cy="132" r="4" fill="#8B0015" />
        <circle cx="200" cy="132" r="12" stroke="#8B0015" strokeOpacity="0.5" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="chrome-glow font-display text-[clamp(4rem,9vw,7rem)] leading-none">
          <span className="chrome-plate inline-block" data-text={n}>
            <span className="chrome">{n}</span>
          </span>
        </span>
      </div>
      <div className="absolute bottom-4 left-5 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-silver/45">
        Collaborative builds
      </div>
    </div>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="relative py-24 md:py-36">
      <div className="shell">
        <div data-reveal>
          <Index n="04" label="Projects" />
        </div>

        <div className="mt-9 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2
            data-reveal
            className="max-w-[18ch] font-display text-[clamp(1.9rem,4.6vw,3.6rem)] leading-[1.02] tracking-[-0.02em] text-bone"
          >
            Selected <span className="text-crimson">work</span>, built under real constraints.
          </h2>
          <div data-reveal>
            <Button href={person.github} newTab variant="ghost" icon={<ArrowIcon />}>
              GitHub
            </Button>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-6">
          {projects.map((p, i) => {
            const img = IMAGES[p.image];
            const flip = i % 2 === 1;
            return (
              <article
                key={p.n}
                data-reveal
                data-project
                className="group card-light glass relative overflow-hidden rounded-[28px] transition-all duration-[700ms] hover:border-white/20"
              >
                <div
                  className={`grid lg:grid-cols-[1.08fr_1fr] ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}
                >
                  {/* preview */}
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-white/8 lg:aspect-auto lg:min-h-[380px] lg:border-b-0 lg:border-r">
                    {img ? (
                      <>
                        <img
                          src={img}
                          alt={`${p.title} — visual preview`}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full scale-[1.02] object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.09]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-ink/80 via-ink/10 to-transparent" />
                        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                             style={{ background: "radial-gradient(70% 70% at 50% 100%, rgba(139,0,21,0.35), transparent 70%)" }} />
                      </>
                    ) : (
                      <SignalPanel n={p.n} />
                    )}

                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-bone/75 backdrop-blur-md">
                        {p.kind}
                      </span>
                    </div>
                    {p.year && (
                      <span className="absolute bottom-4 right-5 font-mono text-[0.55rem] uppercase tracking-[0.24em] text-bone/45">
                        {p.year}
                      </span>
                    )}
                  </div>

                  {/* body */}
                  <div className="flex flex-col justify-between gap-6 p-7 md:p-9">
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-mono text-[0.6rem] tracking-[0.24em] text-crimson">{p.n}</span>
                        <span className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-silver/30">
                          {p.context}
                        </span>
                      </div>

                      <h3 className="mt-4 font-display text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.05] tracking-[-0.02em] text-bone">
                        {p.title}
                      </h3>
                      <p className="mt-1.5 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-crimson/90">
                        {p.subtitle}
                      </p>

                      <p className="mt-5 max-w-[46ch] text-[0.88rem] leading-[1.78] text-silver/62">
                        {p.description}
                      </p>
                    </div>

                    <div>
                      <div className="mb-4 flex flex-wrap items-center gap-2 border-t border-white/8 pt-5">
                        <span className="mono-label mr-1">Contribution</span>
                        <span className="text-[0.76rem] text-bone/80">{p.contribution}</span>
                      </div>
                      <ul className="flex flex-wrap gap-1.5">
                        {p.tech.map((t) => (
                          <li key={t} className="chip !text-[0.57rem]">
                            {t}
                          </li>
                        ))}
                      </ul>

                      {"links" in p && (p as any).links && (
                        <div className="mt-5 flex flex-wrap gap-2 border-t border-white/8 pt-4">
                          <span className="mono-label mr-1 self-center">
                            {(p as any).linksLabel ?? "On GitHub"}
                          </span>
                          {((p as any).links as { label: string; url: string }[]).map((l) => (
                            <a
                              key={l.url}
                              href={l.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="group/link inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-[0.57rem] tracking-[0.08em] text-bone/70 transition-all duration-300 hover:border-crimson/50 hover:bg-crimson/10 hover:text-white"
                            >
                              {l.label}
                              <svg width="9" height="9" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="transition-transform duration-300 group-hover/link:-translate-y-px group-hover/link:translate-x-px">
                                <path d="M1 13L13 1M13 1H4.5M13 1V9.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                              </svg>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p data-reveal className="mt-8 max-w-[62ch] text-[0.76rem] leading-relaxed text-silver/35">
          Project links are shared on request — some of these builds live behind university and
          hackathon submission systems.
        </p>
      </div>
    </section>
  );
}
