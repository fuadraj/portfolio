import React, { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { useTheme, type ThemeMode } from "../theme/ThemeProvider";

const SunIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M12 2.5v2.2M12 19.3v2.2M21.5 12h-2.2M4.7 12H2.5M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6M18.7 18.7l-1.6-1.6M6.9 6.9L5.3 5.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const MoonIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 14.5A8.2 8.2 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
const AutoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2.5" y="4" width="19" height="13" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M9 21h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const THEME_ICON: Record<ThemeMode, React.ReactNode> = {
  dark: <MoonIcon />,
  light: <SunIcon />,
  system: <AutoIcon />,
};

export default function Nav({ ready }: { ready: boolean }) {
  const { t, lang, setLang } = useI18n();
  const { mode, cycle } = useTheme();
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = t.nav.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-40% 0px -52% 0px", threshold: [0, 0.12, 0.4, 0.75] }
    );
    sections.forEach((s) => io.observe(s));

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [t.nav]);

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
        className={`fixed left-1/2 top-0 z-[70] w-full -translate-x-1/2 px-4 pt-4 transition-all duration-700 md:pt-5 ${
          ready ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0"
        }`}
      >
        <nav
          className={`glass mx-auto flex max-w-[1180px] items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2 transition-shadow duration-500 md:pl-5 ${
            scrolled ? "shadow-[0_24px_60px_-30px_rgba(0,0,0,0.6)]" : ""
          }`}
          aria-label="Primary"
        >
          <button onClick={() => go("home")} className="group flex items-center gap-2.5 text-left">
            <span className="relative flex h-6 w-6 items-center justify-center rounded-full border border-bone/20">
              <span className="h-1.5 w-1.5 rounded-full bg-crimson transition-transform duration-500 group-hover:scale-125" />
            </span>
            <span className="font-brand text-[1rem] leading-none tracking-tight text-bone">
              {t.person.name}
            </span>
          </button>

          <div className="hidden items-center gap-0.5 lg:flex">
            {t.nav.map((n) => (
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

          <div className="flex items-center gap-1.5">
            <button
              onClick={cycle}
              className="icon-btn !px-2.5"
              aria-label={`${t.ui.theme.label}: ${t.ui.theme[mode]}`}
              title={`${t.ui.theme.label}: ${t.ui.theme[mode]}`}
            >
              {THEME_ICON[mode]}
              <span className="hidden text-[0.58rem] xl:inline">{t.ui.theme[mode]}</span>
            </button>

            <div className="flex overflow-hidden rounded-full border border-bone/10">
              {(["en", "bn"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-3 py-1.5 text-[0.82rem] transition-colors duration-300 ${
                    lang === l
                      ? "bg-crimson text-white"
                      : "text-silver/90 hover:text-bone"
                  }`}
                  aria-pressed={lang === l}
                >
                  {l === "en" ? "EN" : "বাংলা"}
                </button>
              ))}
            </div>

            <a
              href={`mailto:${t.person.email}`}
              className="hidden rounded-full bg-crimson px-4 py-2 text-[0.88rem] font-semibold text-white transition-opacity duration-300 hover:opacity-90 sm:block"
            >
              {t.ui.talk}
            </a>

            <button
              onClick={() => setOpen((v) => !v)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-bone/12 lg:hidden"
              aria-label={open ? t.ui.closeMenu : t.ui.openMenu}
              aria-expanded={open}
            >
              <span className="relative block h-2.5 w-4">
                <span
                  className={`absolute left-0 block h-[1.5px] w-full bg-bone transition-all duration-500 ${
                    open ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 block h-[1.5px] w-full bg-bone transition-all duration-500 ${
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
          className={`glass glass-panel absolute inset-x-4 top-[5.2rem] rounded-3xl p-3 transition-all duration-500 ${
            open ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
          }`}
        >
          {t.nav.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={(e) => {
                e.preventDefault();
                go(n.id);
              }}
              className="flex items-center justify-between rounded-2xl px-4 py-3 transition-colors duration-300 hover:bg-bone/5"
            >
              <span className="flex items-baseline gap-3">
                <span className="font-mono text-[0.56rem] tracking-[0.14em] text-crimson">{n.n}</span>
                <span className="font-display text-[0.95rem] font-bold text-bone">{n.label}</span>
              </span>
            </a>
          ))}

          <div className="mt-2 flex items-center justify-between gap-2 border-t border-bone/10 px-2 pt-3">
            <span className="mono-label">{t.ui.theme.label}</span>
            <div className="flex gap-1">
              {(["dark", "light", "system"] as ThemeMode[]).map((m) => (
                <ThemeOpt key={m} mode={m} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ThemeOpt({ mode }: { mode: ThemeMode }) {
  const { t } = useI18n();
  const { mode: current, setMode } = useTheme();
  return (
    <button
      onClick={() => setMode(mode)}
      className={`rounded-full px-3 py-1.5 text-[0.82rem] transition-colors ${
        current === mode ? "bg-crimson text-white" : "border border-bone/12 text-silver/80"
      }`}
      aria-pressed={current === mode}
    >
      {t.ui.theme[mode]}
    </button>
  );
}
