/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "lc-bg": "#1a1a1a",
        "lc-bg-2": "#262626",
        "lc-bg-3": "#2d2d2d",
        "lc-border": "#3e3e3e",
        "lc-text": "#eff2f699",
        "lc-text-strong": "#f5f5f5",
        "lc-muted": "#8a8a8a",
        "lc-yellow": "#ffa116",
        "lc-green": "#00b8a3",
        "lc-orange": "#ffb800",
        "lc-red": "#ff375f",
      },
      fontFamily: {
        sans: ['"Helvetica Neue"', "Helvetica", "Arial", "sans-serif"],
        mono: ['"SF Mono"', "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
