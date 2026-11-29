import React, { useEffect, useState } from "react";
import { gsap, ScrollTrigger } from "./lib/motion";
import { prefersReducedMotion } from "./lib/device";
import { I18nProvider, useI18n } from "./i18n";
import { ThemeProvider } from "./theme/ThemeProvider";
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
import Ambient from "./components/Ambient";

function Site() {
  const { lang, t } = useI18n();
  const [intro, setIntro] = useState(true);
  const [ready, setReady] = useState(false);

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
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" },
        });
      });

      const fill = document.querySelector<HTMLElement>("[data-timeline-fill]");
      if (fill) {
        gsap.to(fill, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: "#experience", start: "top 72%", end: "bottom 78%", scrub: 0.4 },
        });
      }

      gsap.utils.toArray<HTMLElement>("[data-project]").forEach((card) => {
        gsap.fromTo(
          card,
          { scale: 0.99 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: card, start: "top 94%", end: "top 60%", scrub: 0.5 } }
        );
      });
    });

    ScrollTrigger.refresh();
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, [ready, lang]);

  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 1200);
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(timer);
    };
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

      <Ambient />
      <div className="atmos" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <a
        href="#home"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:text-bone"
      >
        {t.ui.skip}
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
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <Site />
      </I18nProvider>
    </ThemeProvider>
  );
}
