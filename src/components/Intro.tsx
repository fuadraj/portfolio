import React, { useEffect, useRef } from "react";
import { gsap } from "../lib/motion";
import { prefersReducedMotion } from "../lib/device";

const NAME = "FUAD RAJ";
const SUB = "PORTFOLIO";

export default function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const bloom = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const reduced = prefersReducedMotion();
    const nameLetters = el.querySelectorAll<HTMLElement>("[data-name-letter]");
    const subLetters = el.querySelectorAll<HTMLElement>("[data-sub-letter]");
    const caption = el.querySelector<HTMLElement>("[data-caption]");
    const nameBlur = el.querySelector<HTMLElement>("[data-name-blur]");
    const subBlur = el.querySelector<HTMLElement>("[data-sub-blur]");
    const rule = el.querySelector<HTMLElement>("[data-rule]");

    document.body.classList.add("no-scroll");

    const finish = () => {
      document.body.classList.remove("no-scroll");
      onDone();
    };

    if (reduced) {
      gsap.set([nameLetters, subLetters, caption], { opacity: 1, y: 0 });
      gsap.set(bloom.current, { opacity: 0.8 });
      gsap.set(bar.current, { scaleX: 1 });
      gsap.to(el, { opacity: 0, duration: 0.3, delay: 0.55, onComplete: finish });
      return;
    }

    const tl = gsap.timeline({ onComplete: finish });

    tl.set(el, { opacity: 1 })
      .fromTo(
        bloom.current,
        { opacity: 0, scale: 0.45 },
        { opacity: 1, scale: 1, duration: 1.2, ease: "power2.out" },
        0
      )
      .fromTo(rule, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.55, ease: "expo.out" }, 0.02)
      .fromTo(
        nameBlur,
        { filter: "blur(16px)" },
        { filter: "blur(0px)", duration: 0.62, ease: "power2.out" },
        0.06
      )
      .fromTo(
        nameLetters,
        { yPercent: 62, opacity: 0, scale: 1.06 },
        { yPercent: 0, opacity: 1, scale: 1, duration: 0.52, stagger: 0.026, ease: "power3.out" },
        0.08
      )
      .fromTo(
        subBlur,
        { filter: "blur(12px)" },
        { filter: "blur(0px)", duration: 0.46, ease: "power2.out" },
        0.5
      )
      .fromTo(
        subLetters,
        { yPercent: 44, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.44, stagger: 0.022, ease: "power3.out" },
        0.5
      )
      .fromTo(caption, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, 0.82)
      // the beat before the vault opens
      .to({}, { duration: 0.42 })
      // exit
      .to(
        [nameBlur, subBlur],
        { filter: "blur(8px)", duration: 0.4, ease: "power2.in" },
        1.6
      )
      .to(
        [nameLetters, subLetters],
        { yPercent: -18, opacity: 0, duration: 0.42, ease: "power2.in", stagger: 0.004 },
        1.6
      )
      .to(bloom.current, { opacity: 0, scale: 1.5, duration: 0.5, ease: "power2.in" }, 1.62)
      .to(caption, { opacity: 0, duration: 0.2 }, 1.6)
      .to(el, { opacity: 0, duration: 0.36, ease: "power2.inOut" }, 1.7);

    gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: 1.95, ease: "power1.inOut", delay: 0.05 });

    return () => {
      tl.kill();
      document.body.classList.remove("no-scroll");
    };
  }, [onDone]);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink"
      aria-hidden="true"
    >
      {/* ignition bloom */}
      <div
        ref={bloom}
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(38% 30% at 50% 46%, rgba(190,10,40,0.42), transparent 70%), radial-gradient(60% 46% at 50% 52%, rgba(87,0,13,0.55), transparent 72%)",
          filter: "blur(20px)",
        }}
      />

      <div className="relative flex flex-col items-center px-6">
        <div data-name-blur className="chrome-glow flex items-end justify-center font-display text-[clamp(2.1rem,7.6vw,5.6rem)] leading-[0.9]">
          {Array.from(NAME).map((ch, i) =>
            ch === " " ? (
              <span key={i} className="inline-block w-[0.24em]" />
            ) : (
              <span
                key={i}
                data-name-letter
                data-text={ch}
                className="chrome-plate inline-block opacity-0"
              >
                <span className="chrome" style={{ animationDelay: `${i * 0.2}s` }}>{ch}</span>
              </span>
            )
          )}
        </div>

        <div className="mt-3 flex w-full items-center gap-4 md:mt-4">
          <span data-rule className="h-px flex-1 origin-left bg-gradient-to-r from-transparent via-white/35 to-white/10" />
          <div
            data-sub-blur
            className="chrome-glow flex items-center text-[clamp(0.62rem,2.2vw,1.15rem)]"
            style={{ letterSpacing: "0.34em" }}
          >
            {Array.from(SUB).map((ch, i) => (
              <span key={i} data-sub-letter className="chrome-plate plate-sm inline-block opacity-0" data-text={ch}>
                <span className="chrome chrome-sm">{ch}</span>
              </span>
            ))}
          </div>
          <span data-rule className="h-px flex-1 origin-right bg-gradient-to-l from-transparent via-white/35 to-white/10" />
        </div>

        <div
          data-caption
          className="mt-7 font-mono text-[0.55rem] uppercase tracking-[0.42em] text-crimson opacity-0 md:text-[0.62rem]"
        >
          Developer · Designer · Creator
        </div>
      </div>

      {/* load hairline */}
      <div className="absolute bottom-[6vh] left-1/2 w-[128px] -translate-x-1/2 overflow-hidden">
        <div ref={bar} className="h-px origin-left bg-gradient-to-r from-crimson via-crimson to-white/70" />
      </div>
    </div>
  );
}
