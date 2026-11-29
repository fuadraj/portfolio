import React, { useEffect, useRef, useState } from "react";
import { createPortrait, type PortraitEngine } from "../engine/createPortrait";
import { deviceTier, particleBudget, prefersReducedMotion } from "../lib/device";
import { gsap, ScrollTrigger } from "../lib/motion";
import { useI18n } from "../i18n";
import { useTheme } from "../theme/ThemeProvider";
import Chrome from "./Chrome";
import Button, { ArrowIcon, DownIcon } from "./Button";
import portraitDark from "../assets/portrait-reveal-dark.jpg";
import portraitLight from "../assets/portrait-reveal-light.jpg";
import maskUrl from "../assets/portrait-mask.png";

export default function Hero({ ready }: { ready: boolean }) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const stage = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const engine = useRef<PortraitEngine | null>(null);
  const loaded = useRef(false);
  const readyRef = useRef(ready);
  const [hintGone, setHintGone] = useState(false);
  const [failed, setFailed] = useState(false);

  readyRef.current = ready;

  useEffect(() => {
    const host = stage.current;
    if (!host) return;

    let disposed = false;
    let engine_: PortraitEngine;
    try {
      engine_ = createPortrait({
        container: host,
        photoUrl: portraitDark,
        photoLightUrl: portraitLight,
        maskUrl,
        density: particleBudget(deviceTier()),
        reducedMotion: prefersReducedMotion(),
        theme: document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark",
      });
    } catch (err) {
      console.warn("[hero] portrait engine failed", err);
      setFailed(true);
      return;
    }
    engine.current = engine_;
    engine_.onRevealStart(() => setHintGone(true));

    const mqLg = window.matchMedia("(min-width: 1024px)");
    const mqXl = window.matchMedia("(min-width: 1280px)");
    const applyAnchor = () => {
      const x = !mqLg.matches ? 0.5 : mqXl.matches ? 0.63 : 0.715;
      engine_.setAnchor(x, mqLg.matches ? 0.485 : 0.5);
    };
    applyAnchor();
    mqLg.addEventListener("change", applyAnchor);
    mqXl.addEventListener("change", applyAnchor);

    engine_
      .load()
      .then(() => {
        if (disposed) return;
        loaded.current = true;
        applyAnchor();
        engine_.setTheme(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
        if (readyRef.current) engine_.assemble(0);
        else engine_.assemble(700);
      })
      .catch(() => setFailed(true));

    return () => {
      disposed = true;
      mqLg.removeEventListener("change", applyAnchor);
      mqXl.removeEventListener("change", applyAnchor);
      engine_.dispose();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready && loaded.current) engine.current?.assemble(60);
  }, [ready]);

  useEffect(() => {
    engine.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    if (prefersReducedMotion()) return;

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom top",
      scrub: 0.65,
      onUpdate: (self) => {
        engine.current?.setMorph(Math.min(1, Math.max(0, (self.progress - 0.52) / 0.48)));
      },
    });

    const drift = gsap.to("[data-hero-drift]", {
      yPercent: -12,
      scale: 0.95,
      opacity: 0,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.5 },
    });

    return () => {
      st.kill();
      drift.scrollTrigger?.kill();
      drift.kill();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const reduce = prefersReducedMotion();
    const items = gsap.utils.toArray<HTMLElement>("[data-hero-item]");
    if (reduce) {
      gsap.set(items, { opacity: 1, y: 0, filter: "none" });
      return;
    }
    gsap.fromTo(
      items,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.07, ease: "power3.out", delay: 0.1 }
    );
  }, [ready]);

  return (
    <section
      ref={section}
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden pb-20 pt-0 lg:pb-0"
    >
      <div
        ref={stage}
        data-hero-drift
        className="stage absolute inset-x-0 top-0 z-[1] h-[56svh] w-full lg:inset-0 lg:h-auto"
        aria-hidden="true"
      />

      {/* readability scrim — keeps type crisp over the particles */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] hidden lg:block"
        style={{
          background:
            "radial-gradient(90% 82% at 4% 82%, rgb(var(--ink-rgb) / 0.96) 0%, rgb(var(--ink-rgb) / 0.82) 34%, rgb(var(--ink-rgb) / 0.3) 60%, transparent 82%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-[40svh] z-[2] h-[28svh] lg:hidden"
        style={{
          background: "linear-gradient(180deg, transparent, rgb(var(--ink-rgb)) 76%)",
        }}
      />

      {failed && (
        <div className="absolute inset-x-0 top-[24svh] z-[3] flex justify-center">
          <p className="stage-hint">—</p>
        </div>
      )}

      <div className="relative z-10 flex min-h-[100svh] flex-col justify-end pt-[50svh] lg:justify-center lg:pb-16 lg:pt-28">
        <div className="shell">
          <div className="flex items-end justify-between gap-8">
            <div className="max-w-[760px]">
              <div data-hero-item className="mb-6 flex items-center gap-3 opacity-0 lg:mb-7">
                <span className="h-px w-8 bg-crimson/80" />
                <span className="text-[0.84rem] text-silver">
                  {t.ui.portfolio}
                </span>
                <span className="hidden text-[0.84rem] text-silver/70 sm:inline">
                  / {t.person.city}
                </span>
              </div>

              <div data-hero-item className="brand-face opacity-0">
                <Chrome text={t.person.name.split(" ")[0]} size="hero" as="h1" className="block" />
                <div className="-mt-[0.04em] flex items-end gap-[0.14em]">
                  <Chrome
                    text={t.person.name.split(" ").slice(1).join(" ") || "RJ"}
                    size="hero"
                    as="span"
                    className="block"
                  />
                  <span className="mb-[0.55em] hidden h-[0.1em] w-[clamp(2rem,5vw,4rem)] bg-gradient-to-r from-crimson to-transparent md:block" />
                </div>
              </div>

              <div data-hero-item className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 opacity-0 md:mt-6">
                <span className="font-display text-[clamp(0.85rem,2vw,1.25rem)] font-bold tracking-tight text-bone">
                  {t.hero.role
                    .split(".")
                    .map((p) => p.trim())
                    .filter(Boolean)
                    .map((part, i, arr) => (
                      <span key={i}>
                        {part}
                        {i < arr.length - 1 && <span className="mx-[0.45em] text-crimson">·</span>}
                      </span>
                    ))}
                </span>
              </div>

              <p
                data-hero-item
                className="mt-5 max-w-[52ch] text-[0.93rem] leading-[1.8] text-silver/85 opacity-0 md:mt-6 md:text-[0.98rem]"
              >
                {t.hero.intro}
              </p>

              <div data-hero-item className="mt-8 flex flex-wrap items-center gap-3 opacity-0 md:mt-9">
                <Button
                  variant="primary"
                  onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}
                  icon={<ArrowIcon />}
                >
                  {t.ui.exploreWork}
                </Button>
                <Button
                  onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
                  icon={<DownIcon />}
                >
                  {t.ui.letsConnect}
                </Button>
              </div>
            </div>

            <div data-hero-item className="hidden w-[186px] shrink-0 flex-col gap-3 opacity-0 xl:flex">
              <div className="glass glass-panel rounded-2xl p-4">
                <p className="mono-label mb-1.5">{t.ui.basedIn}</p>
                <p className="text-[0.8rem] leading-relaxed text-bone/95">{t.person.location}</p>
              </div>
              <div className="glass glass-panel rounded-2xl p-4">
                <p className="mono-label mb-1.5">{t.ui.currently}</p>
                <p className="text-[0.8rem] leading-relaxed text-bone/95">
                  {t.person.degree}
                  <br />
                  <span className="text-crimson">{t.person.university}</span>
                </p>
              </div>
            </div>
          </div>

          <div
            data-hero-item
            className="mt-10 flex items-center justify-between gap-6 border-t border-bone/10 pt-5 opacity-0 md:mt-14"
          >
            <div className="flex items-center gap-5">
              {[
                { href: t.person.github, label: "GitHub" },
                { href: t.person.linkedin, label: "LinkedIn" },
                { href: `mailto:${t.person.email}`, label: "Email" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="text-[0.84rem] text-silver transition-colors hover:text-bone"
                >
                  {s.label}
                </a>
              ))}
            </div>

            <span className={`stage-hint text-right ${hintGone ? "opacity-0" : "opacity-100"}`} aria-hidden="true">
              <span className="hidden lg:inline">{t.ui.revealHint}</span>
              <span className="lg:hidden">{t.ui.revealHintTouch}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
        <span className="text-[0.8rem] text-silver/70">{t.ui.scroll}</span>
        <span className="relative h-9 w-px overflow-hidden bg-bone/15">
          <span className="scroll-cue absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-crimson to-transparent" />
        </span>
      </div>
    </section>
  );
}
