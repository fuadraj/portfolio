import React, { useEffect, useRef, useState } from "react";
import { nav, person } from "../data/content";

export default function Nav({ ready }: { ready: boolean }) {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = nav
      .map((n) => document.getElementById(n.id))
      .filter(Boolean) as HTMLElement[];

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: [0, 0.12, 0.4, 0.75] }
    );
    sections.forEach((s) => io.observe(s));

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("no-scroll", open);
    return () => document.body.classList.remove("no-scroll");
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      <div
        ref={ref}
        className={`fixed left-1/2 top-0 z-[70] w-full -translate-x-1/2 px-4 pt-4 transition-all duration-700 md:pt-6 ${
          ready ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0"
        }`}
      >
        <nav
          className={`glass mx-auto flex max-w-[1180px] items-center justify-between gap-3 rounded-full py-2.5 pl-4 pr-2.5 transition-all duration-500 md:pl-6 md:pr-3 ${
            scrolled ? "shadow-[0_30px_80px_-30px_rgba(0,0,0,1)]" : ""
          }`}
          aria-label="Primary"
        >
          {/* wordmark */}
          <button
            onClick={() => go("home")}
            className="group flex items-center gap-2.5 text-left"
            aria-label="Fuad Raj — back to top"
          >
            <span className="relative flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-white/20 to-transparent">
              <span className="h-1.5 w-1.5 rounded-full bg-crimson shadow-[0_0_12px_2px_rgba(139,0,21,0.9)] transition-transform duration-500 group-hover:scale-150" />
            </span>
            <span className="font-mono text-[0.64rem] uppercase tracking-[0.28em] text-bone/85">
              Fuad<span className="text-crimson">.</span>Raj
            </span>
          </button>

          {/* desktop links */}
          <div className="hidden items-center gap-0.5 lg:flex">
            {nav.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(n.id);
                }}
                className="nav-link"
                data-active={active === n.id}
              >
                {n.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`mailto:${person.email}`}
              className="hidden rounded-full border border-white/12 bg-gradient-to-b from-white/12 to-transparent px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-bone/80 transition-all duration-400 hover:border-crimson/50 hover:text-white sm:block"
            >
              Let's talk
            </a>
            <button
              onClick={() => setOpen((v) => !v)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/5 lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              <span className="relative block h-2.5 w-4">
                <span
                  className={`absolute left-0 block h-[1.5px] w-full bg-bone/90 transition-all duration-500 ${
                    open ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 block h-[1.5px] w-full bg-bone/90 transition-all duration-500 ${
                    open ? "top-1/2 -rotate-45" : "bottom-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </div>

      {/* mobile sheet */}
      <div
        className={`fixed inset-0 z-[65] lg:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-ink/70 backdrop-blur-md transition-opacity duration-500 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          className={`glass glass-panel absolute inset-x-4 top-[5.6rem] rounded-[28px] p-3 transition-all duration-500 ${
            open ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"
          }`}
        >
          {nav.map((n, i) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={(e) => {
                e.preventDefault();
                go(n.id);
              }}
              className="flex items-center justify-between rounded-2xl px-4 py-3.5 transition-colors duration-300 hover:bg-white/5"
              style={{ transitionDelay: `${i * 20}ms` }}
            >
              <span className="flex items-baseline gap-3">
                <span className="font-mono text-[0.58rem] tracking-[0.2em] text-crimson/90">{n.n}</span>
                <span className="font-display text-lg text-bone/90">{n.label}</span>
              </span>
              <span className="font-mono text-[0.55rem] text-silver/35">↗</span>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
