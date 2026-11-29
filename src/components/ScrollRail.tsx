import React, { useEffect, useState } from "react";
import { useI18n } from "../i18n";

export default function ScrollRail() {
  const { t } = useI18n();
  const [active, setActive] = useState("home");
  const [p, setP] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setP(h > 0 ? Math.min(1, window.scrollY / h) : 0);

      let current = "home";
      for (const n of t.nav) {
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = n.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [t.nav]);

  return (
    <div className="pointer-events-none fixed right-5 top-1/2 z-[60] hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex">
      <span className="font-mono text-[0.5rem] tracking-[0.14em] text-silver/45">
        {String(Math.round(p * 100)).padStart(3, "0")}
      </span>
      <div className="relative flex flex-col items-center gap-3">
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-bone/12" />
        <span
          className="absolute left-1/2 top-0 w-px -translate-x-1/2 bg-crimson transition-[height] duration-200"
          style={{ height: `${p * 100}%` }}
        />
        {t.nav.map((n) => (
          <span
            key={n.id}
            className={`relative z-10 block rounded-full transition-all duration-500 ${
              active === n.id ? "h-1.5 w-1.5 bg-crimson" : "h-1 w-1 bg-bone/30"
            }`}
            title={n.label}
          />
        ))}
      </div>
    </div>
  );
}
