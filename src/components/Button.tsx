import React from "react";

type Variant = "primary" | "glass" | "ghost";

type Props = {
  children: React.ReactNode;
  href?: string;
  variant?: Variant;
  className?: string;
  onClick?: () => void;
  newTab?: boolean;
  icon?: React.ReactNode;
  ariaLabel?: string;
};

/**
 * Tactile liquid-glass button: lift on hover, compress + sink on press,
 * spring on release. Works identically for pointer and touch.
 */
export default function Button({
  children,
  href,
  variant = "glass",
  className = "",
  onClick,
  newTab,
  icon,
  ariaLabel,
}: Props) {
  const cls = `btn ${variant === "primary" ? "btn-primary" : variant === "ghost" ? "btn-ghost" : ""} ${className}`;

  const track = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
  };

  const common = {
    className: cls,
    onPointerMove: track,
    "aria-label": ariaLabel,
  };

  if (href) {
    return (
      <a
        {...common}
        href={href}
        onClick={onClick}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noreferrer noopener" : undefined}
      >
        <span className="relative z-10 flex items-center gap-2.5">
          {children}
          {icon}
        </span>
      </a>
    );
  }

  return (
    <button {...common} type="button" onClick={onClick}>
      <span className="relative z-10 flex items-center gap-2.5">
        {children}
        {icon}
      </span>
    </button>
  );
}

export const ArrowIcon = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M1 13L13 1M13 1H4.5M13 1V9.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
  </svg>
);

export const DownArrow = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M7 1v8M3.5 6L7 9.5 10.5 6M2 12.5h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
  </svg>
);

export const DownIcon = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M7 1v11M2 8l5 5 5-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
  </svg>
);
