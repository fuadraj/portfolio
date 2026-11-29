import React from "react";
import { useI18n } from "../i18n";
import { SectionHead } from "./Bits";

export default function Achievements() {
  const { t } = useI18n();

  return (
    <section id="achievements" className="relative py-20 md:py-28">
      <div className="shell">
        <SectionHead
          n={t.nav[5].n}
          label={t.achievements.index}
          title={
            <>
              {t.achievements.titleA} <span className="text-crimson">{t.achievements.titleB}</span>
              {t.achievements.titleC}
            </>
          }
          note={t.achievements.note}
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          {t.achievements.items.map((a, i) => (
            <article
              key={a.title}
              data-reveal
              className={`glass ${i === 0 ? "rounded-[24px] p-8 md:p-10" : "rounded-[22px] p-7 md:p-8"}`}
            >
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="text-[0.78rem] tracking-[0.01em] text-crimson">{a.meta}</p>
                  <h3
                    className={`mt-3 font-display font-extrabold leading-[1.12] tracking-[-0.025em] text-bone ${
                      i === 0 ? "text-[clamp(1.35rem,2.7vw,2.05rem)]" : "text-[1.15rem]"
                    }`}
                  >
                    {a.title}
                  </h3>
                  <p className="mt-1.5 text-[0.84rem] text-silver/80">
                    {a.detail}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[0.6rem] tracking-[0.14em] text-silver/50">{a.year}</span>
              </div>

              <p
                className={`mt-5 max-w-[52ch] leading-[1.8] text-silver/80 ${
                  i === 0 ? "text-[0.92rem]" : "text-[0.85rem]"
                }`}
              >
                {a.body}
              </p>

              {a.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2 border-t border-bone/10 pt-5">
                  {a.tags.map((tag) => (
                    <span key={tag} className="chip !text-[0.56rem]">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
