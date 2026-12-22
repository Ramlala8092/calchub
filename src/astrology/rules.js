import { dayInfo, panchangAt } from "./panchang";

// Commonly published almanac conventions; NOT checked against a primary text. Regional practice differs.
const WD = [1, 3, 4, 5];
const biz = [1, 4, 5, 8, 12, 13, 14, 17, 21, 26, 27];
const r = (label, nak, extra = {}) => ({ label, nak, wd: WD, missing: ["Lagna"], ...extra });
const strict = (more = []) => ({ asta: true, missing: ["Lagna", "Lunar month", "Family/regional customs", ...more] });
export const RULES = {
  marriage: r("Marriage", [4, 5, 10, 12, 13, 15, 17, 19, 21, 26, 27], strict(["Kundli matching"])),
  griha: r("Griha Pravesh", [4, 5, 12, 14, 17, 21, 26, 27], strict()),
  business: r("Business Opening", biz),
  vehicle: r("Vehicle Purchase", [1, 5, 7, 8, 13, 14, 15, 17, 22, 23, 24, 27], { missing: [] }),
  bhumi: r("Bhumi Pujan", [4, 5, 12, 13, 14, 15, 17, 21, 23, 26, 27], strict()),
  property: r("Property Purchase", [5, 7, 9, 10, 11, 16, 17, 20, 25, 27], { wd: [4, 5] }),
  naamkaran: r("Naamkaran", [1, 4, 5, 7, 8, 12, 13, 14, 15, 17, 21, 22, 23, 24, 26, 27], { missing: ["Child's age in days", "Family custom"] }),
  mundan: r("Mundan", [1, 5, 7, 8, 13, 14, 15, 18, 22, 23, 24, 27], strict(["Child's age"])),
  office: r("Office Opening", biz),
  registration: r("New Business Registration", biz),
  project: r("Starting a New Project", biz),
};

const overlap = (a, b) => a.start < b.end && b.start < a.end;

export function evaluate(info, win, rule) {
  const at = [panchangAt(win.start), panchangAt(win.end)];
  const all = (f) => at.every(f);
  // [name, passed, weight, mandatory]; weight ranks results, it does not measure auspiciousness
  const checks = [
    ["Nakshatra", all((p) => rule.nak.includes(p.nakNo)), 35],
    ["Tithi", all((p) => [2, 3, 5, 7, 10, 11, 13].includes(p.tithiNo % 15)), 25],
    ["Weekday", rule.wd.includes(info.wd), 15],
    ["Choghadiya", ["Amrit", "Shubh", "Labh", "Char"].includes(win.name), 15, true],
    ["Yoga (not Vyatipata/Vaidhriti)", all((p) => !["Vyatipata", "Vaidhriti"].includes(p.yoga)), 10, true],
    ["Karana (not Vishti)", all((p) => p.karana !== "Vishti"), 0, true],
    ["Not Amavasya", all((p) => p.tithiNo !== 30), 0, true],
    ["Outside Rahu Kaal", !overlap(win, info.rahu), 0, true],
    ...(rule.asta ? [["Guru/Shukra not combust", !info.asta, 0, true]] : []),
  ];
  const score = checks.reduce((s, c) => s + (c[1] ? c[2] : 0), 0);
  const blocked = checks.some((c) => c[3] && !c[1]);
  const [nakOk, tithiOk, wdOk] = checks.map((c) => c[1]);
  const status = blocked || !nakOk || !(tithiOk || wdOk) ? "Not Recommended" : tithiOk && wdOk && !rule.missing.length ? "Recommended" : "Conditional";
  return { ...win, info, p: at[0], checks, score, status };
}

export function findMuhurat(start, end, place, key) {
  const out = [];
  let days = 0;
  for (let t = Date.parse(start); t <= Date.parse(end); t += 86400000) {
    const info = dayInfo(new Date(t).toISOString().slice(0, 10), place);
    days++;
    if (!info) continue;
    const good = info.day.map((w) => evaluate(info, w, RULES[key])).filter((w) => w.status !== "Not Recommended");
    good.sort((a, b) => b.score - a.score || a.start - b.start);
    if (good[0]) out.push(good[0]);
  }
  return { days, out, rule: RULES[key] };
}