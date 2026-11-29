import React from "react";
import { useI18n } from "../i18n";
import { SectionHead } from "./Bits";
import Button, { ArrowIcon } from "./Button";
import imgAgri from "../assets/project-agrishift.jpg";
import imgApon from "../assets/project-aponbond.jpg";
import shopLogo from "../assets/shopvista-logo.png";

const IMAGES: Record<string, string | undefined> = {
  agrishift: imgAgri,
  aponbond: imgApon,
  hackathon: undefined,
};

/**
 * ShopVista's public deployment renders no products (its API lives on
 * localhost), so there is no honest screenshot to show. A brand panel with
 * the project's own logo stands in — clearly not a picture of the app.
 */
function BrandPanel() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-5 overflow-hidden bg-ink2">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 42%, rgb(var(--accent-rgb) / 0.16), transparent 70%)",
        }}
      />
      <img
        src={shopLogo}
        alt="ShopVista logo"
        className="relative h-[104px] w-[104px] object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.5)]"
      />
      <span className="relative font-display text-[1.05rem] font-extrabold tracking-[-0.02em] text-bone/90">
        ShopVista
      </span>
    </div>
  );
}

function SignalPanel({ n }: { n: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink2">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(58% 58% at 50% 55%, rgb(var(--accent-rgb) / 0.2), transparent 70%)",
        }}
      />
      <svg className="absolute inset-0 h-full w-full opacity-35" viewBox="0 0 400 250" fill="none" aria-hidden="true">
        {[46, 78, 110, 142].map((r, i) => (
          <circle
            key={r}
            cx="200"
            cy="132"
            r={r}
            stroke="rgb(var(--line-rgb) / 0.18)"
            strokeWidth="0.6"
            strokeDasharray={i % 2 ? "2 6" : undefined}
          />
        ))}
        {[0, 45, 90, 135].map((a) => (
          <line
            key={a}
            x1={200 + Math.cos((a * Math.PI) / 180) * 46}
            y1={132 + Math.sin((a * Math.PI) / 180) * 46}
            x2={200 + Math.cos((a * Math.PI) / 180) * 142}
            y2={132 + Math.sin((a * Math.PI) / 180) * 142}
            stroke="rgb(var(--line-rgb) / 0.12)"
            strokeWidth="0.6"
          />
        ))}
        <circle cx="200" cy="132" r="3.5" fill="rgb(var(--accent-rgb))" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="chrome-glow font-display text-[clamp(3.6rem,8vw,6rem)] font-extrabold leading-none">
          <span className="chrome-plate inline-block" data-text={n}>
            <span className="chrome">{n}</span>
          </span>
        </span>
      </div>
    </div>
  );
}

export default function Projects() {
  const { t } = useI18n();

  return (
    <section id="projects" className="relative py-20 md:py-28">
      <div className="shell">
        <SectionHead
          n={t.nav[3].n}
          label={t.projects.index}
          title={
            <>
              {t.projects.titleA} <span className="text-crimson">{t.projects.titleB}</span>
              {t.projects.titleC}
            </>
          }
          note={undefined}
        />

        <div className="mt-12 flex flex-col gap-5">
          {t.projects.items.map((p, i) => {
            const img = IMAGES[p.image];
            const flip = i % 2 === 1;
            const links = (p as any).links as { label: string; url: string }[] | undefined;
            const linksLabel = (p as any).linksLabel as string | undefined;

            return (
              <article
                key={p.n}
                data-reveal
                data-project
                className="glass group relative overflow-hidden rounded-[24px]"
              >
                <div className={`grid lg:grid-cols-[1.05fr_1fr] ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
                  {/* preview */}
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-bone/10 bg-ink2 lg:aspect-auto lg:min-h-[360px] lg:border-b-0 lg:border-r">
                    {p.image === "shopvista" ? (
                      <BrandPanel />
                    ) : img ? (
                      <>
                        <img
                          src={img}
                          alt={`${p.title} — ${p.subtitle}`}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-contain transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                        />
                      </>
                    ) : (
                      <SignalPanel n={p.n} />
                    )}

                    <span className="absolute left-4 top-4 rounded-full border border-bone/15 bg-ink/55 px-3 py-1 text-[0.82rem] text-bone/85 backdrop-blur-md">
                      {p.kind}
                    </span>
                    {p.year && (
                      <span className="absolute bottom-3 right-4 text-[0.82rem] text-bone/70">
                        {p.year}
                      </span>
                    )}
                  </div>

                  {/* body */}
                  <div className="flex flex-col justify-between gap-6 p-7 md:p-8">
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-mono text-[0.58rem] tracking-[0.2em] text-crimson">{p.n}</span>
                        <span className="text-right text-[0.82rem] text-silver/55">
                          {p.context}
                        </span>
                      </div>

                      <h3 className="mt-3.5 font-display text-[clamp(1.4rem,2.4vw,1.95rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-bone">
                        {p.title}
                      </h3>
                      <p className="mt-1 text-[0.82rem] text-crimson">
                        {p.subtitle}
                      </p>

                      <p className="mt-4 max-w-[52ch] text-[0.87rem] leading-[1.8] text-silver/80">{p.description}</p>
                    </div>

                    <div>
                      <div className="mb-3.5 flex flex-wrap items-baseline gap-2 border-t border-bone/10 pt-4">
                        <span className="mono-label">{t.ui.contribution}</span>
                        <span className="text-[0.76rem] text-bone/90">{p.contribution}</span>
                      </div>

                      <ul className="flex flex-wrap gap-1.5">
                        {p.tech.map((tech) => (
                          <li key={tech} className="chip !text-[0.56rem]">
                            {tech}
                          </li>
                        ))}
                      </ul>

                      {links && links.length > 0 && (
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-bone/10 pt-4">
                          <span className="mono-label mr-1">{linksLabel ?? t.ui.links}</span>
                          {links.map((l) => (
                            <a
                              key={l.url}
                              href={l.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="group/link inline-flex items-center gap-1.5 rounded-full border border-bone/14 px-3 py-1.5 font-mono text-[0.56rem] tracking-[0.04em] text-bone/85 transition-colors duration-300 hover:border-crimson/50 hover:text-white"
                            >
                              {l.label}
                              <svg width="8" height="8" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                                <path d="M1 13L13 1M13 1H4.5M13 1V9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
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

        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p data-reveal className="max-w-[58ch] text-[0.74rem] leading-relaxed text-silver/55">
            {t.ui.projectsNote}
          </p>
          <div data-reveal>
            <Button href={t.person.github} newTab variant="ghost" icon={<ArrowIcon />}>
              GitHub
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
