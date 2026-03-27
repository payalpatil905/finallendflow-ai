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
        "on-surface-variant": "#3e4942",
        "on-primary-fixed-variant": "#005233",
        "on-primary-fixed": "#002112",
        "surface": "#f9f9ff",
        "on-error": "#ffffff",
        "secondary-fixed": "#d6e3ff",
        "secondary-fixed-dim": "#aac7fd",
        "tertiary-fixed": "#b3f657",
        "inverse-on-surface": "#ebf1ff",
        "surface-container": "#e7eeff",
        "inverse-primary": "#74daa4",
        "secondary": "#415f8f",
        "inverse-surface": "#263142",
        "surface-container-high": "#dee8ff",
        "surface-bright": "#f9f9ff",
        "outline": "#6e7a71",
        "on-tertiary-fixed-variant": "#314f00",
        "on-tertiary": "#ffffff",
        "surface-variant": "#d8e3fa",
        "on-tertiary-fixed": "#112000",
        "surface-dim": "#cfdaf1",
        "primary-fixed-dim": "#74daa4",
        "on-primary-container": "#e0ffe9",
        "on-background": "#111c2c",
        "on-secondary-fixed-variant": "#284775",
        "primary-fixed": "#90f7bf",
        "on-surface": "#111c2c",
        "error-container": "#ffdad6",
        "primary": "#006641",
        "surface-container-highest": "#d8e3fa",
        "primary-container": "#008254",
        "surface-tint": "#006c45",
        "surface-container-low": "#f0f3ff",
        "secondary-container": "#aac7fd",
        "on-secondary-container": "#355382",
        "tertiary-fixed-dim": "#98d93c",
        "background": "#f9f9ff",
        "on-tertiary-container": "#eaffc9",
        "tertiary-container": "#507e00",
        "on-primary": "#ffffff",
        "on-error-container": "#93000a",
        "error": "#ba1a1a",
        "tertiary": "#3e6300",
        "outline-variant": "#bdcabf",
        "on-secondary-fixed": "#001b3d",
        "surface-container-lowest": "#ffffff",
        "on-secondary": "#ffffff"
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