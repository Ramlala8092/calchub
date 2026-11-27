/** @type {import('tailwindcss').Config} */

// Palette entries that follow the light/dark theme.
// Light values (set in src/index.css :root) are Tailwind's own defaults, so the
// light theme looks exactly as before; html.dark swaps the channels.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
const scale = (prefix, shades) =>
  Object.fromEntries(shades.map((s) => [s, v(`${prefix}-${s}`)]));

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      boxShadow: { soft: '0 8px 30px rgba(15,23,42,.06)' },
      colors: {
        slate: scale('slate', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]),
        blue: scale('blue', [50, 200, 700, 800, 900]),
        emerald: scale('emerald', [50, 100, 200, 700, 800]),
        amber: scale('amber', [50, 100, 200, 700, 800, 900]),
        orange: scale('orange', [700]),
        rose: scale('rose', [700]),
        pink: scale('pink', [50, 700]),
      },
    },
  },
  plugins: [],
};
