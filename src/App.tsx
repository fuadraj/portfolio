import React, { useEffect, useState } from "react";
import { gsap, ScrollTrigger } from "./lib/motion";
import { prefersReducedMotion } from "./lib/device";
import Intro from "./components/Intro";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Experience from "./components/Experience";
import Achievements from "./components/Achievements";
import Contact from "./components/Contact";
import ScrollRail from "./components/ScrollRail";
import CursorGlow from "./components/CursorGlow";

export default function App() {
  const [intro, setIntro] = useState(true);
  const [ready, setReady] = useState(false);

  // — global scroll choreography —————————————————————————————
  useEffect(() => {
    if (!ready) return;
    if (prefersReducedMotion()) {
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      document.querySelectorAll<HTMLElement>("[data-timeline-fill]").forEach((el) => {
        el.style.transform = "scaleY(1)";
      });
      return;
    }

    const ctx = gsap.context(() => {
      // content reveals — reversible, so scrolling back up replays in reverse
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        });
      });

      // experience rail draws with scroll progress
      const fill = document.querySelector<HTMLElement>("[data-timeline-fill]");
      if (fill) {
        gsap.to(fill, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#experience",
            start: "top 70%",
            end: "bottom 75%",
            scrub: 0.4,
          },
        });
      }

      // project media drifts at a different rate than its copy (depth)
      gsap.utils.toArray<HTMLElement>("[data-project]").forEach((card) => {
        gsap.fromTo(
          card,
          { scale: 0.985 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: card, start: "top 92%", end: "top 55%", scrub: 0.5 },
          }
        );
      });

      // the big section numbers drift up slightly as they pass
      gsap.utils.toArray<HTMLElement>(".section-index").forEach((el) => {
        gsap.to(el, {
          y: -14,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
        });
      });
    });

    ScrollTrigger.refresh();
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => {
      window.clearTimeout(t);
      ctx.revert();
    };
  }, [ready]);

  // keep triggers honest when fonts/images settle
  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => window.removeEventListener("load", onLoad);
  }, []);

  return (
    <>
      {intro && (
        <Intro
          onDone={() => {
            setIntro(false);
            setReady(true);
          }}
        />
      )}

      <div className="atmos" aria-hidden="true" />
      <CursorGlow />
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <a
        href="#home"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:text-bone"
      >
        Skip to content
      </a>

      <Nav ready={ready} />
      <ScrollRail />

      <main className="relative z-[2]">
        <Hero ready={ready} />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Achievements />
        <Contact />
      </main>

      {/* per-letter sweep on display type follows the pointer subtly on hover */}
      <div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden="true" style={{ display: "none" }} />
    </>
  );
}
