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
        brand: {
          obsidian: "#0B0E14",
          dark: "#0F1319",
          surface: "#131922",
          surfaceRaised: "#1A222E",
          surfaceHover: "#232D3D",
          border: "rgba(255, 255, 255, 0.12)",
          borderLight: "rgba(255, 255, 255, 0.20)",
          gold: "#C5A059",
          goldHover: "#B08B44",
          goldLight: "#F4E8D1",
          goldDark: "#8C6D2B",
          blue: "#0F63BD",
          blueHover: "#0D529C",
          blueLight: "#AECFF3",
          textPrimary: "#F8FAFC",
          textSecondary: "#94A3B8",
          textMuted: "#64748B",
        },
        persian: "#003357",
        accent: "#4589BC",
        surface: "#F2EBE3",
        light: "#FFFFFF",
        expedition: {
          persian: "#003357",
          accent: "#4589BC",
          sand: "#F2EBE3",
          sky: "#B8D3EA",
          alpine: "#EFE1D4",
          gold: "#D4AF37",
          goldOchre: "#C59B27",
          earthOchre: "#8C6D3F",
          abyss: "#0B192C",
          marine: "#001F36",
        },
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.785, 0.135, 0.15, 0.86)",
      },
      fontFamily: {
        display: ["'Forma DJR Deck'", "Arial", "sans-serif"],
        serif: ["'Forma DJR Deck'", "Arial", "sans-serif"],
        sans: ["var(--font-jakarta)", "'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        heading: ["'Forma DJR Deck'", "Arial", "sans-serif"],
        body: ["var(--font-jakarta)", "'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        deck: ["'Forma DJR Deck'", "Arial", "sans-serif"],
        micro: ["var(--font-jakarta)", "'Plus Jakarta Sans'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glass: "0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.12)",
        "glass-elevated": "0 20px 48px -10px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.18)",
        "gold-glow": "0 0 25px -5px rgba(197, 160, 89, 0.35)",
        "blue-glow": "0 0 25px -5px rgba(15, 99, 189, 0.35)",
        card: "0 20px 40px -15px rgba(0, 0, 0, 0.6)",
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "30": "7.5rem",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        fadeIn: {
          from: { opacity: "0", transform: "scale(0.98)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        marquee: "marquee 70s linear infinite",
        fadeIn: "fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
