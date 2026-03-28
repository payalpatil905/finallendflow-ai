import tailwindForms from '@tailwindcss/forms'
import tailwindContainerQueries from '@tailwindcss/container-queries'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "on-secondary-container": "#355382",
        "error-container": "#ffdad6",
        "tertiary-container": "#507e00",
        "on-primary-fixed": "#002112",
        "surface-tint": "#006c45",
        "error": "#ba1a1a",
        "background": "#f9f9ff",
        "primary-fixed-dim": "#74daa4",
        "on-surface": "#111c2c",
        "on-secondary": "#ffffff",
        "inverse-on-surface": "#ebf1ff",
        "primary": "#006641",
        "surface-dim": "#cfdaf1",
        "on-background": "#111c2c",
        "surface-container-high": "#dee8ff",
        "surface-container-low": "#f0f3ff",
        "outline": "#6e7a71",
        "on-surface-variant": "#3e4942",
        "inverse-primary": "#74daa4",
        "tertiary": "#3e6300",
        "on-primary-fixed-variant": "#005233",
        "surface-container-highest": "#d8e3fa",
        "primary-fixed": "#90f7bf",
        "on-tertiary-fixed": "#112000",
        "primary-container": "#008254",
        "secondary-container": "#aac7fd",
        "secondary": "#415f8f",
        "inverse-surface": "#263142",
        "surface-bright": "#f9f9ff",
        "surface": "#f9f9ff",
        "on-primary-container": "#e0ffe9",
        "on-error": "#ffffff",
        "on-tertiary-container": "#eaffc9",
        "surface-variant": "#d8e3fa",
        "on-secondary-fixed": "#001b3d",
        "on-tertiary": "#ffffff",
        "tertiary-fixed": "#b3f657",
        "surface-container-lowest": "#ffffff",
        "surface-container": "#e7eeff",
        "secondary-fixed-dim": "#aac7fd",
        "on-error-container": "#93000a",
        "on-primary": "#ffffff",
        "outline-variant": "#bdcabf",
        "tertiary-fixed-dim": "#98d93c",
        "on-tertiary-fixed-variant": "#314f00",
        "secondary-fixed": "#d6e3ff",
        "on-secondary-fixed-variant": "#284775"
      },
      fontFamily: {
        "headline": ["Plus Jakarta Sans"],
        "body": ["Inter"],
        "label": ["Inter"]
      },
      borderRadius: {"DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px"},
    },
  },
  plugins: [
    tailwindForms,
    tailwindContainerQueries,
  ],
}