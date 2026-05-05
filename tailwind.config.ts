import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0b0b0c",
        paper: "#f5f1ea",
        bone: "#e8e2d6",
        ash: "#9a958c",
        smoke: "#1a1a1c",
        graphite: "#2a2a2d",
        burgundy: "#5a0f1f",
        wine: "#7a1a2c",
        rouge: "#a8324a",
        pearl: "#f0e8dc",
        gilt: "#c9a96e",
        gilded: "#b8945a",
      },
      fontFamily: {
        serif: ["'Cormorant Garamond'", "'Playfair Display'", "Georgia", "serif"],
        sans: ["'Inter'", "system-ui", "-apple-system", "sans-serif"],
        mono: ["'JetBrains Mono'", "Menlo", "monospace"],
      },
      letterSpacing: {
        editorial: "0.18em",
      },
      boxShadow: {
        editorial: "0 1px 0 rgba(0,0,0,0.04), 0 24px 48px -28px rgba(0,0,0,0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
