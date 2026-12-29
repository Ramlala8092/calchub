export const categories = ["New Year", "Wedding", "Birthday", "Anniversary", "Engagement", "Festival", "Baby Shower", "Housewarming", "Naming Ceremony", "Retirement", "Congratulations", "Other Celebrations"];

const full = ["photo", "name", "title", "message", "date", "time", "venue", "extra"];
const wish = ["photo", "name", "title", "message", "extra"];
const make = (category, name, title, message, bg, accent, ink, effect, shape, border, font = "Georgia, serif", fields = full) =>
  ({ id: name, category, name, title, message, bg, accent, ink, effect, shape, border, font, fields });

export const templates = [
  make("New Year", "Midnight Fireworks", "Happy New Year", "Wishing you a bright and joyful year", ["#020617", "#1e1b4b"], "#fbbf24", "#ffffff", "fireworks", "circle", "none", "system-ui, sans-serif", wish),
  make("Wedding", "Royal Indian Wedding", "Wedding Invitation", "Together with our families, we invite you", ["#4a0418", "#881337"], "#fcd34d", "#fff7ed", "petals", "arch", "double"),
  make("Birthday", "Balloon Party", "Birthday Party", "Come celebrate with cake and fun", ["#e0f2fe", "#fef9c3"], "#2563eb", "#0f172a", "balloons", "circle", "none", "Trebuchet MS, sans-serif"),
  make("Anniversary", "Golden Anniversary", "Our Anniversary", "Celebrating years of love", ["#1c1917", "#44403c"], "#eab308", "#fefce8", "sparkle", "rect", "corners"),
  make("Engagement", "Romantic Rings", "We're Engaged", "Join us as we exchange rings", ["#fff1f2", "#fecdd3"], "#be123c", "#4c0519", "hearts", "arch", "corners", "cursive"),
  make("Festival", "Diwali Lights", "Festival Celebration", "Celebrate the festival of lights with us", ["#2e1065", "#7c2d12"], "#fb923c", "#fffbeb", "lamps", "circle", "double"),
  make("Baby Shower", "Little Clouds", "Baby Shower", "A little one is on the way", ["#ecfeff", "#fae8ff"], "#0d9488", "#134e4a", "bubbles", "circle", "none", "Trebuchet MS, sans-serif"),
  make("Housewarming", "New Doorway", "Griha Pravesh", "Please bless our new home", ["#064e3b", "#065f46"], "#fde68a", "#f0fdf4", "rays", "arch", "double"),
  make("Naming Ceremony", "Starry Cradle", "Naming Ceremony", "Join us to name our little star", ["#172554", "#1d4ed8"], "#bae6fd", "#ffffff", "stars", "circle", "corners"),
  make("Retirement", "Calm Horizon", "Happy Retirement", "Here's to the journey ahead", ["#f8fafc", "#cbd5e1"], "#1d4ed8", "#0f172a", "waves", "rect", "none"),
  make("Congratulations", "Confetti Cheer", "Congratulations", "You did it! So proud of you", ["#ffffff", "#dbeafe"], "#059669", "#111827", "confetti", "rect", "double", "system-ui, sans-serif", wish),
  make("Other Celebrations", "Blue Celebration", "You're Invited", "Join us for a special day", ["#000000", "#1e3a8a"], "#34d399", "#ffffff", "confetti", "rect", "corners", "system-ui, sans-serif"),
];

// Original note patterns (semitones above A3), synthesised in the browser.
const tune = (name, category, bpm, wave, notes) => ({ type: "tune", name, category, bpm, wave, notes });
export const tunes = [
  tune("Soft Moonlight", "Romantic", 72, "sine", [3, 10, 15, 19, 17, 15, 12, 10]),
  tune("Sacred Steps", "Wedding", 90, "triangle", [5, 12, 17, 14, 12, 17, 19, 17]),
  tune("Candle Bounce", "Birthday", 132, "triangle", [3, 7, 10, 15, 10, 7, 12, 8]),
  tune("High Spirits", "Celebration", 140, "square", [0, 7, 12, 7, 4, 12, 16, 12]),
  tune("Courtyard", "Traditional", 96, "triangle", [2, 3, 7, 9, 10, 9, 7, 3]),
  tune("Still Water", "Instrumental", 66, "sine", [0, 7, 14, 16, 14, 7, 9, 4]),
  tune("Lantern Dance", "Festive", 120, "triangle", [7, 9, 12, 14, 16, 14, 12, 9]),
];