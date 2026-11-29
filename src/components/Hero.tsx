import React, { useEffect, useRef, useState } from "react";
import { createPortrait, type PortraitEngine } from "../engine/createPortrait";
import { deviceTier, particleBudget, prefersReducedMotion } from "../lib/device";
import { gsap, ScrollTrigger } from "../lib/motion";
import { person } from "../data/content";
import Chrome from "./Chrome";
import Button, { ArrowIcon, DownIcon } from "./Button";
import portraitUrl from "../assets/portrait-reveal.jpg";
import maskUrl from "../assets/portrait-mask.png";

export default function Hero({ ready }: { ready: boolean }) {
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
      photoUrl: portraitUrl,
      maskUrl,
        density: particleBudget(deviceTier()),
        reducedMotion: prefersReducedMotion(),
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

  // — scroll: the cloud reorganises and the stage drifts away ———————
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
      yPercent: -14,
      scale: 0.94,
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

  // — entrance ————————————————————————————————————————————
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
      { y: 34, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.05, stagger: 0.075, ease: "power3.out", delay: 0.12 }
    );
  }, [ready]);

  return (
    <section
      ref={section}
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden pb-20 pt-0 lg:pb-0"
    >
      {/* particle stage */}
      <div
        ref={stage}
        data-hero-drift
        className="stage absolute inset-x-0 top-0 z-[1] h-[58svh] w-full lg:inset-0 lg:h-auto"
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute z-[1] hidden lg:block"
        style={{
          left: "44%",
          top: "8%",
          width: "48%",
          height: "86%",
          background:
            "radial-gradient(46% 40% at 52% 34%, rgba(139,0,21,0.22), transparent 72%), radial-gradient(60% 55% at 50% 62%, rgba(87,0,13,0.26), transparent 74%)",
          filter: "blur(28px)",
        }}
      />

      {/* readability scrim — keeps type crisp over the particles */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] hidden lg:block"
        style={{
          background:
            "radial-gradient(92% 84% at 4% 84%, rgba(5,5,5,0.96) 0%, rgba(5,5,5,0.80) 36%, rgba(5,5,5,0.34) 62%, transparent 84%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-[42svh] z-[2] h-[30svh] lg:hidden"
        style={{ background: "linear-gradient(180deg, transparent, #050505 78%)" }}
      />

      {failed && (
        <div className="absolute inset-x-0 top-[26svh] z-[3] flex justify-center">
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-silver/40">
            Portrait unavailable
          </p>
        </div>
      )}

      {/* content */}
      <div className="relative z-10 flex min-h-[100svh] flex-col justify-end pt-[52svh] lg:justify-center lg:pb-20 lg:pt-28">
        <div className="shell">
          <div className="flex items-end justify-between gap-8">
            <div className="max-w-[820px]">
              <div data-hero-item className="mb-6 flex items-center gap-3 opacity-0 lg:mb-8">
                <span className="h-px w-9 bg-crimson/80" />
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-silver/55">
                  Portfolio — 2026
                </span>
                <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.3em] text-silver/30 sm:inline">
                  / {person.location.split(",")[1]?.trim() ?? "Dhaka"}
                </span>
              </div>

              <div data-hero-item className="opacity-0">
                <Chrome text="FUAD" size="xl" as="h1" className="block" />
                <div className="-mt-[0.06em] flex items-end gap-[0.16em]">
                  <Chrome text="RAJ" size="xl" as="span" className="block" />
                  <span className="mb-[0.5em] hidden h-[0.14em] w-[clamp(2rem,6vw,5rem)] bg-gradient-to-r from-crimson to-transparent md:block" />
                </div>
                <span className="sr-only">Fuad Raj</span>
              </div>

              <div data-hero-item className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 opacity-0 md:mt-6">
                <span className="font-display text-[clamp(0.82rem,2.2vw,1.35rem)] tracking-[0.02em] text-bone/90">
                  Developer<span className="mx-2 text-crimson">·</span>Designer
                  <span className="mx-2 text-crimson">·</span>Creator
                </span>
              </div>

              <p
                data-hero-item
                className="mt-5 max-w-[46ch] text-[0.92rem] leading-[1.75] text-silver/70 opacity-0 md:mt-7 md:text-[1rem]"
              >
                A full-stack developer, UI/UX designer and creative technologist based in Dhaka. I
                study Computer Science &amp; Engineering at Eastern University in Bangladesh, and
                bring two years of part-time video editing experience to the work I build.
              </p>

              <div data-hero-item className="mt-8 flex flex-wrap items-center gap-3 opacity-0 md:mt-10">
                <Button
                  variant="primary"
                  onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}
                  icon={<ArrowIcon />}
                >
                  Explore my work
                </Button>
                <Button
                  onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
                  icon={<DownIcon />}
                >
                  Let's connect
                </Button>
              </div>
            </div>

            {/* right meta column */}
            <div
              data-hero-item
              className="hidden w-[190px] shrink-0 flex-col items-end gap-4 opacity-0 xl:flex"
            >
              <div className="glass glass-panel w-full rounded-2xl p-4">
                <p className="mono-label mb-2">Based in</p>
                <p className="text-[0.8rem] leading-relaxed text-bone/85">Mirpur 13<br />Dhaka, Bangladesh</p>
              </div>
              <div className="glass glass-panel w-full rounded-2xl p-4">
                <p className="mono-label mb-2">Currently</p>
                <p className="text-[0.8rem] leading-relaxed text-bone/85">
                  9th semester · B.Sc. CSE
                  <br />
                  <span className="text-crimson">CGPA {person.cgpa}</span>
                </p>
              </div>
            </div>
          </div>

          {/* bottom bar */}
          <div
            data-hero-item
            className="mt-12 flex items-center justify-between gap-6 border-t border-white/8 pt-5 opacity-0 md:mt-16"
          >
            <div className="flex items-center gap-5">
              <a
                href={person.github}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-silver/45 transition-colors hover:text-bone"
              >
                GitHub
              </a>
              <a
                href={person.linkedin}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-silver/45 transition-colors hover:text-bone"
              >
                LinkedIn
              </a>
              <a
                href={`mailto:${person.email}`}
                className="hidden font-mono text-[0.6rem] uppercase tracking-[0.22em] text-silver/45 transition-colors hover:text-bone sm:block"
              >
                Email
              </a>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`stage-hint text-right ${hintGone ? "opacity-0" : "opacity-100"}`}
                aria-hidden="true"
              >
                <span className="hidden lg:inline">Move across the portrait to reveal</span>
                <span className="lg:hidden">Drag across the portrait</span>
              </span>
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-crimson/70" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-crimson" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* scroll cue */}
      <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
        <span className="font-mono text-[0.52rem] uppercase tracking-[0.34em] text-silver/30">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-white/12">
          <span className="scroll-cue absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-crimson to-transparent" />
        </span>
      </div>
    </section>
  );
}
