/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#050505",
        ink2: "#0A0A0A",
        burgundy: "#160509",
        deep: "#57000D",
        crimson: "#8B0015",
        silver: "#C0C0C0",
        bone: "#F5F5F5",
      },
      fontFamily: {
        display: ['"Archivo Black"', "Impact", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tighter2: "-0.055em",
        wide2: "0.28em",
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.22, 1.4, 0.36, 1)",
        glide: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
