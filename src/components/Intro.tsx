import React, { useEffect, useRef } from "react";
import { gsap } from "../lib/motion";
import { prefersReducedMotion } from "../lib/device";
import { useI18n } from "../i18n";

export default function Intro({ onDone }: { onDone: () => void }) {
  const { t, lang } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const bloom = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const NAME = t.person.name.toUpperCase();
  const SUB = lang === "bn" ? "পোর্টফোলিও" : "PORTFOLIO";

  useEffect(() => {
    const el = root.current!;
    const reduced = prefersReducedMotion();
    const nameLetters = el.querySelectorAll<HTMLElement>("[data-name-letter]");
    const subLetters = el.querySelectorAll<HTMLElement>("[data-sub-letter]");
    const caption = el.querySelector<HTMLElement>("[data-caption]");
    const rule = el.querySelector<HTMLElement>("[data-rule]");
    const nameBlur = el.querySelector<HTMLElement>("[data-name-blur]");
    const subBlur = el.querySelector<HTMLElement>("[data-sub-blur]");

    document.body.classList.add("no-scroll");

    const finish = () => {
      document.body.classList.remove("no-scroll");
      onDone();
    };

    if (reduced) {
      gsap.set([nameLetters, subLetters, caption], { opacity: 1, y: 0 });
      gsap.set(bloom.current, { opacity: 0.7 });
      gsap.set(bar.current, { scaleX: 1 });
      gsap.to(el, { opacity: 0, duration: 0.3, delay: 0.5, onComplete: finish });
      return;
    }

    const tl = gsap.timeline({ onComplete: finish });

    tl.set(el, { opacity: 1 })
      .fromTo(bloom.current, { opacity: 0, scale: 0.55 }, { opacity: 1, scale: 1, duration: 1.1, ease: "power2.out" }, 0)
      .fromTo(rule, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.5, ease: "expo.out" }, 0.02)
      .fromTo(nameBlur, { filter: "blur(14px)" }, { filter: "blur(0px)", duration: 0.6, ease: "power2.out" }, 0.06)
      .fromTo(
        nameLetters,
        { yPercent: 55, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.026, ease: "power3.out" },
        0.08
      )
      .fromTo(subBlur, { filter: "blur(10px)" }, { filter: "blur(0px)", duration: 0.45, ease: "power2.out" }, 0.5)
      .fromTo(
        subLetters,
        { yPercent: 40, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.44, stagger: 0.02, ease: "power3.out" },
        0.5
      )
      .fromTo(caption, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.8)
      .to({}, { duration: 0.4 })
      .to([nameBlur, subBlur], { filter: "blur(8px)", duration: 0.4, ease: "power2.in" }, 1.6)
      .to([nameLetters, subLetters], { yPercent: -16, opacity: 0, duration: 0.4, ease: "power2.in" }, 1.6)
      .to(bloom.current, { opacity: 0, scale: 1.4, duration: 0.45, ease: "power2.in" }, 1.62)
      .to(el, { opacity: 0, duration: 0.34, ease: "power2.inOut" }, 1.7);

    gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: 1.95, ease: "power1.inOut", delay: 0.05 });

    return () => {
      tl.kill();
      document.body.classList.remove("no-scroll");
    };
  }, [onDone]);

  return (
    <div ref={root} className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink" aria-hidden="true">
      <div
        ref={bloom}
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(34% 28% at 50% 46%, rgb(var(--accent-rgb) / 0.28), transparent 72%)",
          filter: "blur(24px)",
        }}
      />

      <div className="relative flex flex-col items-center px-6">
        <div
          data-name-blur
          className="chrome-glow flex items-end justify-center font-display text-[clamp(2rem,7.2vw,5.2rem)] font-extrabold leading-[1]"
        >
          {Array.from(NAME).map((ch, i) =>
            ch === " " ? (
              <span key={i} className="inline-block w-[0.22em]" />
            ) : (
              <span key={i} data-name-letter data-text={ch} className="chrome-plate inline-block opacity-0">
                <span className="chrome" style={{ animationDelay: `${i * 0.22}s` }}>
                  {ch}
                </span>
              </span>
            )
          )}
        </div>

        <div className="mt-3 flex w-full items-center gap-4 md:mt-4">
          <span data-rule className="h-px flex-1 origin-left bg-gradient-to-r from-transparent via-bone/30 to-bone/10" />
          <div
            data-sub-blur
            className="chrome-glow flex items-center text-[clamp(0.62rem,2.1vw,1.05rem)]"
            style={{ letterSpacing: "0.3em" }}
          >
            {Array.from(SUB).map((ch, i) => (
              <span key={i} data-sub-letter className="chrome-plate plate-sm inline-block opacity-0" data-text={ch}>
                <span className="chrome">{ch}</span>
              </span>
            ))}
          </div>
          <span data-rule className="h-px flex-1 origin-right bg-gradient-to-l from-transparent via-bone/30 to-bone/10" />
        </div>

        <div
          data-caption
          className="mt-6 text-[0.78rem] tracking-[0.02em] text-crimson opacity-0 md:text-[0.86rem]"
        >
          {t.person.identity}
        </div>
      </div>

      <div className="absolute bottom-[7vh] left-1/2 w-[120px] -translate-x-1/2 overflow-hidden">
        <div ref={bar} className="h-px origin-left bg-gradient-to-r from-crimson to-bone/60" />
      </div>
    </div>
  );
}
