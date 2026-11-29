import React from "react";
import { useI18n } from "../i18n";

type Props = {
  text: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl" | "hero";
  as?: "h1" | "h2" | "h3" | "span" | "div";
  perLetter?: boolean;
  glow?: boolean;
};

const sizeMap = {
  sm: "text-[clamp(1.4rem,2.6vw,2rem)] leading-[1]",
  md: "text-[clamp(1.9rem,4vw,3.1rem)] leading-[1]",
  lg: "text-[clamp(2.4rem,6vw,4.6rem)] leading-[0.98]",
  xl: "text-[clamp(2.9rem,7.6vw,6rem)] leading-[0.96]",
  hero: "text-[clamp(3.1rem,9.2vw,7.6rem)] leading-[0.94]",
};

/**
 * Metallic display type. The extrusion lives on the wrapper (.chrome-plate)
 * because a filter on the gradient element itself makes Chrome drop
 * `background-clip: text`.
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
  const { lang } = useI18n();
  // Bengali needs its conjuncts intact — never split it per glyph.
  const split = perLetter && lang !== "bn";
  const letters = Array.from(text);
  const small = size === "sm" || size === "md";

  return (
    <Tag
      className={`font-display select-none ${sizeMap[size]} ${glow ? "chrome-glow" : ""} ${className}`}
      aria-label={text}
    >
      {split ? (
        letters.map((ch, i) =>
          ch === " " ? (
            <span key={i} className="inline-block w-[0.24em]" aria-hidden="true" />
          ) : (
            <span
              key={i}
              aria-hidden="true"
              className={`chrome-plate ${small ? "plate-sm" : ""} inline-block`}
              data-text={ch}
              data-letter
            >
              <span className="chrome" style={{ animationDelay: `${i * 0.3}s` }}>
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
