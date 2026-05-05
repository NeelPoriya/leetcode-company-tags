/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Surfaces
        "lc-bg": "#0f0f0f",
        "lc-surface": "#1a1a1a",
        "lc-surface-2": "#222222",
        "lc-surface-3": "#2b2b2b",
        "lc-border": "#2f2f2f",
        "lc-border-strong": "#3d3d3d",
        // Text
        "lc-text": "#d6d6d6",
        "lc-text-strong": "#f5f5f5",
        "lc-muted": "#8a8a8a",
        "lc-faint": "#666666",
        // Accents
        "lc-yellow": "#ffa116",
        "lc-green": "#00b8a3",
        "lc-orange": "#ffb800",
        "lc-red": "#ef4743",
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        card: "0 1px 0 rgba(255,255,255,0.02), 0 0 0 1px rgba(255,255,255,0.04)",
      },
    },
  },
  plugins: [],
};
