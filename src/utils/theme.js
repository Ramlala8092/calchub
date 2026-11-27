// Light / dark theme helpers. The preference is stored in localStorage under
// "calchub-theme" ("light" | "dark"). index.html applies it before first paint.
const KEY = "calchub-theme";

export function getInitialTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch (e) {
    /* storage blocked – fall through */
  }
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

export function applyTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#0b1220" : "#2563eb");
  try {
    localStorage.setItem(KEY, theme);
  } catch (e) {
    /* ignore */
  }
}
