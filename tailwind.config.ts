import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#0d1726",
          900: "#141e2e",
          800: "#1c2840",
          700: "#22314c",
          600: "#2d3f60",
          500: "#3d5278",
          400: "#4a6080",
          300: "#6e84a8",
          200: "#8fa3c0",
        },
        gold: {
          900: "#7a5a1a",
          800: "#9a7230",
          700: "#b58a45",
          600: "#c9a163",
          500: "#d4b07a",
          400: "#e0c496",
          300: "#ebd5b0",
          200: "#f3e3b9",
          100: "#f7edcf",
          50: "#fdf8ee",
        },
        cream: {
          900: "#c8bfaa",
          800: "#d8d0bb",
          700: "#e4dcc8",
          600: "#efe7d5",
          500: "#f3ece0",
          400: "#f7f3ea",
          300: "#faf8f3",
          200: "#fdfcf9",
        },
        background: "#22314c",
        surface: "#1c2840",
        "surface-deep": "#141e2e",
        "surface-deeper": "#0d1726",
        border: "#2d3f60",
        "border-subtle": "#1e2d45",
        accent: "#c9a163",
        "accent-light": "#d4b07a",
        text: {
          primary: "#efe7d5",
          secondary: "#6e84a8",
          muted: "#3d5278",
          gold: "#c9a163",
          champagne: "#f3e3b9",
        },
      },
      fontFamily: {
        display: ["'Cormorant Garamond'", "Georgia", "serif"],
        body: ["'Outfit'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      fontSize: {
        "display-2xl": ["clamp(64px, 8vw, 96px)", { lineHeight: "0.9", letterSpacing: "-0.02em" }],
        "display-xl": ["clamp(48px, 6vw, 80px)", { lineHeight: "0.92", letterSpacing: "-0.01em" }],
        "display-lg": ["clamp(40px, 5vw, 64px)", { lineHeight: "0.95" }],
        "display-md": ["clamp(28px, 3.5vw, 44px)", { lineHeight: "1.05" }],
        "display-sm": ["clamp(22px, 2.5vw, 32px)", { lineHeight: "1.1" }],
        "body-xl": ["18px", { lineHeight: "1.75" }],
        "body-lg": ["16px", { lineHeight: "1.8" }],
        "body-md": ["14px", { lineHeight: "1.75" }],
        "body-sm": ["13px", { lineHeight: "1.7" }],
        "label-lg": ["12px", { lineHeight: "1", letterSpacing: "0.16em" }],
        "label-md": ["11px", { lineHeight: "1", letterSpacing: "0.18em" }],
        "label-sm": ["10px", { lineHeight: "1", letterSpacing: "0.2em" }],
        "label-xs": ["9px", { lineHeight: "1", letterSpacing: "0.22em" }],
      },
      spacing: {
        section: "120px",
        "section-sm": "80px",
        "section-xs": "60px",
      },
      borderWidth: {
        "0.5": "0.5px",
      },
      animation: {
        "fade-up": "fadeUp 0.7s ease forwards",
        "fade-in": "fadeIn 0.5s ease forwards",
        "line-grow": "lineGrow 0.8s ease forwards",
        "marquee": "marquee 35s linear infinite",
        "marquee-reverse": "marqueeReverse 35s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        lineGrow: {
          "0%": { width: "0" },
          "100%": { width: "100%" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        marqueeReverse: {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      transitionTimingFunction: {
        luxury: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
