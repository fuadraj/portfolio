import React from "react";
import { useI18n } from "../i18n";
import { SectionHead } from "./Bits";

export default function Experience() {
  const { t } = useI18n();

  return (
    <section id="experience" className="relative py-20 md:py-28">
      <div className="shell">
        <SectionHead
          n={t.nav[4].n}
          label={t.experience.index}
          title={
            <>
              {t.experience.titleA}{" "}
              <span className="text-crimson">
                {t.experience.titleB}
                {t.experience.titleC}
              </span>
            </>
          }
          note={t.experience.note}
        />

        <ol className="relative mt-12">
          <div className="absolute bottom-2 left-[5px] top-2 w-px bg-bone/10 md:left-[7px]" aria-hidden="true">
            <div
              data-timeline-fill
              className="h-full w-full origin-top bg-gradient-to-b from-crimson to-crimson/30"
              style={{ transform: "scaleY(0)" }}
            />
          </div>

          {t.experience.items.map((e, i) => (
            <li key={e.org} className="relative pb-9 pl-8 last:pb-0 md:pl-12" data-reveal>
              <span className="absolute left-0 top-3 flex h-[11px] w-[11px] items-center justify-center md:left-[2px]" aria-hidden="true">
                <span
                  className={`h-[9px] w-[9px] rounded-full border ${
                    i === 0 ? "border-crimson bg-crimson" : "border-bone/30 bg-ink"
                  }`}
                />
              </span>

              <div className="grid gap-2 md:grid-cols-[150px_1fr] md:gap-8">
                <div className="md:pt-1">
                  <span className="font-mono text-[0.62rem] tracking-[0.12em] text-silver/70">{e.period}</span>
                  <p className="mt-1 hidden text-[0.78rem] text-crimson md:block">
                    {e.type}
                  </p>
                </div>

                <div className="border-t border-bone/12 pt-4">
                  {/* company first and large — the anchor of each entry */}
                  <h3 className="font-display text-[1.22rem] font-extrabold leading-tight tracking-[-0.02em] text-bone md:text-[1.35rem]">
                    {e.org}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <p className="text-[0.86rem] font-medium text-silver/95">{e.role}</p>
                    <span className="text-[0.78rem] text-silver/70 md:hidden">
                      {e.type}
                    </span>
                  </div>

                  <p className="mt-3 max-w-[62ch] text-[0.86rem] leading-[1.8] text-silver/75">{e.body}</p>

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {e.tags.map((tag) => (
                      <span key={tag} className="chip !text-[0.55rem]">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
