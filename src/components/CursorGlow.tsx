import React, { useEffect, useRef } from "react";

/** A soft crimson bloom that trails the pointer — desktop only. */
export default function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    let raf = 0;

    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      el.style.opacity = "1";
    };

    const loop = () => {
      x += (tx - x) * 0.075;
      y += (ty - y) * 0.075;
      el.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", move, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[3] hidden h-[520px] w-[520px] opacity-0 transition-opacity duration-1000 mix-blend-screen lg:block"
      style={{
        background: "radial-gradient(circle at center, rgba(139,0,21,0.16), rgba(87,0,13,0.06) 42%, transparent 68%)",
      }}
    />
  );
}
