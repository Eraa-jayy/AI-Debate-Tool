import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-google-sans)",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      colors: {
        primary: {
          DEFAULT: "#1a2238",
          light: "#9daaf2",
          dark: "#111729",
        },
        accent: {
          DEFAULT: "#ff6a3d",
          hover: "#e85a30",
          light: "#ff8a65",
        },
        highlight: {
          DEFAULT: "#f4db7d",
          light: "#f7e8a8",
          dark: "#e0c55a",
        },
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "dot-bounce": {
          "0%, 80%, 100%": { transform: "scale(0)" },
          "40%": { transform: "scale(1)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.3s ease-out",
        "dot-bounce": "dot-bounce 1.4s infinite ease-in-out both",
      },
    },
  },
  plugins: [],
};

export default config;
