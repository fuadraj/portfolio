import React from "react";

type Props = {
  text: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  as?: "h1" | "h2" | "h3" | "span" | "div";
  /** animate letters individually */
  perLetter?: boolean;
  glow?: boolean;
};

const sizeMap = {
  sm: "text-[clamp(1.55rem,3.1vw,2.5rem)] leading-[0.94]",
  md: "text-[clamp(2.2rem,5vw,4.2rem)] leading-[0.92]",
  lg: "text-[clamp(2.8rem,7.4vw,6.6rem)] leading-[0.9]",
  xl: "text-[clamp(3rem,9.4vw,8.6rem)] leading-[0.88]",
};

/**
 * Metallic, extrusion-lit display type.
 * Every glyph is its own chrome plate, so the reflection breaks letter by
 * letter exactly like a chrome wordmark. The extrusion lives on a wrapper
 * (.chrome-plate) — putting a filter on the gradient element itself makes
 * Chrome drop `background-clip: text`.
 */
export default function Chrome({
  text,
  className = "",
  size = "lg",
  as = "span",
  perLetter = true,
  glow = true,
}: Props) {
  const Tag = as as any;
  const letters = Array.from(text);
  const small = size === "sm" || size === "md";

  return (
    <Tag
      className={`font-display select-none ${sizeMap[size]} ${glow ? "chrome-glow" : ""} ${className}`}
      aria-label={text}
    >
      {perLetter ? (
        letters.map((ch, i) =>
          ch === " " ? (
            <span key={i} className="inline-block w-[0.26em]" aria-hidden="true" />
          ) : (
            <span
              key={i}
              aria-hidden="true"
              className={`chrome-plate ${small ? "plate-sm" : ""} inline-block`}
              data-text={ch}
              data-letter
            >
              <span className={`chrome ${small ? "chrome-sm" : ""}`} style={{ animationDelay: `${i * 0.24}s` }}>
                {ch}
              </span>
            </span>
          )
        )
      ) : (
        <span className={`chrome-plate ${small ? "plate-sm" : ""} inline-block`} data-text={text} data-letter>
          <span className="chrome">{text}</span>
        </span>
      )}
    </Tag>
  );
}
