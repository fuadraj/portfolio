import React from "react";

/**
 * Three very slow light pools behind the page. Pure CSS — no JS loop, no
 * scroll listener — so it costs nothing next to the particle canvas.
 * Colours come from the theme tokens: burgundy in dark, purple + warm amber
 * in light.
 */
export default function Ambient() {
  return (
    <div className="ambient" aria-hidden="true">
      <span className="a" />
      <span className="b" />
      <span className="c" />
    </div>
  );
}
