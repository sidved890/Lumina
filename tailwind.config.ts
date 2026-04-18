import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        panel: "var(--panel)",
        panelStrong: "var(--panel-strong)",
        line: "var(--line)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        accentSoft: "var(--accent-soft)",
        success: "var(--success)",
        warning: "var(--warning)",
        danger: "var(--danger)"
      },
      boxShadow: {
        halo: "0 20px 70px color-mix(in oklab, var(--accent) 15%, transparent)",
        soft: "0 14px 40px rgba(19, 24, 31, 0.08)"
      },
      borderRadius: {
        xl2: "1.75rem"
      },
      backgroundImage: {
        "mesh-glow":
          "radial-gradient(circle at top left, color-mix(in oklab, var(--accent) 32%, transparent) 0, transparent 34%), radial-gradient(circle at 80% 20%, color-mix(in oklab, var(--ink) 12%, transparent) 0, transparent 24%), linear-gradient(160deg, color-mix(in oklab, var(--canvas) 92%, white) 0%, var(--canvas) 44%, color-mix(in oklab, var(--panel) 90%, white) 100%)"
      }
    }
  },
  plugins: []
};

export default config;
