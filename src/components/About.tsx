import React from "react";
import { useI18n } from "../i18n";
import { Index } from "./Bits";

export default function About() {
  const { t } = useI18n();

  return (
    <section id="about" className="relative py-20 md:py-28">
      <div className="shell">
        <div data-reveal>
          <Index n={t.nav[1].n} label={t.about.index} />
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:h-fit">
            <h2
              data-reveal
              className="font-display text-[clamp(1.75rem,3.9vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.035em] text-bone"
            >
              {t.about.titleA}
              <br />
              {t.about.titleB}{" "}
              <span className="chrome-plate inline-block" data-text={t.about.titleChrome}>
                <span className="chrome chrome-soft">{t.about.titleChrome}</span>
              </span>
              .
            </h2>

            <p data-reveal className="mt-6 max-w-[40ch] text-[0.95rem] leading-[1.85] text-silver/85">
              {t.about.intro}
            </p>

            <ul data-reveal className="mt-8 flex flex-wrap gap-2">
              {t.about.interests.map((i) => (
                <li key={i} className="chip">
                  {i}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div data-reveal className="border-t border-bone/12 pt-7">
              <p className="mono-label">{t.about.summaryLabel}</p>
              <div className="mt-4 space-y-4 text-[0.93rem] leading-[1.85] text-silver/85">
                {t.about.summary.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>

            {/* facts as a definition list — not another row of cards */}
            <dl className="mt-9 border-t border-bone/12">
              {t.about.facts.map((f) => (
                <div
                  key={f.k}
                  data-reveal
                  className="grid grid-cols-[128px_1fr] items-baseline gap-4 border-b border-bone/10 py-4 sm:grid-cols-[168px_1fr]"
                >
                  <dt className="mono-label">{f.k}</dt>
                  <dd className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-display text-[0.98rem] font-bold text-bone">{f.v}</span>
                    <span className="text-[0.76rem] text-silver/60">{f.s}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <div data-reveal className="mt-7 flex flex-wrap items-center gap-3">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-crimson/70" />
                <span className="relative h-2 w-2 rounded-full bg-crimson" />
              </span>
              <p className="text-[0.84rem] text-silver">
                {t.ui.openTo}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
