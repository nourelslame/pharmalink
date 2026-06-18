/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--primary)",
        "primary-lit": "var(--primary-lit)",
        accent: "var(--accent)",
        surface: "var(--surface)",
        "surface-alt": "var(--surface-alt)",
        "dark-base": "var(--dark-base)",
        "dark-card": "var(--dark-card)",
        "dark-border": "var(--dark-border)",
        "text-primary": "var(--text-primary)",
        "text-muted": "var(--text-muted)",
        danger: "var(--danger)",
        warning: "var(--warning)",
      },
      fontFamily: {
        sans: ["Inter", "Cairo", "sans-serif"],
      },
    },
  },
  plugins: [],
}
