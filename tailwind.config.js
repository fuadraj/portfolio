/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        ink2: "rgb(var(--surface-rgb) / <alpha-value>)",
        burgundy: "rgb(var(--burgundy-rgb) / <alpha-value>)",
        deep: "rgb(var(--accent-deep-rgb) / <alpha-value>)",
        crimson: "rgb(var(--accent-rgb) / <alpha-value>)",
        silver: "rgb(var(--muted-rgb) / <alpha-value>)",
        bone: "rgb(var(--text-rgb) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-primary)"],
        brand: ["var(--font-brand)"],
        sans: ["var(--font-primary)"],
        mono: ["var(--font-primary)"],
      },
      letterSpacing: {
        tighter2: "-0.045em",
        wide2: "0.24em",
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.22, 1.35, 0.36, 1)",
        glide: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      maxWidth: {
        reading: "64ch",
      },
    },
  },
  plugins: [],
};
