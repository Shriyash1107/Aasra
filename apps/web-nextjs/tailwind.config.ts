import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0b1220",
        card: "#111a2e",
        border: "rgba(255,255,255,0.08)",
        text: "#e8eefc",
        muted: "#a8b3d6",
        primary: "#4f7cff",
        danger: "#ff5c7a",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.35)",
      },
    },
  },
  plugins: [],
};

export default config;

