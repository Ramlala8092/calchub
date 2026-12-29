import React, { useMemo, useRef, useState } from "react";
import { Download, MessageCircle } from "lucide-react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import * as Astronomy from "astronomy-engine";
import ToolShell, { Card, SelectField, Tabs, PrimaryButton, SmallButton, CopyButton, Note, inputClass } from "../components/ToolShell";

/* ───────────── Janam Kundli engine (sidereal, Lahiri, whole-sign houses) ───────────── */
const D2R = Math.PI / 180;
const norm = (d) => ((d % 360) + 360) % 360;
const norm180 = (d) => { const x = norm(d); return x > 180 ? x - 360 : x; };

const jdFromLocal = (y, mo, d, h, mi, tz) =>
  (Date.UTC(y, mo - 1, d, h, mi) - tz * 3600000) / 86400000 + 2440587.5;

// Standish (JPL) mean elements 1800-2050: [value, rate per century]
// order: a (AU), e, I, L, longitude of perihelion, longitude of node (degrees)
const EL = {
  mercury: [[0.38709927, 0.00000037], [0.20563593, 0.00001906], [7.00497902, -0.00594749], [252.2503235, 149472.67411175], [77.45779628, 0.16047689], [48.33076593, -0.12534081]],
  venus: [[0.72333566, 0.0000039], [0.00677672, -0.00004107], [3.39467605, -0.0007889], [181.9790995, 58517.81538729], [131.60246718, 0.00268329], [76.67984255, -0.27769418]],
  earth: [[1.00000261, 0.00000562], [0.01671123, -0.00004392], [-0.00001531, -0.01294668], [100.46457166, 35999.37244981], [102.93768193, 0.32327364], [0, 0]],
  mars: [[1.52371034, 0.00001847], [0.0933941, 0.00007882], [1.84969142, -0.00813131], [-4.55343205, 19140.30268499], [-23.94362959, 0.44441088], [49.55953891, -0.29257343]],
  jupiter: [[5.202887, -0.00011607], [0.04838624, -0.00013253], [1.30439695, -0.00183714], [34.39644051, 3034.74612775], [14.72847983, 0.21252668], [100.47390909, 0.20469106]],
  saturn: [[9.53667594, -0.0012506], [0.05386179, -0.00050991], [2.48599187, 0.00193609], [49.95424423, 1222.49362201], [92.59887831, -0.41897216], [113.66242448, -0.28867794]],
};

function helio(key, T) {
  const [a, e, I, L, wb, Om] = EL[key].map(([v, r]) => v + r * T);
  const w = (wb - Om) * D2R, O = Om * D2R, i = I * D2R;
  let M = norm180(L - wb) * D2R;
  let E = M + e * Math.sin(M);
  for (let k = 0; k < 8; k++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xv = a * (Math.cos(E) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(i), si = Math.sin(i);
  return [
    (cw * cO - sw * sO * ci) * xv + (-sw * cO - cw * sO * ci) * yv,
    (cw * sO + sw * cO * ci) * xv + (-sw * sO + cw * cO * ci) * yv,
    sw * si * xv + cw * si * yv,
  ];
}

const prec = (T) => 1.396971 * T + 0.000309 * T * T; // general precession since J2000, degrees
const ayanamsaAt = (jd) => { const T = (jd - 2451545) / 36525; return 23.85306 + prec(T); }; // Lahiri

function geoLonTropical(key, T) {
  const E = helio("earth", T);
  if (key === "sun") return norm((Math.atan2(-E[1], -E[0]) / D2R) + prec(T));
  const P = helio(key, T);
  return norm((Math.atan2(P[1] - E[1], P[0] - E[0]) / D2R) + prec(T));
}

function moonTropical(jd) {
  const T = (jd - 2451545) / 36525;
  const Lp = 218.3164477 + 481267.88123421 * T;
  const D = (297.8501921 + 445267.1114034 * T) * D2R;
  const M = (357.5291092 + 35999.0502909 * T) * D2R;
  const Mp = (134.9633964 + 477198.8675055 * T) * D2R;
  const F = (93.272095 + 483202.0175233 * T) * D2R;
  const E = 1 - 0.002516 * T, s = Math.sin;
  return norm(Lp +
    6.288774 * s(Mp) + 1.274027 * s(2 * D - Mp) + 0.658314 * s(2 * D) + 0.213618 * s(2 * Mp) -
    0.185116 * E * s(M) - 0.114332 * s(2 * F) + 0.058793 * s(2 * D - 2 * Mp) +
    0.057066 * E * s(2 * D - M - Mp) + 0.053322 * s(2 * D + Mp) + 0.045758 * E * s(2 * D - M) -
    0.040923 * E * s(M - Mp) - 0.03472 * s(D) - 0.030383 * E * s(M + Mp) + 0.015327 * s(2 * D - 2 * F) -
    0.012528 * s(Mp + 2 * F) + 0.01098 * s(Mp - 2 * F));
}

const meanNode = (jd) => { const T = (jd - 2451545) / 36525; return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441); };

// ids: 0 Sun 1 Moon 2 Mars 3 Mercury 4 Jupiter 5 Venus 6 Saturn 7 Rahu 8 Ketu
const KEYS = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"];
function tropicalPlanets(jd) {
  const T = (jd - 2451545) / 36525;
  const out = KEYS.map((k) => (k === "moon" ? moonTropical(jd) : geoLonTropical(k, T)));
  const rahu = meanNode(jd);
  out.push(rahu, norm(rahu + 180));
  return out;
}
function siderealPlanets(jd) {
  const ay = ayanamsaAt(jd);
  const now = tropicalPlanets(jd);
  const before = tropicalPlanets(jd - 0.5), after = tropicalPlanets(jd + 0.5);
  return now.map((t, i) => ({
    lon: norm(t - ay),
    retro: i === 7 || i === 8 ? true : i === 0 || i === 1 ? false : norm180(after[i] - before[i]) < 0,
  }));
}

function ascendantSidereal(jd, lat, lonEast) {
  const T = (jd - 2451545) / 36525;
  const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T - (T * T * T) / 38710000;
  const th = norm(gmst + lonEast) * D2R;
  const eps = (23.439291 - 0.0130042 * T) * D2R;
  const ph = lat * D2R;
  const asc = Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(eps) + Math.tan(ph) * Math.sin(eps))) / D2R;
  return norm(norm(asc) - ayanamsaAt(jd));
}


/* ───────────── Reference tables ───────────── */
const SIGN = [
  ["Mesha (Aries)", "मेष"], ["Vrishabha (Taurus)", "वृषभ"], ["Mithuna (Gemini)", "मिथुन"], ["Karka (Cancer)", "कर्क"],
  ["Simha (Leo)", "सिंह"], ["Kanya (Virgo)", "कन्या"], ["Tula (Libra)", "तुला"], ["Vrishchika (Scorpio)", "वृश्चिक"],
  ["Dhanu (Sagittarius)", "धनु"], ["Makara (Capricorn)", "मकर"], ["Kumbha (Aquarius)", "कुंभ"], ["Meena (Pisces)", "मीन"],
];
const SIGN_LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
// en, hi, chart abbreviation en, chart abbreviation hi
const PL = [
  ["Sun", "सूर्य", "Su", "सू"], ["Moon", "चंद्र", "Mo", "चं"], ["Mars", "मंगल", "Ma", "मं"],
  ["Mercury", "बुध", "Me", "बु"], ["Jupiter", "गुरु", "Ju", "गु"], ["Venus", "शुक्र", "Ve", "शु"],
  ["Saturn", "शनि", "Sa", "श"], ["Rahu", "राहु", "Ra", "रा"], ["Ketu", "केतु", "Ke", "के"],
];
const NAKN = [
  ["Ashwini", "अश्विनी"], ["Bharani", "भरणी"], ["Krittika", "कृत्तिका"], ["Rohini", "रोहिणी"], ["Mrigashira", "मृगशिरा"], ["Ardra", "आर्द्रा"],
  ["Punarvasu", "पुनर्वसु"], ["Pushya", "पुष्य"], ["Ashlesha", "आश्लेषा"], ["Magha", "मघा"], ["Purva Phalguni", "पूर्वा फाल्गुनी"],
  ["Uttara Phalguni", "उत्तरा फाल्गुनी"], ["Hasta", "हस्त"], ["Chitra", "चित्रा"], ["Swati", "स्वाति"], ["Vishakha", "विशाखा"],
  ["Anuradha", "अनुराधा"], ["Jyeshtha", "ज्येष्ठा"], ["Mula", "मूल"], ["Purva Ashadha", "पूर्वाषाढ़ा"], ["Uttara Ashadha", "उत्तराषाढ़ा"],
  ["Shravana", "श्रवण"], ["Dhanishta", "धनिष्ठा"], ["Shatabhisha", "शतभिषा"], ["Purva Bhadrapada", "पूर्वा भाद्रपद"],
  ["Uttara Bhadrapada", "उत्तरा भाद्रपद"], ["Revati", "रेवती"],
];
const TITHI = [
  ["Pratipada", "प्रतिपदा"], ["Dwitiya", "द्वितीया"], ["Tritiya", "तृतीया"], ["Chaturthi", "चतुर्थी"], ["Panchami", "पंचमी"],
  ["Shashthi", "षष्ठी"], ["Saptami", "सप्तमी"], ["Ashtami", "अष्टमी"], ["Navami", "नवमी"], ["Dashami", "दशमी"],
  ["Ekadashi", "एकादशी"], ["Dwadashi", "द्वादशी"], ["Trayodashi", "त्रयोदशी"], ["Chaturdashi", "चतुर्दशी"],
];
const YOGA = [
  ["Vishkambha", "विष्कम्भ"], ["Priti", "प्रीति"], ["Ayushman", "आयुष्मान"], ["Saubhagya", "सौभाग्य"], ["Shobhana", "शोभन"],
  ["Atiganda", "अतिगण्ड"], ["Sukarma", "सुकर्मा"], ["Dhriti", "धृति"], ["Shula", "शूल"], ["Ganda", "गण्ड"], ["Vriddhi", "वृद्धि"],
  ["Dhruva", "ध्रुव"], ["Vyaghata", "व्याघात"], ["Harshana", "हर्षण"], ["Vajra", "वज्र"], ["Siddhi", "सिद्धि"], ["Vyatipata", "व्यतीपात"],
  ["Variyana", "वरीयान"], ["Parigha", "परिघ"], ["Shiva", "शिव"], ["Siddha", "सिद्ध"], ["Sadhya", "साध्य"], ["Shubha", "शुभ"],
  ["Shukla", "शुक्ल"], ["Brahma", "ब्रह्म"], ["Indra", "इन्द्र"], ["Vaidhriti", "वैधृति"],
];
const KARANA_MOVABLE = [["Bava", "बव"], ["Balava", "बालव"], ["Kaulava", "कौलव"], ["Taitila", "तैतिल"], ["Gara", "गर"], ["Vanija", "वणिज"], ["Vishti (Bhadra)", "विष्टि (भद्रा)"]];
const KARANA_FIXED = { 0: ["Kimstughna", "किंस्तुघ्न"], 57: ["Shakuni", "शकुनि"], 58: ["Chatushpada", "चतुष्पाद"], 59: ["Naga", "नाग"] };
const VARA = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];

const DASHA_ORDER = [8, 5, 0, 1, 2, 7, 4, 6, 3]; // Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury
const DASHA_YEARS = { 8: 7, 5: 20, 0: 6, 1: 10, 2: 7, 7: 18, 4: 16, 6: 19, 3: 17 };
const YEAR_MS = 365.25 * 86400000;

const EXALT = { 0: 0, 1: 1, 2: 9, 3: 5, 4: 3, 5: 11, 6: 6 };
const DEBIL = { 0: 6, 1: 7, 2: 3, 3: 11, 4: 9, 5: 5, 6: 0 };
const OWN = { 0: [4], 1: [3], 2: [0, 7], 3: [2, 5], 4: [8, 11], 5: [1, 6], 6: [9, 10] };
const MANGLIK_HOUSES = [1, 2, 4, 7, 8, 12];

// name, latitude, longitude (east), UTC offset
const CITIES = [
  ["Agartala", 23.83, 91.28, 5.5], ["Agra", 27.18, 78.01, 5.5], ["Ahmedabad", 23.02, 72.57, 5.5], ["Ajmer", 26.45, 74.64, 5.5],
  ["Aligarh", 27.88, 78.08, 5.5], ["Allahabad (Prayagraj)", 25.44, 81.85, 5.5], ["Ambala", 30.38, 76.78, 5.5], ["Amritsar", 31.63, 74.87, 5.5],
  ["Arrah", 25.56, 84.67, 5.5], ["Aurangabad", 19.88, 75.34, 5.5], ["Ayodhya", 26.8, 82.2, 5.5], ["Bareilly", 28.35, 79.43, 5.5],
  ["Begusarai", 25.42, 86.13, 5.5], ["Belagavi", 15.85, 74.5, 5.5], ["Bengaluru", 12.97, 77.59, 5.5], ["Bhagalpur", 25.24, 86.97, 5.5],
  ["Bhopal", 23.26, 77.41, 5.5], ["Bhubaneswar", 20.3, 85.82, 5.5], ["Bikaner", 28.02, 73.31, 5.5], ["Bilaspur", 22.08, 82.15, 5.5],
  ["Bokaro", 23.67, 86.15, 5.5], ["Chandigarh", 30.73, 76.78, 5.5], ["Chennai", 13.08, 80.27, 5.5], ["Coimbatore", 11.02, 76.96, 5.5],
  ["Cuttack", 20.46, 85.88, 5.5], ["Darbhanga", 26.15, 85.9, 5.5], ["Dehradun", 30.32, 78.03, 5.5], ["Delhi", 28.61, 77.21, 5.5],
  ["Dhanbad", 23.8, 86.43, 5.5], ["Dibrugarh", 27.48, 94.91, 5.5], ["Durgapur", 23.55, 87.32, 5.5], ["Faridabad", 28.41, 77.31, 5.5],
  ["Gangtok", 27.34, 88.61, 5.5], ["Gaya", 24.8, 85.0, 5.5], ["Ghaziabad", 28.67, 77.45, 5.5], ["Gorakhpur", 26.76, 83.37, 5.5],
  ["Guntur", 16.31, 80.44, 5.5], ["Gurugram", 28.46, 77.03, 5.5], ["Guwahati", 26.14, 91.74, 5.5], ["Gwalior", 26.22, 78.18, 5.5],
  ["Haridwar", 29.95, 78.16, 5.5], ["Hubballi", 15.36, 75.12, 5.5], ["Hyderabad", 17.39, 78.49, 5.5], ["Imphal", 24.82, 93.94, 5.5],
  ["Indore", 22.72, 75.86, 5.5], ["Itanagar", 27.08, 93.61, 5.5], ["Jabalpur", 23.18, 79.99, 5.5], ["Jaipur", 26.91, 75.79, 5.5],
  ["Jalandhar", 31.33, 75.58, 5.5], ["Jammu", 32.73, 74.86, 5.5], ["Jamshedpur", 22.8, 86.2, 5.5], ["Jhansi", 25.45, 78.57, 5.5],
  ["Jodhpur", 26.24, 73.02, 5.5], ["Kalaburagi", 17.33, 76.83, 5.5], ["Kanpur", 26.45, 80.35, 5.5], ["Karnal", 29.69, 76.99, 5.5],
  ["Katihar", 25.54, 87.57, 5.5], ["Kochi", 9.93, 76.27, 5.5], ["Kohima", 25.67, 94.11, 5.5], ["Kolhapur", 16.7, 74.24, 5.5],
  ["Kolkata", 22.57, 88.36, 5.5], ["Kota", 25.18, 75.84, 5.5], ["Kozhikode", 11.26, 75.78, 5.5], ["Lucknow", 26.85, 80.95, 5.5],
  ["Ludhiana", 30.9, 75.86, 5.5], ["Madurai", 9.92, 78.12, 5.5], ["Mangaluru", 12.91, 74.86, 5.5], ["Mathura", 27.49, 77.67, 5.5],
  ["Meerut", 28.98, 77.71, 5.5], ["Moradabad", 28.84, 78.78, 5.5], ["Mumbai", 19.08, 72.88, 5.5], ["Muzaffarpur", 26.12, 85.39, 5.5],
  ["Mysuru", 12.3, 76.64, 5.5], ["Nagpur", 21.15, 79.09, 5.5], ["Nanded", 19.15, 77.32, 5.5], ["Nashik", 19.99, 73.79, 5.5],
  ["Nellore", 14.44, 79.99, 5.5], ["Noida", 28.54, 77.39, 5.5], ["Panaji", 15.49, 73.83, 5.5], ["Panipat", 29.39, 76.97, 5.5],
  ["Patna", 25.59, 85.14, 5.5], ["Pondicherry", 11.93, 79.83, 5.5], ["Port Blair", 11.62, 92.73, 5.5], ["Pune", 18.52, 73.86, 5.5],
  ["Purnia", 25.78, 87.47, 5.5], ["Raipur", 21.25, 81.63, 5.5], ["Rajkot", 22.3, 70.8, 5.5], ["Ranchi", 23.34, 85.31, 5.5],
  ["Rohtak", 28.9, 76.61, 5.5], ["Rourkela", 22.26, 84.85, 5.5], ["Sagar", 23.84, 78.74, 5.5], ["Saharanpur", 29.96, 77.55, 5.5],
  ["Salem", 11.66, 78.15, 5.5], ["Shillong", 25.58, 91.89, 5.5], ["Shimla", 31.1, 77.17, 5.5], ["Siliguri", 26.73, 88.4, 5.5],
  ["Silchar", 24.83, 92.78, 5.5], ["Solapur", 17.66, 75.91, 5.5], ["Srinagar", 34.08, 74.8, 5.5], ["Surat", 21.17, 72.83, 5.5],
  ["Thane", 19.22, 72.98, 5.5], ["Thiruvananthapuram", 8.52, 76.94, 5.5], ["Thrissur", 10.53, 76.21, 5.5], ["Tiruchirappalli", 10.79, 78.69, 5.5],
  ["Tirupati", 13.63, 79.42, 5.5], ["Udaipur", 24.59, 73.71, 5.5], ["Ujjain", 23.18, 75.78, 5.5], ["Vadodara", 22.31, 73.18, 5.5],
  ["Varanasi", 25.32, 82.97, 5.5], ["Vijayawada", 16.51, 80.65, 5.5], ["Visakhapatnam", 17.69, 83.22, 5.5], ["Warangal", 17.97, 79.59, 5.5],
  ["Kathmandu, Nepal", 27.72, 85.32, 5.75], ["Dhaka, Bangladesh", 23.81, 90.41, 6], ["Karachi, Pakistan", 24.86, 67.01, 5],
  ["Lahore, Pakistan", 31.55, 74.34, 5], ["Colombo, Sri Lanka", 6.93, 79.86, 5.5], ["Dubai, UAE", 25.2, 55.27, 4],
  ["Singapore", 1.35, 103.82, 8], ["London, UK", 51.51, -0.13, 0], ["New York, USA", 40.71, -74.01, -5],
  ["Chicago, USA", 41.88, -87.63, -6], ["Houston, USA", 29.76, -95.37, -6], ["Los Angeles, USA", 34.05, -118.24, -8],
  ["San Francisco, USA", 37.77, -122.42, -8], ["Toronto, Canada", 43.65, -79.38, -5], ["Sydney, Australia", -33.87, 151.21, 10],
];

/* ───────────── Helpers ───────────── */
const navSign = (lon) => {
  const s = Math.floor(lon / 30), k = Math.floor((lon % 30) / (30 / 9));
  return ([0, 9, 6, 3][s % 4] + k) % 12;
};
const nakOf = (lon) => {
  const span = 360 / 27;
  const nak = Math.floor(lon / span);
  return { nak, pada: Math.floor((lon - nak * span) / (span / 4)) + 1 };
};
const dms = (x) => {
  const d = Math.floor(x), m = Math.floor((x - d) * 60);
  return `${d}°${String(m).padStart(2, "0")}′`;
};
const fmtDate = (ms, tz) => {
  const d = new Date(ms + tz * 3600000);
  return `${String(d.getUTCDate()).padStart(2, "0")}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${d.getUTCFullYear()}`;
};

function vimshottari(moonLon, birthMs) {
  const span = 360 / 27;
  const nak = Math.floor(moonLon / span);
  const frac = (moonLon - nak * span) / span;
  const startIdx = nak % 9;
  const first = DASHA_ORDER[startIdx];
  let t = birthMs - frac * DASHA_YEARS[first] * YEAR_MS;
  const list = [];
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_ORDER[(startIdx + i) % 9];
    const years = DASHA_YEARS[lord];
    const fullStart = t, fullEnd = t + years * YEAR_MS;
    list.push({ lord, years, fullStart, fullEnd, start: Math.max(fullStart, birthMs), end: fullEnd });
    t = fullEnd;
  }
  return { list, frac, firstLord: first, balanceYears: (1 - frac) * DASHA_YEARS[first] };
}
function antardashas(md) {
  const idx = DASHA_ORDER.indexOf(md.lord);
  let t = md.fullStart;
  const rows = [];
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_ORDER[(idx + i) % 9];
    const len = (md.years * DASHA_YEARS[lord] / 120) * YEAR_MS;
    rows.push({ lord, start: Math.max(t, md.start), end: t + len });
    t += len;
  }
  return rows.filter((r) => r.end > md.start);
}

function buildKundli(f, nowMs = Date.now()) {
  const [y, m, d] = (f.date || "").split("-").map(Number);
  const [h, mi] = (f.time || "").split(":").map(Number);
  const tz = parseFloat(f.tz), lat = parseFloat(f.lat), lon = parseFloat(f.lon);
  if (!y || !m || !d || [h, mi, tz, lat, lon].some(Number.isNaN) || y < 1900 || y > 2100 || Math.abs(lat) > 66 || Math.abs(lon) > 180) return null;

  const jd = jdFromLocal(y, m, d, h, mi, tz);
  const sp = siderealPlanets(jd);
  const lagLon = ascendantSidereal(jd, lat, lon);
  const lagSign = Math.floor(lagLon / 30);
  const lagN = nakOf(lagLon);

  const planets = sp.map((p, i) => {
    const sign = Math.floor(p.lon / 30);
    const nk = nakOf(p.lon);
    let status = "";
    if (i <= 6) status = EXALT[i] === sign ? "exalted" : DEBIL[i] === sign ? "debilitated" : OWN[i].includes(sign) ? "own" : "";
    return { id: i, lon: p.lon, retro: p.retro, sign, deg: p.lon % 30, nak: nk.nak, pada: nk.pada, house: ((sign - lagSign + 12) % 12) + 1, nav: navSign(p.lon), status };
  });
  const sun = planets[0], moon = planets[1], mars = planets[2];

  // Panchang
  const elong = (((moon.lon - sun.lon) % 360) + 360) % 360;
  const tIdx = Math.floor(elong / 12);
  const kIdx = Math.floor(elong / 6);
  const karana = KARANA_FIXED[kIdx] ? KARANA_FIXED[kIdx] : KARANA_MOVABLE[(kIdx - 1) % 7];
  const yogaIdx = Math.floor((((sun.lon + moon.lon) % 360) / 360) * 27);
  const panchang = {
    shukla: tIdx < 15,
    tithiNo: (tIdx % 15) + 1,
    tithi: (tIdx % 15) === 14 ? (tIdx < 15 ? ["Purnima", "पूर्णिमा"] : ["Amavasya", "अमावस्या"]) : TITHI[tIdx % 15],
    yoga: YOGA[yogaIdx],
    karana,
    vara: VARA[new Date(Date.UTC(y, m - 1, d)).getUTCDay()],
  };

  // chart placements by sign
  const byD1 = Array.from({ length: 12 }, () => []);
  const byNav = Array.from({ length: 12 }, () => []);
  planets.forEach((p) => { byD1[p.sign].push(p.id); byNav[p.nav].push(p.id); });
  const navLag = navSign(lagLon);
  const charts = {
    lagna: { ref: lagSign, place: byD1, asc: lagSign },
    moon: { ref: moon.sign, place: byD1, asc: null },
    nav: { ref: navLag, place: byNav, asc: navLag },
  };

  // Dasha
  const birthMs = Date.UTC(y, m - 1, d, h, mi) - tz * 3600000;
  const dasha = vimshottari(moon.lon, birthMs);
  const current = dasha.list.find((x) => nowMs >= x.start && nowMs < x.end) || null;
  const antar = current ? antardashas(current) : [];

  // Doshas
  const marsFromMoon = ((mars.sign - moon.sign + 12) % 12) + 1;
  const manglik = {
    fromLagna: MANGLIK_HOUSES.includes(mars.house), houseLagna: mars.house,
    fromMoon: MANGLIK_HOUSES.includes(marsFromMoon), houseMoon: marsFromMoon,
  };
  const satNow = siderealPlanets(nowMs / 86400000 + 2440587.5)[6];
  const satSign = Math.floor(satNow.lon / 30);
  const diff = (satSign - moon.sign + 12) % 12;
  const sade = { satSign, phase: diff === 11 ? "rising" : diff === 0 ? "peak" : diff === 1 ? "setting" : diff === 3 || diff === 7 ? "dhaiya" : "none" };

  return {
    jd, tz, lat, lon, y, m, d, h, mi, birthMs, ayanamsa: ayanamsaAt(jd),
    lagna: { lon: lagLon, sign: lagSign, deg: lagLon % 30, nak: lagN.nak, pada: lagN.pada },
    planets, panchang, charts, dasha, current, antar, manglik, sade,
    nakLord: DASHA_ORDER[moon.nak % 9],
    nearLagna: lagLon % 30 < 1 || lagLon % 30 > 29,
    nearMoon: (moon.lon % (360 / 108)) < 0.15 || (moon.lon % (360 / 108)) > 360 / 108 - 0.15,
  };
}

// chart geometry (400 x 400)
const NORTH_TEXT = [[200, 92], [100, 36], [38, 100], [95, 200], [38, 300], [100, 366], [200, 312], [300, 366], [362, 300], [305, 200], [362, 100], [300, 36]];
const NORTH_NUM = [[200, 182], [100, 78], [70, 100], [168, 200], [70, 300], [100, 324], [200, 224], [300, 324], [330, 300], [235, 200], [330, 100], [300, 78]];
const SOUTH_POS = { 11: [0, 0], 0: [0, 1], 1: [0, 2], 2: [0, 3], 3: [1, 3], 4: [2, 3], 5: [3, 3], 6: [3, 2], 7: [3, 1], 8: [3, 0], 9: [2, 0], 10: [1, 0] };

/* ───────────── Text (English / Hindi) ───────────── */
const T = {
  en: {
    name: "Name", namePh: "Enter name (optional)", dob: "Date of birth", tob: "Time of birth",
    place: "Birth place", placePh: "Type a city, e.g. Patna",
    placeHint: "Pick a city from the list to fill latitude, longitude and time zone, or type your own values below.",
    lat: "Latitude (north +)", lon: "Longitude (east +)", tz: "Time zone", tzHint: "Standard time zone of the birth place (daylight saving is not applied).",
    langLabel: "Language", styleLabel: "Chart style", chartLabel: "Chart",
    north: "North Indian", south: "South Indian",
    chartNames: { lagna: "Lagna Kundli (D1)", moon: "Chandra Kundli (Moon chart)", nav: "Navamsha (D9)" },
    reportTitle: "Janam Kundli (Birth Chart)", birth: "Birth details",
    basic: "Basic details", dateTime: "Date & time", placeL: "Place", tzL: "Time zone",
    lagna: "Lagna (Ascendant)", moonSign: "Moon sign (Rashi)", sunSign: "Sun sign", nakshatra: "Janma Nakshatra", nakLord: "Nakshatra lord",
    tithi: "Tithi", yoga: "Yoga", karana: "Karana", vara: "Weekday (Vara)", ayanamsa: "Ayanamsa (Lahiri)",
    shukla: "Shukla Paksha", krishna: "Krishna Paksha", padaL: "Pada",
    planetsHead: "Planet positions", planet: "Planet", sign: "Sign", degree: "Degree", nakPada: "Nakshatra (Pada)", house: "House", status: "Status",
    statusNames: { exalted: "Exalted", debilitated: "Debilitated", own: "Own sign" }, retro: "R = retrograde",
    dashaHead: "Vimshottari Dasha", balance: "Balance of Dasha at birth", years: "years", months: "months", days: "days",
    mahadasha: "Mahadasha", antardasha: "Antardasha", from: "From", to: "To", running: "Running now",
    antarHead: "Antardasha in the running Mahadasha", noRunning: "The running period is outside the 120-year cycle shown.",
    doshaHead: "Doshas and Saturn transit", manglik: "Manglik Dosha (Kuja Dosha)", present: "Present", absent: "Not present",
    mLagna: (n) => `Mars is in house ${n} from the Lagna.`, mMoon: (n) => `Mars is in house ${n} from the Moon.`,
    mNote: "This tool counts houses 1, 2, 4, 7, 8 and 12. Traditions differ on the houses and on cancellations, so ask an astrologer for the final view. You can use the same answer in the Kundli Milan tool.",
    sadeHead: "Sade Sati / Dhaiya (today)",
    sade: {
      rising: "Sade Sati, first phase: Saturn is in the 12th sign from your Moon sign.",
      peak: "Sade Sati, middle phase: Saturn is over your Moon sign.",
      setting: "Sade Sati, last phase: Saturn is in the 2nd sign from your Moon sign.",
      dhaiya: "Shani Dhaiya (small Panoti): Saturn is in the 4th or 8th sign from your Moon sign.",
      none: "No Sade Sati or Dhaiya at present.",
    },
    satIn: "Saturn is now in", asOf: "as of",
    notesHead: "Notes",
    notes: "Janam Kundli is a traditional Vedic practice based on belief, not science. Calculations use the Lahiri ayanamsa, mean Rahu/Ketu, whole-sign houses and a Dasha year of 365.25 days, so small differences from other software are normal. For births before 1950, check which time zone was in use at the birth place.",
    closeLagna: "The Lagna is very close to a sign boundary. A few minutes of difference in birth time can change it, so please verify the exact birth time.",
    closeMoon: "The Moon is very close to a Nakshatra/Pada boundary. A few minutes of difference in birth time can change the Nakshatra, Pada and Dasha.",
    pdf: "Download PDF", pdfBusy: "Preparing…", wa: "Share on WhatsApp", copy: "Copy summary",
    invalid: "Please enter a valid date, time, latitude (within 66°) and longitude for the birth place (years 1900 to 2100).",
    lg: "Lg", made: "Calculated with CalcHub India", unnamed: "Birth Chart",
    chartCenter: "Rashi Chart",
  },
  hi: {
    name: "नाम", namePh: "नाम लिखें (वैकल्पिक)", dob: "जन्म तिथि", tob: "जन्म समय",
    place: "जन्म स्थान", placePh: "शहर लिखें, जैसे पटना",
    placeHint: "सूची से शहर चुनें तो अक्षांश, देशांतर और टाइम ज़ोन अपने-आप भर जाएंगे, या नीचे अपने मान लिखें।",
    lat: "अक्षांश (उत्तर +)", lon: "देशांतर (पूर्व +)", tz: "टाइम ज़ोन", tzHint: "जन्म स्थान का मानक समय क्षेत्र चुनें (डेलाइट सेविंग लागू नहीं की जाती)।",
    langLabel: "भाषा", styleLabel: "कुंडली शैली", chartLabel: "कुंडली",
    north: "उत्तर भारतीय", south: "दक्षिण भारतीय",
    chartNames: { lagna: "लग्न कुंडली (D1)", moon: "चंद्र कुंडली", nav: "नवांश कुंडली (D9)" },
    reportTitle: "जन्म कुंडली", birth: "जन्म विवरण",
    basic: "मूल विवरण", dateTime: "तिथि और समय", placeL: "स्थान", tzL: "टाइम ज़ोन",
    lagna: "लग्न", moonSign: "चंद्र राशि", sunSign: "सूर्य राशि", nakshatra: "जन्म नक्षत्र", nakLord: "नक्षत्र स्वामी",
    tithi: "तिथि", yoga: "योग", karana: "करण", vara: "वार", ayanamsa: "अयनांश (लाहिड़ी)",
    shukla: "शुक्ल पक्ष", krishna: "कृष्ण पक्ष", padaL: "चरण",
    planetsHead: "ग्रह स्थिति", planet: "ग्रह", sign: "राशि", degree: "अंश", nakPada: "नक्षत्र (चरण)", house: "भाव", status: "स्थिति",
    statusNames: { exalted: "उच्च", debilitated: "नीच", own: "स्वराशि" }, retro: "R = वक्री",
    dashaHead: "विंशोत्तरी दशा", balance: "जन्म के समय दशा शेष", years: "वर्ष", months: "माह", days: "दिन",
    mahadasha: "महादशा", antardasha: "अंतर्दशा", from: "से", to: "तक", running: "अभी चल रही",
    antarHead: "चल रही महादशा में अंतर्दशा", noRunning: "वर्तमान अवधि दिखाए गए 120 वर्ष के चक्र से बाहर है।",
    doshaHead: "दोष और शनि गोचर", manglik: "मांगलिक दोष (कुज दोष)", present: "है", absent: "नहीं है",
    mLagna: (n) => `मंगल लग्न से ${n}वें भाव में है।`, mMoon: (n) => `मंगल चंद्र से ${n}वें भाव में है।`,
    mNote: "यह टूल भाव 1, 2, 4, 7, 8 और 12 गिनता है। भावों और परिहार को लेकर मत भिन्न हैं, इसलिए अंतिम राय के लिए ज्योतिषी से पूछें। यही उत्तर आप कुंडली मिलान टूल में भी चुन सकते हैं।",
    sadeHead: "साढ़ेसाती / ढैया (आज)",
    sade: {
      rising: "साढ़ेसाती का पहला चरण: शनि आपकी चंद्र राशि से 12वीं राशि में है।",
      peak: "साढ़ेसाती का मध्य चरण: शनि आपकी चंद्र राशि पर है।",
      setting: "साढ़ेसाती का अंतिम चरण: शनि आपकी चंद्र राशि से दूसरी राशि में है।",
      dhaiya: "शनि ढैया (छोटी पनौती): शनि आपकी चंद्र राशि से चौथी या आठवीं राशि में है।",
      none: "अभी साढ़ेसाती या ढैया नहीं है।",
    },
    satIn: "शनि अभी", asOf: "दिनांक",
    notesHead: "टिप्पणी",
    notes: "जन्म कुंडली एक पारंपरिक वैदिक प्रथा है जो आस्था पर आधारित है, विज्ञान पर नहीं। गणना में लाहिड़ी अयनांश, मध्यम राहु/केतु, राशि-आधारित भाव और 365.25 दिन का दशा वर्ष लिया गया है, इसलिए अन्य सॉफ़्टवेयर से थोड़ा अंतर सामान्य है। 1950 से पहले के जन्म के लिए जाँच लें कि उस समय जन्म स्थान पर कौन-सा टाइम ज़ोन चलता था।",
    closeLagna: "लग्न राशि की सीमा के बहुत पास है। जन्म समय में कुछ मिनट का अंतर भी इसे बदल सकता है, कृपया सही जन्म समय जाँच लें।",
    closeMoon: "चंद्रमा नक्षत्र/चरण की सीमा के बहुत पास है। जन्म समय में कुछ मिनट का अंतर नक्षत्र, चरण और दशा बदल सकता है।",
    pdf: "PDF डाउनलोड", pdfBusy: "तैयार हो रहा है…", wa: "WhatsApp पर शेयर करें", copy: "सारांश कॉपी करें",
    invalid: "कृपया जन्म तिथि, समय, अक्षांश (66° के भीतर) और देशांतर सही भरें (वर्ष 1900 से 2100)।",
    lg: "ल", made: "CalcHub India द्वारा गणना", unnamed: "जन्म कुंडली",
    chartCenter: "राशि कुंडली",
  },
};

const TZ = [
  ["5.5", "India / Sri Lanka (UTC+5:30)"], ["5.75", "Nepal (UTC+5:45)"], ["6", "Bangladesh (UTC+6)"],
  ["5", "Pakistan (UTC+5)"], ["4", "UAE / Oman (UTC+4)"], ["3", "Saudi / Kuwait / Qatar (UTC+3)"],
  ["8", "Singapore / Malaysia (UTC+8)"], ["10", "Australia East (UTC+10)"], ["1", "Central Europe (UTC+1)"],
  ["0", "UK (UTC+0)"], ["-5", "US Eastern (UTC-5)"], ["-6", "US Central (UTC-6)"], ["-8", "US Pacific (UTC-8)"],
];

const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

/* ───────────── Chart drawing ───────────── */
function ChartSvg({ chart, planets, style, lang, centerText }) {
  const li = lang === "hi" ? 1 : 0;
  const T_ = T[lang];
  const labelsFor = (s) => {
    const items = [];
    if (chart.asc === s) items.push({ t: T_.lg, asc: true });
    chart.place[s].forEach((id) => items.push({ t: PL[id][2 + li] + (planets[id].retro && id < 7 ? "(R)" : ""), asc: false }));
    return items;
  };
  const renderItems = (items, cx, cy, fs) => {
    const lines = [];
    for (let i = 0; i < items.length; i += 2) lines.push(items.slice(i, i + 2));
    const top = cy - ((lines.length - 1) * (fs + 3)) / 2 + fs / 3;
    return lines.map((ln, idx) => (
      <text key={idx} x={cx} y={top + idx * (fs + 3)} textAnchor="middle" fontSize={fs} fontWeight="700" fill="#0f172a">
        {ln.map((it, j) => (
          <tspan key={j} fill={it.asc ? "#b91c1c" : "#0f172a"}>{(j ? "  " : "") + it.t}</tspan>
        ))}
      </text>
    ));
  };
  const line = "#1e3a8a";

  if (style === "north") {
    return (
      <svg viewBox="0 0 400 400" style={{ width: "100%", maxWidth: 440, display: "block", margin: "0 auto" }} role="img" aria-label="Kundli chart">
        <rect x="1" y="1" width="398" height="398" fill="#ffffff" stroke={line} strokeWidth="2" />
        <line x1="0" y1="0" x2="400" y2="400" stroke={line} strokeWidth="1.6" />
        <line x1="400" y1="0" x2="0" y2="400" stroke={line} strokeWidth="1.6" />
        <polygon points="200,0 400,200 200,400 0,200" fill="none" stroke={line} strokeWidth="1.6" />
        {NORTH_TEXT.map((pos, h) => {
          const sign = (chart.ref + h) % 12;
          return (
            <g key={h}>
              <text x={NORTH_NUM[h][0]} y={NORTH_NUM[h][1] + 4} textAnchor="middle" fontSize="12" fill="#94a3b8" fontWeight="700">{sign + 1}</text>
              {renderItems(labelsFor(sign), pos[0], pos[1], 13)}
            </g>
          );
        })}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 400" style={{ width: "100%", maxWidth: 440, display: "block", margin: "0 auto" }} role="img" aria-label="Kundli chart">
      <rect x="1" y="1" width="398" height="398" fill="#ffffff" stroke={line} strokeWidth="2" />
      {Object.entries(SOUTH_POS).map(([s, [r, c]]) => {
        const sign = Number(s);
        const isRef = chart.ref === sign;
        return (
          <g key={s}>
            <rect x={c * 100} y={r * 100} width="100" height="100" fill={isRef ? "#eff6ff" : "#ffffff"} stroke={line} strokeWidth="1.4" />
            <text x={c * 100 + 8} y={r * 100 + 16} fontSize="11" fill="#94a3b8" fontWeight="700">{sign + 1}</text>
            {renderItems(labelsFor(sign), c * 100 + 50, r * 100 + 54, 13)}
          </g>
        );
      })}
      <text x="200" y="196" textAnchor="middle" fontSize="16" fontWeight="800" fill={line}>{centerText}</text>
      <text x="200" y="218" textAnchor="middle" fontSize="12" fill="#64748b">{T_.chartCenter}</text>
    </svg>
  );
}

/* ───────────── Report (inline styles so PDF and dark mode stay consistent) ───────────── */
const sec = { background: "#ffffff", color: "#0f172a", border: "1px solid #e2e8f0", borderRadius: 16, padding: 18, marginTop: 14 };
const h2s = { fontSize: 17, fontWeight: 800, margin: "0 0 10px", color: "#0f172a" };
const th = { textAlign: "left", padding: "7px 6px", fontSize: 11.5, fontWeight: 800, color: "#475569", borderBottom: "1px solid #e2e8f0", verticalAlign: "bottom" };
const td = { padding: "7px 6px", fontSize: 12.5, color: "#0f172a", borderBottom: "1px solid #f1f5f9", wordBreak: "break-word" };

function Grid({ items }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 }}>
      {items.map(([k, v]) => (
        <div key={k} style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: "9px 12px", background: "#f8fafc" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 }}>{k}</div>
          <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>{v}</div>
        </div>
      ))}
    </div>
  );
}

function Report({ innerRef, lang, data, form, chartStyle, chartType }) {
  const t = T[lang];
  const li = lang === "hi" ? 1 : 0;
  const sg = (s) => SIGN[s][li];
  const nk = (n, p) => `${NAKN[n][li]} (${p})`;
  const pn = (id) => PL[id][li];
  const D = data;
  const moon = D.planets[1], sun = D.planets[0];
  const cd = (ms) => fmtDate(ms, D.tz);
  const nowMs = Date.now();
  const bal = D.dasha.balanceYears;
  const by = Math.floor(bal), bm = Math.floor((bal - by) * 12), bd = Math.floor(((bal - by) * 12 - bm) * 30.4);
  const tithiName = D.panchang.tithi[li];
  const person = form.name.trim() || t.unnamed;
  const dtText = `${form.date.split("-").reverse().join("-")}, ${form.time}`;
  const mAny = D.manglik.fromLagna || D.manglik.fromMoon;
  const sadeBg = D.sade.phase === "none" ? ["#ecfdf5", "#047857"] : ["#fffbeb", "#b45309"];
  const chip = (yes) => (yes ? ["#fef2f2", "#b91c1c"] : ["#ecfdf5", "#047857"]);

  return (
    <div ref={innerRef}>
      <div data-pdf style={{ ...sec, marginTop: 0, padding: 0, overflow: "hidden" }}>
        <div style={{ background: "linear-gradient(90deg,#1d4ed8,#4338ca)", color: "#fff", padding: "20px 22px" }}>
          <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.85, letterSpacing: 0.6 }}>CALCHUB INDIA</div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{t.reportTitle}</div>
          <div style={{ fontSize: 15, marginTop: 4, opacity: 0.95 }}>{person}</div>
          <div style={{ fontSize: 13, marginTop: 2, opacity: 0.9 }}>{dtText} · {form.place || `${D.lat.toFixed(2)}°, ${D.lon.toFixed(2)}°`}</div>
        </div>
        <div style={{ padding: 18 }}>
          <h3 style={h2s}>{t.basic}</h3>
          <Grid items={[
            [t.lagna, `${sg(D.lagna.sign)} ${dms(D.lagna.deg)}`],
            [t.moonSign, sg(moon.sign)],
            [t.sunSign, sg(sun.sign)],
            [t.nakshatra, nk(moon.nak, moon.pada)],
            [t.nakLord, pn(D.nakLord)],
            [t.tithi, `${D.panchang.shukla ? t.shukla : t.krishna}, ${tithiName}`],
            [t.yoga, D.panchang.yoga[li]],
            [t.karana, D.panchang.karana[li]],
            [t.vara, D.panchang.vara[li]],
            [t.tzL, `UTC${D.tz >= 0 ? "+" : ""}${D.tz}`],
            [t.placeL, `${D.lat.toFixed(2)}°, ${D.lon.toFixed(2)}°`],
            [t.ayanamsa, dms(D.ayanamsa)],
          ]} />
        </div>
      </div>

      <div data-pdf style={sec}>
        <h3 style={h2s}>{t.chartNames[chartType]}</h3>
        <ChartSvg chart={D.charts[chartType]} planets={D.planets} style={chartStyle} lang={lang} centerText={t.chartNames[chartType].split(" ")[0]} />
      </div>

      <div data-pdf style={sec}>
        <h3 style={h2s}>{t.planetsHead}</h3>
        <div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr>{[t.planet, t.sign, t.degree, t.nakPada, t.house, t.status].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              <tr style={{ background: "#eff6ff" }}>
                <td style={{ ...td, fontWeight: 800 }}>{t.lagna}</td><td style={td}>{sg(D.lagna.sign)}</td><td style={td}>{dms(D.lagna.deg)}</td>
                <td style={td}>{nk(D.lagna.nak, D.lagna.pada)}</td><td style={td}>1</td><td style={td}>—</td>
              </tr>
              {D.planets.map((p) => (
                <tr key={p.id}>
                  <td style={{ ...td, fontWeight: 800 }}>{pn(p.id)}{p.retro ? " (R)" : ""}</td>
                  <td style={td}>{sg(p.sign)}</td><td style={td}>{dms(p.deg)}</td><td style={td}>{nk(p.nak, p.pada)}</td>
                  <td style={td}>{p.house}</td>
                  <td style={{ ...td, color: p.status === "exalted" ? "#047857" : p.status === "debilitated" ? "#b91c1c" : "#334155", fontWeight: p.status ? 700 : 400 }}>{p.status ? t.statusNames[p.status] : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 6 }}>{t.retro}</div>
      </div>

      <div data-pdf style={sec}>
        <h3 style={h2s}>{t.dashaHead}</h3>
        <div style={{ fontSize: 13, color: "#475569", marginBottom: 8 }}>
          {t.balance}: <b>{pn(D.dasha.firstLord)}</b> — {by} {t.years} {bm} {t.months} {bd} {t.days}
        </div>
        <div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr>{[t.mahadasha, t.from, t.to].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {D.dasha.list.map((x) => {
                const run = D.current && D.current.lord === x.lord && nowMs >= x.start && nowMs < x.end;
                return (
                  <tr key={x.lord} style={{ background: run ? "#eff6ff" : "transparent" }}>
                    <td style={{ ...td, fontWeight: 800 }}>{pn(x.lord)}{run ? ` · ${t.running}` : ""}</td>
                    <td style={td}>{cd(x.start)}</td><td style={td}>{cd(x.end)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <h4 style={{ fontSize: 14.5, fontWeight: 800, margin: "16px 0 8px" }}>{t.antarHead}{D.current ? ` (${pn(D.current.lord)})` : ""}</h4>
        {D.current ? (
          <div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr>{[t.antardasha, t.from, t.to].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
              <tbody>
                {D.antar.map((x) => {
                  const run = nowMs >= x.start && nowMs < x.end;
                  return (
                    <tr key={x.lord + x.start} style={{ background: run ? "#eff6ff" : "transparent" }}>
                      <td style={{ ...td, fontWeight: 800 }}>{pn(D.current.lord)}–{pn(x.lord)}{run ? ` · ${t.running}` : ""}</td>
                      <td style={td}>{cd(x.start)}</td><td style={td}>{cd(x.end)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ fontSize: 13, color: "#64748b" }}>{t.noRunning}</div>
        )}
      </div>

      <div data-pdf style={sec}>
        <h3 style={h2s}>{t.doshaHead}</h3>
        <div style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: "12px 14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <div style={{ fontWeight: 800, fontSize: 15 }}>{t.manglik}</div>
            <span style={{ background: chip(mAny)[0], color: chip(mAny)[1], borderRadius: 99, padding: "3px 11px", fontSize: 12, fontWeight: 800 }}>{mAny ? t.present : t.absent}</span>
          </div>
          <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.7, marginTop: 6 }}>
            <div>{t.mLagna(D.manglik.houseLagna)} {D.manglik.fromLagna ? `(${t.present})` : `(${t.absent})`}</div>
            <div>{t.mMoon(D.manglik.houseMoon)} {D.manglik.fromMoon ? `(${t.present})` : `(${t.absent})`}</div>
            <div style={{ color: "#64748b", marginTop: 4 }}>{t.mNote}</div>
          </div>
        </div>
        <div style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: "12px 14px", marginTop: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <div style={{ fontWeight: 800, fontSize: 15 }}>{t.sadeHead}</div>
            <span style={{ background: sadeBg[0], color: sadeBg[1], borderRadius: 99, padding: "3px 11px", fontSize: 12, fontWeight: 800 }}>{D.sade.phase === "none" ? t.absent : t.present}</span>
          </div>
          <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.7, marginTop: 6 }}>
            <div>{t.sade[D.sade.phase]}</div>
            <div style={{ color: "#64748b" }}>{t.satIn} {sg(D.sade.satSign)} ({t.asOf} {fmtDate(nowMs, D.tz)}).</div>
          </div>
        </div>
      </div>

      <div data-pdf style={sec}>
        <h3 style={h2s}>{t.notesHead}</h3>
        <div style={{ fontSize: 12.5, color: "#92400e", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 12, padding: "12px 14px", lineHeight: 1.65 }}>{t.notes}</div>
        <div style={{ marginTop: 10, textAlign: "center", fontSize: 11.5, color: "#94a3b8" }}>{t.made}</div>
      </div>
    </div>
  );
}

/* ───────────── Page ───────────── */
const faqs = [
  { q: "What is a Janam Kundli?", a: "A Janam Kundli (birth chart) is a map of the sky at the exact time and place of your birth. It shows the Lagna (rising sign) and the sign, house and Nakshatra of the Sun, Moon, planets, Rahu and Ketu." },
  { q: "What details do I need to make a Janam Kundli?", a: "You need your date of birth, the exact time of birth and the birth place. The place gives the latitude and longitude, which decide the Lagna. A wrong time can change the Lagna and the Dasha." },
  { q: "What is the difference between North Indian and South Indian charts?", a: "Both show the same information. In the North Indian style the houses are fixed and the signs rotate, with the Lagna always at the top. In the South Indian style the signs are fixed and the Lagna is marked in its sign." },
  { q: "What are the Lagna, Chandra and Navamsha charts?", a: "The Lagna chart (D1) is the main birth chart. The Chandra chart counts houses from the Moon sign. The Navamsha chart (D9) divides each sign into nine parts and is used to judge strength and marriage." },
  { q: "What is Vimshottari Dasha?", a: "Vimshottari Dasha is a 120-year planetary period system. Your starting Mahadasha depends on the Nakshatra of the Moon at birth. Each Mahadasha is split into Antardashas." },
  { q: "Is Janam Kundli scientifically proven?", a: "No. It is a traditional belief system. Planet positions are astronomical calculations, but their effect on life is a matter of faith. Use the chart as guidance and consult a qualified astrologer for important decisions." },
];

export default function JanamKundli() {
  const [lang, setLang] = useState("en");
  const [chartStyle, setChartStyle] = useState("north");
  const [chartType, setChartType] = useState("lagna");
  const [form, setForm] = useState({ name: "", date: "1995-05-10", time: "12:00", place: "Delhi", lat: "28.61", lon: "77.21", tz: "5.5" });
  const [busy, setBusy] = useState(false);
  const reportRef = useRef(null);
  const t = T[lang];

  const setF = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const onPlace = (v) => {
    const c = CITIES.find((x) => x[0].toLowerCase() === v.trim().toLowerCase());
    setForm((f) => (c ? { ...f, place: v, lat: String(c[1]), lon: String(c[2]), tz: String(c[3]) } : { ...f, place: v }));
  };

  const data = useMemo(() => buildKundli(form), [form]);
  const li = lang === "hi" ? 1 : 0;

  const summary = () => {
    if (!data) return "";
    const p = data.planets;
    return [
      `${t.reportTitle}: ${form.name.trim() || t.unnamed}`,
      `${form.date.split("-").reverse().join("-")}, ${form.time} · ${form.place}`,
      `${t.lagna}: ${SIGN[data.lagna.sign][li]}`,
      `${t.moonSign}: ${SIGN[p[1].sign][li]}`,
      `${t.nakshatra}: ${NAKN[p[1].nak][li]} (${p[1].pada})`,
      ...p.map((x) => `${PL[x.id][li]}: ${SIGN[x.sign][li]} ${dms(x.deg)}${x.retro ? " (R)" : ""}`),
      "calchub-bay.vercel.app/janam-kundli",
    ].join("\n");
  };

  const downloadPdf = async () => {
    if (!reportRef.current) return;
    setBusy(true);
    try {
      const nodes = Array.from(reportRef.current.querySelectorAll("[data-pdf]"));
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 8, gap = 4;
      let y = M;
      for (const n of nodes) {
        const url = await toPng(n, { pixelRatio: 2, backgroundColor: "#ffffff" });
        const img = await loadImg(url);
        let w = W - 2 * M, h = (img.height * w) / img.width;
        const maxH = H - 2 * M;
        if (h > maxH) { const s = maxH / h; w *= s; h = maxH; }
        if (y + h > H - M) { doc.addPage(); y = M; }
        doc.addImage(url, "PNG", (W - w) / 2, y, w, h);
        y += h + gap;
      }
      doc.save(`janam-kundli-${(form.name.trim() || "chart").replace(/\s+/g, "-").toLowerCase()}.pdf`);
    } catch {
      /* image capture blocked */
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolShell
      full
      badge="JANAM KUNDLI GENERATOR"
      title={lang === "hi" ? "जन्म कुंडली बनाएं (Janam Kundli Generator)" : "Janam Kundli Generator (जन्म कुंडली)"}
      subtitle={lang === "hi"
        ? "जन्म तिथि, समय और स्थान से लग्न कुंडली, चंद्र कुंडली, नवांश, ग्रह स्थिति, विंशोत्तरी दशा और मांगलिक जाँच, हिंदी और अंग्रेज़ी में।"
        : "Make your birth chart from date, time and place of birth: Lagna, Moon and Navamsha charts, planet positions, Vimshottari Dasha, Manglik and Sade Sati check, in English or Hindi."}
      aboutHeading="Janam Kundli"
      about={[
        { title: "What your Janam Kundli shows", body: "The chart shows the Lagna (rising sign) and the sign, house and Nakshatra of the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu at the moment of your birth, with the Panchang details of that day." },
        { title: "North and South Indian charts", body: "Switch between the North Indian diamond style and the South Indian square style at any time, and view the Lagna chart (D1), the Chandra (Moon) chart or the Navamsha chart (D9)." },
        { title: "Dasha, Manglik and Sade Sati", body: "The tool works out your Vimshottari Mahadasha and Antardasha timeline from the Moon's Nakshatra, checks Manglik Dosha from the Lagna and the Moon, and shows whether Saturn is in a Sade Sati or Dhaiya phase today." },
        { title: "Private and free", body: "Everything is calculated in your browser using the Lahiri ayanamsa. Birth details are never uploaded or stored, and you can download the chart as a PDF or share a summary on WhatsApp." },
      ]}
      faqs={faqs}
    >
      <Card className="mb-6">
        <div className="mb-5 grid gap-4 md:grid-cols-3">
          <div>
            <p className="mb-2 text-sm font-bold text-slate-800">{t.langLabel}</p>
            <Tabs value={lang} onChange={setLang} options={[{ value: "en", label: "English" }, { value: "hi", label: "हिन्दी" }]} />
          </div>
          <div>
            <p className="mb-2 text-sm font-bold text-slate-800">{t.styleLabel}</p>
            <Tabs value={chartStyle} onChange={setChartStyle} options={[{ value: "north", label: t.north }, { value: "south", label: t.south }]} />
          </div>
          <div>
            <p className="mb-2 text-sm font-bold text-slate-800">{t.chartLabel}</p>
            <Tabs value={chartType} onChange={setChartType} options={[{ value: "lagna", label: "D1" }, { value: "moon", label: lang === "hi" ? "चंद्र" : "Moon" }, { value: "nav", label: "D9" }]} />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-800">{t.name}</span>
            <input type="text" value={form.name} placeholder={t.namePh} onChange={(e) => setF("name")(e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-800">{t.place}</span>
            <input type="text" list="janam-kundli-cities" value={form.place} placeholder={t.placePh} onChange={(e) => onPlace(e.target.value)} className={inputClass} />
            <datalist id="janam-kundli-cities">{CITIES.map((c) => <option key={c[0]} value={c[0]} />)}</datalist>
            <span className="mt-1.5 block text-xs text-slate-500">{t.placeHint}</span>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-800">{t.dob}</span>
            <input type="date" min="1900-01-01" max="2100-12-31" value={form.date} onChange={(e) => setF("date")(e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-800">{t.tob}</span>
            <input type="time" value={form.time} onChange={(e) => setF("time")(e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-800">{t.lat}</span>
            <input type="number" step="any" min="-66" max="66" value={form.lat} onChange={(e) => setF("lat")(e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-800">{t.lon}</span>
            <input type="number" step="any" min="-180" max="180" value={form.lon} onChange={(e) => setF("lon")(e.target.value)} className={inputClass} />
          </label>
          <div className="md:col-span-2">
            <SelectField label={t.tz} hint={t.tzHint} value={form.tz} onChange={setF("tz")} options={TZ.map(([value, label]) => ({ value, label }))} />
          </div>
        </div>
      </Card>

      {data ? (
        <Card>
          <div className="mb-4 space-y-3">
            {data.nearLagna && <Note tone="amber">{t.closeLagna}</Note>}
            {data.nearMoon && <Note tone="amber">{t.closeMoon}</Note>}
          </div>
          <div className="mb-2 flex flex-wrap gap-3">
            <PrimaryButton onClick={downloadPdf} disabled={busy}>
              <Download size={17} /> {busy ? t.pdfBusy : t.pdf}
            </PrimaryButton>
            <SmallButton onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(summary())}`, "_blank", "noopener")} className="px-4">
              <MessageCircle size={16} /> {t.wa}
            </SmallButton>
            <CopyButton text={summary} label={t.copy} className="px-4" />
          </div>
          <Report innerRef={reportRef} lang={lang} data={data} form={form} chartStyle={chartStyle} chartType={chartType} />
        </Card>
      ) : (
        <Card>
          <Note tone="amber">{t.invalid}</Note>
        </Card>
      )}
    </ToolShell>
  );
}



