import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./device";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/**
 * Runs a GSAP setup scoped to `ref`, cleaned up on unmount.
 * Under `prefers-reduced-motion` the setup is skipped and elements are
 * left in their natural, visible state.
 */
export function useMotion(
  setup: (ctx: { root: HTMLElement }) => void,
  deps: any[] = []
) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) {
      return;
    }
    if (prefersReducedMotion()) {
      root.querySelectorAll<HTMLElement>("[data-anim]").forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
        el.style.filter = "none";
      });
      return;
    }
    const ctx = gsap.context(() => setup({ root }), root);
    ScrollTrigger.refresh();
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}

export const EASE = "power3.out";
export const EASE_SOFT = "expo.out";
