import React, { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { SectionHead } from "./Bits";
import { TechIcon, type TechKey } from "./TechIcon";

/* ——— neutral glyphs for the parts of the craft that have no brand mark ——— */
type GlyphName = "design" | "wire" | "palette" | "compass" | "film" | "motion" | "terminal" | "spark";

const S = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const GLYPHS: Record<GlyphName, React.ReactNode> = {
  design: (
    <>
      <path d="M5 19l2.4-6.2L15.9 4a2 2 0 0 1 2.8 0l1.3 1.3a2 2 0 0 1 0 2.8L11.5 16.6 5 19Z" {...S} />
      <path d="M14.2 5.7l4.1 4.1" {...S} />
    </>
  ),
  wire: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" {...S} />
      <path d="M3.5 9.5h17M9.5 9.5v10" {...S} />
    </>
  ),
  palette: (
    <>
      <path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 2-1 2-1.9 0-1.6-1.6-1.6-1.6-3 0-1 .8-1.6 1.8-1.6h1.5a4.3 4.3 0 0 0 4.3-4.3C20 5.9 16.4 3.5 12 3.5Z" {...S} />
      <circle cx="8" cy="10" r="1.1" fill="currentColor" />
      <circle cx="11" cy="7" r="1.1" fill="currentColor" />
      <circle cx="15" cy="8" r="1.1" fill="currentColor" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" {...S} />
      <path d="M15.2 8.8l-1.9 4.4-4.5 2 2-4.5 4.4-1.9Z" {...S} />
    </>
  ),
  film: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" {...S} />
      <path d="M7.5 5.5v13M16.5 5.5v13M3 12h18M3 8.75h4.5M3 15.25h4.5M16.5 8.75H21M16.5 15.25H21" {...S} />
    </>
  ),
  motion: (
    <>
      <path d="M3 14.5c2.6 0 3-6 5.6-6s3 6 5.6 6 3-6 5.8-6" {...S} />
      <path d="M3 18.5c2.6 0 3-3 5.6-3s3 3 5.6 3 3-3 5.8-3" {...S} opacity=".55" />
    </>
  ),
  terminal: (
    <>
      <rect x="2.75" y="4.25" width="18.5" height="15.5" rx="2.5" {...S} />
      <path d="M6.5 9.5l2.6 2.5-2.6 2.5M11.8 15h5" {...S} />
    </>
  ),
  spark: (
    <>
      <path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9L12 3.5Z" {...S} />
      <path d="M18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" {...S} opacity=".6" />
    </>
  ),
};

type Mark = { kind: "brand"; key: TechKey } | { kind: "glyph"; name: GlyphName };

const MARKS: Record<string, Mark> = {
  html: { kind: "brand", key: "html5" },
  css: { kind: "brand", key: "css" },
  javascript: { kind: "brand", key: "js" },
  "react.js": { kind: "brand", key: "react" },
  react: { kind: "brand", key: "react" },
  "next.js": { kind: "brand", key: "next" },
  "tailwind css": { kind: "brand", key: "tailwind" },
  "node.js": { kind: "brand", key: "node" },
  figma: { kind: "brand", key: "figma" },
  git: { kind: "brand", key: "git" },
  github: { kind: "brand", key: "github" },
  "adobe premiere pro": { kind: "brand", key: "premiere" },
  "ui/ux design": { kind: "glyph", name: "design" },
  wireframing: { kind: "glyph", name: "wire" },
  "graphic design": { kind: "glyph", name: "palette" },
  "creative direction": { kind: "glyph", name: "compass" },
  "video editing": { kind: "glyph", name: "film" },
  "colour & motion": { kind: "glyph", name: "motion" },
  "ai-assisted full stack development": { kind: "glyph", name: "terminal" },
  "ai-based vibe coding": { kind: "glyph", name: "spark" },
  "ai-assisted development": { kind: "glyph", name: "terminal" },
};

const LABEL_OVERRIDE: Record<string, string> = {
  "adobe premiere pro": "Premiere Pro",
};

function SkillMark({ label }: { label: string }) {
  const mark = MARKS[label.toLowerCase()];
  if (!mark) return null;
  return (
    <span className="skill-item__mark flex h-[26px] w-[26px] shrink-0 items-center justify-center">
      {mark.kind === "brand" ? (
        <TechIcon name={mark.key} />
      ) : (
        <svg viewBox="0 0 24 24" width="24" height="24" className="text-silver" aria-hidden="true" focusable="false">
          {GLYPHS[mark.name]}
        </svg>
      )}
    </span>
  );
}

/** Fades a row in once, the first time it enters the viewport. */
function useInView<T extends HTMLElement>(rootMargin = "-12% 0px -18% 0px") {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, rootMargin]);

  return { ref, seen };
}

export default function Skills() {
  const { t } = useI18n();

  return (
    <section id="skills" className="relative py-20 md:py-28">
      <div className="shell">
        <SectionHead
          n={t.nav[2].n}
          label={t.skills.index}
          title={
            <>
              {t.skills.titleA} <span className="text-crimson">{t.skills.titleB}</span> {t.skills.titleC}
            </>
          }
          note={t.skills.note}
        />

        <div className="mt-12">
          {t.skills.groups.map((g, i) => (
            <SkillRow key={g.title} index={i} title={g.title} blurb={g.blurb} items={g.items} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SkillRow({
  index,
  title,
  blurb,
  items,
}: {
  index: number;
  title: string;
  blurb: string;
  items: string[];
}) {
  const { ref, seen } = useInView<HTMLElement>();

  return (
    <section
      ref={ref}
      className={`skill-row grid gap-x-8 gap-y-5 py-7 md:grid-cols-[64px_minmax(180px,0.85fr)_1.5fr] md:items-start md:py-8 ${
        seen ? "is-in" : ""
      }`}
    >
      <div className="flex items-baseline gap-3 md:block">
        <span className="skill-numeral block">{String(index + 1).padStart(2, "0")}</span>
      </div>

      <div className="md:pr-4">
        <h3 className="text-[1.16rem] font-semibold leading-snug tracking-[-0.01em] text-bone">{title}</h3>
        <p className="mt-1.5 max-w-[30ch] text-[0.9rem] leading-relaxed text-silver">{blurb}</p>
      </div>

      <ul className="grid grid-cols-2 gap-x-6 gap-y-3.5 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
        {items.map((it, j) => (
          <li key={it} className="skill-item flex min-w-0 items-center gap-2.5" style={{ ["--i" as any]: j }} title={it}>
            <SkillMark label={it} />
            <span className="skill-item__name truncate text-[0.88rem] leading-tight text-bone/85">
              {LABEL_OVERRIDE[it.toLowerCase()] ?? it}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
