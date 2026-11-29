import React from "react";

export function Index({ n, label }: { n: string; label: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="section-index">{n}</span>
      <span className="h-px w-10 bg-gradient-to-r from-crimson/70 to-bone/10" />
      <span className="eyebrow">{label}</span>
    </div>
  );
}

export function SectionHead({
  n,
  label,
  title,
  note,
  align = "end",
}: {
  n: string;
  label: string;
  title: React.ReactNode;
  note?: string;
  align?: "end" | "center";
}) {
  return (
    <>
      <div data-reveal>
        <Index n={n} label={label} />
      </div>
      <div
        className={`mt-8 flex flex-col gap-7 md:flex-row md:justify-between ${
          align === "end" ? "md:items-end" : "md:items-center"
        }`}
      >
        <h2
          data-reveal
          className="max-w-[20ch] font-display text-[clamp(1.85rem,4.2vw,3.25rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-bone"
        >
          {title}
        </h2>
        {note && (
          <p data-reveal className="max-w-[38ch] text-[0.9rem] leading-[1.75] text-silver/75">
            {note}
          </p>
        )}
      </div>
    </>
  );
}
