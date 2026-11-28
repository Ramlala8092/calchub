import React, { useMemo, useRef, useState } from "react";
import { Download, MessageCircle } from "lucide-react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import ToolShell, { Card, SelectField, Tabs, PrimaryButton, SmallButton, CopyButton, Note, inputClass } from "../components/ToolShell";

/* ───────────── Kundli Milan logic (Ashtakoota, 36 gunas) ───────────── */

const RASHI = [
  ["Mesha (Aries)", "मेष", 0], ["Vrishabha (Taurus)", "वृषभ", 1], ["Mithuna (Gemini)", "मिथुन", 2],
  ["Karka (Cancer)", "कर्क", 3], ["Simha (Leo)", "सिंह", 4], ["Kanya (Virgo)", "कन्या", 2],
  ["Tula (Libra)", "तुला", 1], ["Vrishchika (Scorpio)", "वृश्चिक", 0], ["Dhanu (Sagittarius)", "धनु", 5],
  ["Makara (Capricorn)", "मकर", 6], ["Kumbha (Aquarius)", "कुंभ", 6], ["Meena (Pisces)", "मीन", 5],
]; // third value = ruling planet index in PLANETS

const PLANETS = [
  ["Mars", "मंगल"], ["Venus", "शुक्र"], ["Mercury", "बुध"], ["Moon", "चंद्र"],
  ["Sun", "सूर्य"], ["Jupiter", "गुरु"], ["Saturn", "शनि"],
];
// aliases for the lord table below
const MARS = 0, VENUS = 1, MERC = 2, MOON = 3, SUN = 4, JUP = 5, SAT = 6;
// RASHI lord indices above use: 0 Mars,1 Venus,2 Mercury,3 Moon,4 Sun,5 Jupiter,6 Saturn
const RASHI_LORD = [MARS, VENUS, MERC, MOON, SUN, MERC, VENUS, MARS, JUP, SAT, SAT, JUP];

// Planet friendship: FRIEND[a][b] = 1 friend, 0 neutral, -1 enemy
const FR = {
  [SUN]: { f: [MOON, MARS, JUP], e: [VENUS, SAT] },
  [MOON]: { f: [SUN, MERC], e: [] },
  [MARS]: { f: [SUN, MOON, JUP], e: [MERC] },
  [MERC]: { f: [SUN, VENUS], e: [MOON] },
  [JUP]: { f: [SUN, MOON, MARS], e: [MERC, VENUS] },
  [VENUS]: { f: [MERC, SAT], e: [SUN, MOON] },
  [SAT]: { f: [MERC, VENUS], e: [SUN, MOON, MARS] },
};
const rel = (a, b) => (FR[a].f.includes(b) ? 1 : FR[a].e.includes(b) ? -1 : 0);

// name, hindi, gana (0 Deva, 1 Manushya, 2 Rakshasa), yoni animal index
const NAK = [
  ["Ashwini", "अश्विनी", 0, 0], ["Bharani", "भरणी", 1, 1], ["Krittika", "कृत्तिका", 2, 2],
  ["Rohini", "रोहिणी", 1, 3], ["Mrigashira", "मृगशिरा", 0, 3], ["Ardra", "आर्द्रा", 1, 4],
  ["Punarvasu", "पुनर्वसु", 0, 5], ["Pushya", "पुष्य", 0, 2], ["Ashlesha", "आश्लेषा", 2, 5],
  ["Magha", "मघा", 2, 6], ["Purva Phalguni", "पूर्वा फाल्गुनी", 1, 6], ["Uttara Phalguni", "उत्तरा फाल्गुनी", 1, 7],
  ["Hasta", "हस्त", 0, 8], ["Chitra", "चित्रा", 2, 9], ["Swati", "स्वाति", 0, 8],
  ["Vishakha", "विशाखा", 2, 9], ["Anuradha", "अनुराधा", 0, 10], ["Jyeshtha", "ज्येष्ठा", 2, 10],
  ["Mula", "मूल", 2, 4], ["Purva Ashadha", "पूर्वाषाढ़ा", 1, 11], ["Uttara Ashadha", "उत्तराषाढ़ा", 1, 12],
  ["Shravana", "श्रवण", 0, 11], ["Dhanishta", "धनिष्ठा", 2, 13], ["Shatabhisha", "शतभिषा", 2, 0],
  ["Purva Bhadrapada", "पूर्वा भाद्रपद", 1, 13], ["Uttara Bhadrapada", "उत्तरा भाद्रपद", 1, 7], ["Revati", "रेवती", 0, 1],
];

const GANA = [["Deva", "देव"], ["Manushya", "मनुष्य"], ["Rakshasa", "राक्षस"]];
const NADI = [["Aadi", "आदि"], ["Madhya", "मध्य"], ["Antya", "अन्त्य"]];
const nadiOf = (n) => [0, 1, 2, 2, 1, 0][n % 6];

const VARNA = [["Shudra", "शूद्र"], ["Vaishya", "वैश्य"], ["Kshatriya", "क्षत्रिय"], ["Brahmin", "ब्राह्मण"]];
// rashi -> varna rank (3 highest)
const VARNA_OF = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];

const VASHYA = [["Chatushpad", "चतुष्पद"], ["Manav", "मानव"], ["Jalchar", "जलचर"], ["Vanchar", "वनचर"], ["Keet", "कीट"]];
const VASHYA_OF = [0, 0, 1, 2, 3, 1, 1, 4, 1, 0, 1, 2];
const VASHYA_M = [ // [boy][girl]
  [2, 1, 1, 0.5, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0, 0, 0, 2, 0],
  [1, 1, 1, 0, 2],
];

const YONI = [
  ["Horse", "अश्व"], ["Elephant", "गज"], ["Sheep", "मेष"], ["Serpent", "सर्प"], ["Dog", "श्वान"],
  ["Cat", "मार्जार"], ["Rat", "मूषक"], ["Cow", "गौ"], ["Buffalo", "महिष"], ["Tiger", "व्याघ्र"],
  ["Deer", "मृग"], ["Monkey", "वानर"], ["Mongoose", "नकुल"], ["Lion", "सिंह"],
];
const YONI_M = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];
// GANA_M[boy][girl]
const GANA_M = [[6, 6, 1], [5, 6, 0], [0, 0, 6]];

/* ── Moon position (Meeus, main periodic terms; accuracy about 0.1°) ── */
const rad = (d) => (d * Math.PI) / 180;
const norm = (d) => ((d % 360) + 360) % 360;

function jdFromLocal(y, mo, d, h, mi, utcOffsetHours) {
  const ms = Date.UTC(y, mo - 1, d, h, mi) - utcOffsetHours * 3600000;
  return ms / 86400000 + 2440587.5;
}

function moonSidereal(jd) {
  const T = (jd - 2451545.0) / 36525;
  const Lp = 218.3164477 + 481267.88123421 * T;
  const D = rad(297.8501921 + 445267.1114034 * T);
  const M = rad(357.5291092 + 35999.0502909 * T);
  const Mp = rad(134.9633964 + 477198.8675055 * T);
  const F = rad(93.272095 + 483202.0175233 * T);
  const E = 1 - 0.002516 * T;
  const s = Math.sin;
  const lon =
    Lp +
    6.288774 * s(Mp) + 1.274027 * s(2 * D - Mp) + 0.658314 * s(2 * D) + 0.213618 * s(2 * Mp) -
    0.185116 * E * s(M) - 0.114332 * s(2 * F) + 0.058793 * s(2 * D - 2 * Mp) +
    0.057066 * E * s(2 * D - M - Mp) + 0.053322 * s(2 * D + Mp) + 0.045758 * E * s(2 * D - M) -
    0.040923 * E * s(M - Mp) - 0.03472 * s(D) - 0.030383 * E * s(M + Mp) + 0.015327 * s(2 * D - 2 * F) -
    0.012528 * s(Mp + 2 * F) + 0.01098 * s(Mp - 2 * F);
  // Lahiri ayanamsa (23°51′11″ at J2000, precession 50.29″/yr)
  const ayanamsa = 23.85306 + ((jd - 2451545.0) / 365.25) * (50.29 / 3600);
  return norm(lon - ayanamsa);
}

function fromLongitude(lon) {
  const span = 360 / 27;
  const nak = Math.floor(lon / span);
  const pada = Math.floor((lon - nak * span) / (span / 4)) + 1;
  return { nak, pada, rashi: Math.floor(lon / 30), lon };
}
function fromNakPada(nak, pada) {
  return { nak, pada, rashi: Math.floor((nak * 4 + pada - 1) / 9), lon: null };
}

/* ── Ashtakoota ── */
function ashtakoota(boy, girl) {
  const b = boy, g = girl;
  const bl = RASHI_LORD[b.rashi], gl = RASHI_LORD[g.rashi];

  const varnaB = VARNA_OF[b.rashi], varnaG = VARNA_OF[g.rashi];
  const varna = varnaB >= varnaG ? 1 : 0;

  const vb = VASHYA_OF[b.rashi], vg = VASHYA_OF[g.rashi];
  const vashya = VASHYA_M[vb][vg];

  const t1 = (((b.nak - g.nak + 27) % 27) + 1) % 9; // girl -> boy
  const t2 = (((g.nak - b.nak + 27) % 27) + 1) % 9; // boy -> girl
  const bad = (r) => r === 3 || r === 5 || r === 7;
  const tara = (bad(t1) ? 0 : 1.5) + (bad(t2) ? 0 : 1.5);

  const yb = NAK[b.nak][3], yg = NAK[g.nak][3];
  const yoni = YONI_M[yb][yg];

  const r1 = rel(bl, gl), r2 = rel(gl, bl);
  let gm;
  if (bl === gl) gm = 5;
  else if (r1 === 1 && r2 === 1) gm = 5;
  else if (r1 + r2 === 1 && (r1 === 1 || r2 === 1) && r1 !== -1 && r2 !== -1) gm = 4;
  else if (r1 === 0 && r2 === 0) gm = 3;
  else if ((r1 === 1 && r2 === -1) || (r1 === -1 && r2 === 1)) gm = 1;
  else if (r1 === -1 && r2 === -1) gm = 0;
  else gm = 0.5; // neutral + enemy
  const lordsFriendly = gm === 5;

  const gb = NAK[b.nak][2], gg = NAK[g.nak][2];
  const gana = GANA_M[gb][gg];

  const d = ((b.rashi - g.rashi + 12) % 12) + 1;
  const bhakootBad = [2, 12, 5, 9, 6, 8].includes(d);
  const bhakoot = bhakootBad ? 0 : 7;

  const nb = nadiOf(b.nak), ng = nadiOf(g.nak);
  const nadi = nb === ng ? 0 : 8;

  const rows = [
    { key: "varna", max: 1, got: varna, a: varnaB, b: varnaG },
    { key: "vashya", max: 2, got: vashya, a: vb, b: vg },
    { key: "tara", max: 3, got: tara, a: t1, b: t2 },
    { key: "yoni", max: 4, got: yoni, a: yb, b: yg },
    { key: "maitri", max: 5, got: gm, a: bl, b: gl },
    { key: "gana", max: 6, got: gana, a: gb, b: gg },
    { key: "bhakoot", max: 7, got: bhakoot, a: b.rashi, b: g.rashi, d },
    { key: "nadi", max: 8, got: nadi, a: nb, b: ng },
  ];
  const total = rows.reduce((s, r) => s + r.got, 0);

  // doshas and the commonly cited cancellations (Parihara)
  const nadiDosha = nb === ng
    ? ((b.rashi === g.rashi && b.nak !== g.nak) || (b.nak === g.nak && b.pada !== g.pada)
        ? { status: "cancelled", why: b.rashi === g.rashi && b.nak !== g.nak ? "sameRashi" : "samePada" }
        : { status: "present" })
    : { status: "none" };
  const bhakootDosha = bhakootBad
    ? (lordsFriendly ? { status: "cancelled", why: "lords" } : { status: "present" })
    : { status: "none" };
  const ganaDosha = gana <= 1
    ? (lordsFriendly ? { status: "cancelled", why: "lords" } : { status: "present" })
    : { status: "none" };

  return { rows, total, nadiDosha, bhakootDosha, ganaDosha };
}

function manglikStatus(a, b) {
  // values: 0 no, 1 partial (anshik), 2 yes
  const diff = Math.abs(a - b);
  if (diff === 0) return a === 0 ? { status: "none" } : { status: "cancelled", why: "both" };
  if (diff === 1) return { status: "mild" };
  return { status: "present" };
}

function verdictKey(total) {
  if (total < 18) return "low";
  if (total < 25) return "avg";
  if (total < 33) return "good";
  return "best";
}

/* ───────────── Text (English / Hindi) ───────────── */
const T = {
  en: {
    groom: "Groom", bride: "Bride", name: "Name", namePh: "Enter name",
    birthTab: "Birth details", starTab: "Nakshatra & Pada",
    dob: "Date of birth", tob: "Time of birth", tz: "Time zone of birth place",
    tzHint: "Use the standard time zone of the birth place (daylight saving is not applied).",
    nak: "Birth Nakshatra (star)", pada: "Pada (quarter)", manglik: "Manglik Dosha",
    manglikOpts: ["Not Manglik", "Partial (Anshik) Manglik", "Manglik"],
    manglikHint: "Manglik status depends on the full birth chart (Lagna). Select it if you already know it.",
    reportTitle: "Kundli Milan Report", moon: "Moon sign (Rashi)", star: "Nakshatra", padaL: "Pada", moonLon: "Moon longitude",
    outOf: "out of 36", gunas: "Gunas",
    verdict: { low: "Not recommended", avg: "Average match", good: "Good match", best: "Excellent match" },
    verdictText: {
      low: "Below 18 points. Traditionally this match needs careful consultation before moving ahead.",
      avg: "18 to 24 points. An acceptable match, with some areas that need understanding and adjustment.",
      good: "25 to 32 points. A good match with healthy compatibility across most areas.",
      best: "33 or more points. An excellent match in the Ashtakoota system.",
    },
    kootaHead: "Guna Milan (Ashtakoota) in detail", points: "Points",
    boy: "Groom", girl: "Bride",
    full: "Full points", partial: "Partial points", zero: "No points here",
    doshaHead: "Dosha check", status: { none: "No dosha", present: "Dosha present", cancelled: "Cancelled", mild: "Mild" },
    koota: {
      varna: ["Varna", "Work & ego compatibility", "Checks whether the partners' natural approach to duty, work and ego fits together."],
      vashya: ["Vashya", "Mutual attraction & influence", "Shows how well the partners can influence and adjust to each other."],
      tara: ["Tara", "Health & well-being", "Compares the two birth stars for health, luck and well-being as a couple."],
      yoni: ["Yoni", "Physical & intimate compatibility", "Each birth star has an animal symbol; friendly animals score higher."],
      maitri: ["Graha Maitri", "Mental compatibility & friendship", "Compares the lords of the two Moon signs for understanding and friendship."],
      gana: ["Gana", "Temperament", "Deva (gentle), Manushya (balanced) and Rakshasa (strong-willed) natures are compared."],
      bhakoot: ["Bhakoot", "Emotional bond & family welfare", "Looks at the distance between Moon signs for love, family harmony and prosperity."],
      nadi: ["Nadi", "Health & genetic compatibility", "Partners with the same Nadi lose all 8 points (Nadi Dosha), which is the heaviest koota."],
    },
    dosha: {
      nadi: "Nadi Dosha", bhakoot: "Bhakoot Dosha", gana: "Gana Dosha", manglik: "Manglik Dosha",
      txt: {
        nadi: {
          none: "The partners have different Nadis, so there is no Nadi Dosha.",
          present: "Both partners share the same Nadi, which causes Nadi Dosha. It is traditionally linked to health and children, so families usually consult an astrologer.",
          sameRashi: "Same Nadi, but the dosha is considered cancelled because both have the same Moon sign with different Nakshatras.",
          samePada: "Same Nadi, but the dosha is considered cancelled because both share a Nakshatra with different Padas.",
        },
        bhakoot: {
          none: "The Moon-sign distance is favourable, so there is no Bhakoot Dosha.",
          present: "The Moon signs fall in a 2/12, 5/9 or 6/8 position, which gives Bhakoot Dosha.",
          lords: "Bhakoot Dosha is considered cancelled because the Moon-sign lords are the same or mutual friends.",
        },
        gana: {
          none: "The temperaments are compatible, so there is no Gana Dosha.",
          present: "The temperaments differ strongly (very low Gana score), which is seen as Gana Dosha.",
          lords: "Gana mismatch is considered reduced because the Moon-sign lords are the same or mutual friends.",
        },
        manglik: {
          none: "Neither partner is Manglik.",
          both: "Both partners are Manglik, so the dosha is considered cancelled.",
          mild: "One partner has partial (Anshik) Manglik Dosha, usually treated as mild.",
          present: "Only one partner is Manglik. Traditionally an astrologer is consulted for this.",
        },
      },
    },
    note: "Kundli Milan is a traditional Vedic practice based on belief, not science. Use this report as a conversation starter and consult a qualified astrologer for important decisions.",
    close: "The Moon is very close to a Nakshatra/Pada boundary. A few minutes of difference in birth time can change the result, so please verify the exact birth time.",
    pdf: "Download PDF", pdfBusy: "Preparing…", wa: "Share on WhatsApp", copy: "Copy summary",
    tools: "Calculated with CalcHub India", langLabel: "Language",
    modeLabel: "Enter details by",
  },
  hi: {
    groom: "वर", bride: "वधू", name: "नाम", namePh: "नाम लिखें",
    birthTab: "जन्म विवरण", starTab: "नक्षत्र और चरण",
    dob: "जन्म तिथि", tob: "जन्म समय", tz: "जन्म स्थान का टाइम ज़ोन",
    tzHint: "जन्म स्थान का मानक समय क्षेत्र चुनें (डेलाइट सेविंग लागू नहीं की जाती)।",
    nak: "जन्म नक्षत्र", pada: "चरण (पाद)", manglik: "मांगलिक दोष",
    manglikOpts: ["मांगलिक नहीं", "आंशिक मांगलिक", "मांगलिक"],
    manglikHint: "मांगलिक स्थिति पूरी कुंडली (लग्न) पर निर्भर करती है। यदि आपको पता हो तो चुनें।",
    reportTitle: "कुंडली मिलान रिपोर्ट", moon: "चंद्र राशि", star: "नक्षत्र", padaL: "चरण", moonLon: "चंद्र भोगांश",
    outOf: "36 में से", gunas: "गुण",
    verdict: { low: "अनुशंसित नहीं", avg: "सामान्य मिलान", good: "अच्छा मिलान", best: "उत्तम मिलान" },
    verdictText: {
      low: "18 से कम गुण। परंपरा के अनुसार आगे बढ़ने से पहले सावधानी से परामर्श लेना चाहिए।",
      avg: "18 से 24 गुण। स्वीकार्य मिलान, कुछ क्षेत्रों में समझ और तालमेल की ज़रूरत होगी।",
      good: "25 से 32 गुण। अधिकांश क्षेत्रों में अच्छा तालमेल वाला मिलान।",
      best: "33 या अधिक गुण। अष्टकूट प्रणाली में उत्तम मिलान।",
    },
    kootaHead: "गुण मिलान (अष्टकूट) विस्तार से", points: "अंक",
    boy: "वर", girl: "वधू",
    full: "पूरे अंक", partial: "आंशिक अंक", zero: "यहाँ कोई अंक नहीं",
    doshaHead: "दोष जाँच", status: { none: "कोई दोष नहीं", present: "दोष है", cancelled: "भंग (समाप्त)", mild: "हल्का" },
    koota: {
      varna: ["वर्ण", "कार्य एवं अहं सामंजस्य", "देखा जाता है कि दोनों का कर्तव्य, कार्य और अहं के प्रति स्वभाव मेल खाता है या नहीं।"],
      vashya: ["वश्य", "आपसी आकर्षण एवं प्रभाव", "दोनों एक-दूसरे को कितना प्रभावित और अपनाने में सक्षम हैं।"],
      tara: ["तारा", "स्वास्थ्य एवं कल्याण", "दोनों के जन्म नक्षत्रों से स्वास्थ्य, भाग्य और दांपत्य कल्याण देखा जाता है।"],
      yoni: ["योनि", "शारीरिक एवं अंतरंग सामंजस्य", "हर नक्षत्र का एक पशु प्रतीक होता है; मित्र पशुओं के अंक अधिक होते हैं।"],
      maitri: ["ग्रह मैत्री", "मानसिक सामंजस्य एवं मित्रता", "दोनों की चंद्र राशियों के स्वामी ग्रहों की मित्रता देखी जाती है।"],
      gana: ["गण", "स्वभाव", "देव (सौम्य), मनुष्य (संतुलित) और राक्षस (दृढ़) स्वभाव की तुलना की जाती है।"],
      bhakoot: ["भकूट", "भावनात्मक बंधन एवं परिवार कल्याण", "चंद्र राशियों की दूरी से प्रेम, पारिवारिक सामंजस्य और समृद्धि देखी जाती है।"],
      nadi: ["नाड़ी", "स्वास्थ्य एवं संतान सामंजस्य", "एक ही नाड़ी होने पर सभी 8 अंक कट जाते हैं (नाड़ी दोष), यह सबसे भारी कूट है।"],
    },
    dosha: {
      nadi: "नाड़ी दोष", bhakoot: "भकूट दोष", gana: "गण दोष", manglik: "मांगलिक दोष",
      txt: {
        nadi: {
          none: "दोनों की नाड़ी अलग है, इसलिए नाड़ी दोष नहीं है।",
          present: "दोनों की नाड़ी एक ही है, जिससे नाड़ी दोष बनता है। परंपरा में इसे स्वास्थ्य और संतान से जोड़ा जाता है, इसलिए ज्योतिषी से परामर्श लिया जाता है।",
          sameRashi: "नाड़ी समान है, पर दोष भंग माना जाता है क्योंकि दोनों की राशि एक है और नक्षत्र अलग हैं।",
          samePada: "नाड़ी समान है, पर दोष भंग माना जाता है क्योंकि नक्षत्र एक है और चरण अलग हैं।",
        },
        bhakoot: {
          none: "चंद्र राशियों की दूरी शुभ है, इसलिए भकूट दोष नहीं है।",
          present: "चंद्र राशियाँ 2/12, 5/9 या 6/8 स्थिति में हैं, जिससे भकूट दोष बनता है।",
          lords: "भकूट दोष भंग माना जाता है क्योंकि दोनों राशियों के स्वामी एक हैं या आपस में मित्र हैं।",
        },
        gana: {
          none: "स्वभाव अनुकूल है, इसलिए गण दोष नहीं है।",
          present: "स्वभाव में बड़ा अंतर है (गण के अंक बहुत कम), जिसे गण दोष माना जाता है।",
          lords: "गण का अंतर कम माना जाता है क्योंकि दोनों राशियों के स्वामी एक हैं या आपस में मित्र हैं।",
        },
        manglik: {
          none: "कोई भी मांगलिक नहीं है।",
          both: "दोनों मांगलिक हैं, इसलिए दोष भंग माना जाता है।",
          mild: "एक में आंशिक मांगलिक दोष है, जिसे आमतौर पर हल्का माना जाता है।",
          present: "केवल एक मांगलिक है। परंपरा में इसके लिए ज्योतिषी से परामर्श लिया जाता है।",
        },
      },
    },
    note: "कुंडली मिलान एक पारंपरिक वैदिक प्रथा है जो आस्था पर आधारित है, विज्ञान पर नहीं। इस रिपोर्ट को चर्चा का आधार मानें और महत्वपूर्ण निर्णय के लिए योग्य ज्योतिषी से सलाह लें।",
    close: "चंद्रमा नक्षत्र/चरण की सीमा के बहुत पास है। जन्म समय में कुछ मिनट का अंतर भी परिणाम बदल सकता है, कृपया सही जन्म समय जाँच लें।",
    pdf: "PDF डाउनलोड", pdfBusy: "तैयार हो रहा है…", wa: "WhatsApp पर शेयर करें", copy: "सारांश कॉपी करें",
    tools: "CalcHub India द्वारा गणना", langLabel: "भाषा",
    modeLabel: "विवरण दर्ज करें",
  },
};

const TZ = [
  ["5.5", "India / Sri Lanka (UTC+5:30)"], ["5.75", "Nepal (UTC+5:45)"], ["6", "Bangladesh (UTC+6)"],
  ["5", "Pakistan (UTC+5)"], ["4", "UAE / Oman (UTC+4)"], ["3", "Saudi / Kuwait / Qatar (UTC+3)"],
  ["8", "Singapore / Malaysia (UTC+8)"], ["10", "Australia East (UTC+10)"], ["1", "Central Europe (UTC+1)"],
  ["0", "UK (UTC+0)"], ["-5", "US Eastern (UTC-5)"], ["-6", "US Central (UTC-6)"], ["-8", "US Pacific (UTC-8)"],
];

const newPerson = (date, time) => ({ name: "", date, time, tz: "5.5", nak: "0", pada: "1", manglik: "0" });

function resolvePerson(p, mode) {
  if (mode === "star") return fromNakPada(Number(p.nak), Number(p.pada));
  const [y, m, d] = (p.date || "").split("-").map(Number);
  const [h, mi] = (p.time || "").split(":").map(Number);
  if (!y || !m || !d || Number.isNaN(h) || Number.isNaN(mi) || y < 1900 || y > 2100) return null;
  return fromLongitude(moonSidereal(jdFromLocal(y, m, d, h, mi, parseFloat(p.tz))));
}

const nearBoundary = (lon) => {
  if (lon == null) return false;
  const r = lon % (360 / 108);
  return r < 0.15 || r > 360 / 108 - 0.15;
};

/* ───────────── Small UI helpers ───────────── */
function Lbl({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-800">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

function PersonForm({ title, p, set, mode, lang }) {
  const t = T[lang];
  const up = (k) => (v) => set({ ...p, [k]: v });
  const li = lang === "hi" ? 1 : 0;
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-lg font-extrabold text-slate-900">{title}</h3>
      <Lbl label={t.name}>
        <input type="text" value={p.name} placeholder={t.namePh} onChange={(e) => up("name")(e.target.value)} className={inputClass} />
      </Lbl>
      {mode === "birth" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Lbl label={t.dob}>
              <input type="date" min="1900-01-01" max="2100-12-31" value={p.date} onChange={(e) => up("date")(e.target.value)} className={inputClass} />
            </Lbl>
            <Lbl label={t.tob}>
              <input type="time" value={p.time} onChange={(e) => up("time")(e.target.value)} className={inputClass} />
            </Lbl>
          </div>
          <SelectField label={t.tz} hint={t.tzHint} value={p.tz} onChange={up("tz")} options={TZ.map(([value, label]) => ({ value, label }))} />
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label={t.nak} value={p.nak} onChange={up("nak")} options={NAK.map((n, i) => ({ value: String(i), label: `${i + 1}. ${n[li]}` }))} />
          <SelectField label={t.pada} value={p.pada} onChange={up("pada")} options={["1", "2", "3", "4"]} />
        </div>
      )}
      <SelectField label={t.manglik} hint={t.manglikHint} value={p.manglik} onChange={up("manglik")} options={t.manglikOpts.map((label, i) => ({ value: String(i), label }))} />
    </div>
  );
}

/* ───────────── Report (inline styles so PDF/dark mode stay consistent) ───────────── */
const COL = { low: "#dc2626", avg: "#d97706", good: "#16a34a", best: "#2563eb" };
const STATUS_COL = { none: ["#ecfdf5", "#047857"], cancelled: ["#eff6ff", "#1d4ed8"], mild: ["#fffbeb", "#b45309"], present: ["#fef2f2", "#b91c1c"] };

function Gauge({ total, color }) {
  const r = 58, c = 2 * Math.PI * r, pct = Math.min(total / 36, 1);
  return (
    <svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label={`${total} out of 36`}>
      <circle cx="75" cy="75" r={r} fill="none" stroke="#e2e8f0" strokeWidth="13" />
      <circle cx="75" cy="75" r={r} fill="none" stroke={color} strokeWidth="13" strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 75 75)" />
      <text x="75" y="76" textAnchor="middle" fontSize="34" fontWeight="800" fill="#0f172a">{total}</text>
      <text x="75" y="98" textAnchor="middle" fontSize="13" fontWeight="600" fill="#64748b">/ 36</text>
    </svg>
  );
}

const fmtPts = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

function Report({ innerRef, lang, res, boy, girl, names }) {
  const t = T[lang];
  const li = lang === "hi" ? 1 : 0;
  const vk = verdictKey(res.total);
  const color = COL[vk];

  const detail = (r) => {
    const x = lang === "hi" ? "वर" : "Groom", y = lang === "hi" ? "वधू" : "Bride";
    const pair = (a, b) => `${x}: ${a} · ${y}: ${b}`;
    switch (r.key) {
      case "varna": return pair(VARNA[r.a][li], VARNA[r.b][li]);
      case "vashya": return pair(VASHYA[r.a][li], VASHYA[r.b][li]);
      case "tara": return pair(r.a || 9, r.b || 9);
      case "yoni": return pair(YONI[r.a][li], YONI[r.b][li]);
      case "maitri": return pair(PLANETS[r.a][li], PLANETS[r.b][li]);
      case "gana": return pair(GANA[r.a][li], GANA[r.b][li]);
      case "bhakoot": return `${r.d} / ${14 - r.d}`;
      default: return pair(NADI[r.a][li], NADI[r.b][li]);
    }
  };

  const dText = (key, d) => {
    const g = t.dosha.txt[key];
    if (d.status === "none") return g.none;
    if (d.status === "present") return g.present;
    if (key === "manglik") return d.status === "mild" ? g.mild : g.both;
    return g[d.why] || g.lords;
  };
  const doshas = [
    ["nadi", res.nadiDosha], ["bhakoot", res.bhakootDosha], ["gana", res.ganaDosha], ["manglik", res.manglik],
  ];

  const person = (label, nm, p) => (
    <div style={{ flex: "1 1 240px", border: "1px solid #e2e8f0", borderRadius: 14, padding: 14, background: "#f8fafc" }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</div>
      <div style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", marginTop: 2 }}>{nm}</div>
      <div style={{ marginTop: 8, fontSize: 13, color: "#334155", lineHeight: 1.7 }}>
        <div>{t.moon}: <b>{RASHI[p.rashi][li === 1 ? 1 : 0]}</b></div>
        <div>{t.star}: <b>{NAK[p.nak][li]}</b> · {t.padaL} <b>{p.pada}</b></div>
        {p.lon != null && <div>{t.moonLon}: <b>{p.lon.toFixed(2)}°</b></div>}
      </div>
    </div>
  );

  return (
    <div ref={innerRef} style={{ background: "#ffffff", color: "#0f172a", borderRadius: 18, overflow: "hidden", border: "1px solid #e2e8f0", fontFamily: "inherit" }}>
      <div style={{ background: "linear-gradient(90deg,#1d4ed8,#4338ca)", color: "#fff", padding: "20px 22px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.85, letterSpacing: 0.6 }}>CALCHUB INDIA</div>
        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{t.reportTitle}</div>
        <div style={{ fontSize: 15, marginTop: 4, opacity: 0.95 }}>{names.boy} &amp; {names.girl}</div>
      </div>

      <div style={{ padding: 20 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {person(t.groom, names.boy, boy)}
          {person(t.bride, names.girl, girl)}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18, marginTop: 18, padding: 16, borderRadius: 14, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
          <Gauge total={res.total} color={color} />
          <div style={{ flex: "1 1 220px" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{t.outOf} · {t.gunas}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color }}>{t.verdict[vk]}</div>
            <div style={{ fontSize: 13.5, color: "#475569", lineHeight: 1.6, marginTop: 4 }}>{t.verdictText[vk]}</div>
          </div>
        </div>

        <div style={{ fontSize: 17, fontWeight: 800, margin: "22px 0 10px" }}>{t.kootaHead}</div>
        <div style={{ display: "grid", gap: 10 }}>
          {res.rows.map((r) => {
            const k = t.koota[r.key];
            const pct = (r.got / r.max) * 100;
            const bar = r.got === r.max ? "#16a34a" : r.got === 0 ? "#dc2626" : "#f59e0b";
            return (
              <div key={r.key} style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: "12px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>{k[0]} <span style={{ fontWeight: 500, fontSize: 12.5, color: "#64748b" }}>· {k[1]}</span></div>
                  <div style={{ fontWeight: 800, fontSize: 15, whiteSpace: "nowrap" }}>{fmtPts(r.got)} / {r.max}</div>
                </div>
                <div style={{ height: 8, borderRadius: 99, background: "#e2e8f0", margin: "8px 0" }}>
                  <div style={{ height: 8, borderRadius: 99, width: `${pct}%`, background: bar }} />
                </div>
                <div style={{ fontSize: 12.5, color: "#334155" }}><b>{detail(r)}</b> — {r.got === r.max ? t.full : r.got === 0 ? t.zero : t.partial}</div>
                <div style={{ fontSize: 12.5, color: "#64748b", marginTop: 2, lineHeight: 1.55 }}>{k[2]}</div>
              </div>
            );
          })}
        </div>

        <div style={{ fontSize: 17, fontWeight: 800, margin: "22px 0 10px" }}>{t.doshaHead}</div>
        <div style={{ display: "grid", gap: 10 }}>
          {doshas.map(([key, d]) => {
            const [bg, fg] = STATUS_COL[d.status];
            return (
              <div key={key} style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: "12px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>{t.dosha[key]}</div>
                  <span style={{ background: bg, color: fg, borderRadius: 99, padding: "3px 11px", fontSize: 12, fontWeight: 800 }}>{t.status[d.status]}</span>
                </div>
                <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.6, marginTop: 6 }}>{dText(key, d)}</div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 18, padding: "12px 14px", borderRadius: 12, background: "#fffbeb", border: "1px solid #fde68a", color: "#92400e", fontSize: 12.5, lineHeight: 1.6 }}>{t.note}</div>
        <div style={{ marginTop: 10, textAlign: "center", fontSize: 11.5, color: "#94a3b8" }}>{t.tools}</div>
      </div>
    </div>
  );
}

/* ───────────── Page ───────────── */
const faqs = [
  { q: "What is Kundli Milan or Guna Milan?", a: "Kundli Milan is a traditional Vedic method of checking marriage compatibility. It compares the Moon sign and birth star of two people and scores them out of 36 points across eight categories called Ashtakoota." },
  { q: "What is a good Guna Milan score?", a: "Below 18 is traditionally not recommended, 18 to 24 is average, 25 to 32 is good and 33 to 36 is excellent. Most families look for at least 18 points." },
  { q: "What is Nadi Dosha and can it be cancelled?", a: "Nadi Dosha occurs when both partners share the same Nadi and costs all 8 points. Traditional texts list exceptions, such as the same Moon sign with different Nakshatras, or the same Nakshatra with different Padas. This tool checks these exceptions for you." },
  { q: "Do I need the exact birth time?", a: "Yes. The Moon moves about 13 degrees a day, so a few hours of difference can change the Nakshatra or Pada. If the Moon is close to a boundary, the tool warns you to verify the birth time." },
  { q: "Can I use this if I only know the birth star?", a: "Yes. Switch to Nakshatra & Pada mode and pick each partner's birth star and Pada. The Moon sign is worked out from them automatically." },
  { q: "Is Kundli Milan scientifically proven?", a: "No. It is a cultural and religious tradition based on belief. Treat the result as one input among many, and focus on values, communication and shared goals when choosing a life partner." },
];

export default function KundliMilan() {
  const [lang, setLang] = useState("en");
  const [mode, setMode] = useState("birth");
  const [boy, setBoy] = useState(() => newPerson("1995-05-10", "12:00"));
  const [girl, setGirl] = useState(() => newPerson("1997-08-22", "08:30"));
  const [busy, setBusy] = useState(false);
  const reportRef = useRef(null);
  const t = T[lang];
  const li = lang === "hi" ? 1 : 0;

  const out = useMemo(() => {
    const b = resolvePerson(boy, mode), g = resolvePerson(girl, mode);
    if (!b || !g) return null;
    const res = ashtakoota(b, g);
    res.manglik = manglikStatus(Number(boy.manglik), Number(girl.manglik));
    return { b, g, res };
  }, [boy, girl, mode]);

  const names = { boy: boy.name.trim() || t.groom, girl: girl.name.trim() || t.bride };

  const summary = () => {
    if (!out) return "";
    const vk = verdictKey(out.res.total);
    const lines = [
      `${t.reportTitle}: ${names.boy} & ${names.girl}`,
      `${out.res.total} / 36 — ${t.verdict[vk]}`,
      ...out.res.rows.map((r) => `${t.koota[r.key][0]}: ${fmtPts(r.got)}/${r.max}`),
      `${t.dosha.nadi}: ${t.status[out.res.nadiDosha.status]}`,
      `${t.dosha.bhakoot}: ${t.status[out.res.bhakootDosha.status]}`,
      `${t.dosha.manglik}: ${t.status[out.res.manglik.status]}`,
      "calchub-bay.vercel.app/kundli-milan",
    ];
    return lines.join("\n");
  };

  const downloadPdf = async () => {
    if (!reportRef.current) return;
    setBusy(true);
    try {
      const url = await toPng(reportRef.current, { pixelRatio: 2, backgroundColor: "#ffffff" });
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const w = doc.internal.pageSize.getWidth(), h = doc.internal.pageSize.getHeight();
      const ih = (img.height * w) / img.width;
      if (ih <= h * 1.6) {
        // fit on one page, centred
        const scale = Math.min(1, h / ih);
        const dw = w * scale, dh = ih * scale;
        doc.addImage(url, "PNG", (w - dw) / 2, 0, dw, dh);
      } else {
        for (let y = 0, first = true; y < ih - 0.5; y += h, first = false) {
          if (!first) doc.addPage();
          doc.addImage(url, "PNG", 0, -y, w, ih);
        }
      }
      doc.save(`kundli-milan-${names.boy}-${names.girl}.pdf`.replace(/\s+/g, "-").toLowerCase());
    } catch {
      /* image capture blocked */
    } finally {
      setBusy(false);
    }
  };

  const close = mode === "birth" && out && (nearBoundary(out.b.lon) || nearBoundary(out.g.lon));

  return (
    <ToolShell
      full
    //   badge="KUNDLI MILAN TOOL"
      title={lang === "hi" ? "कुंडली मिलान (गुण मिलान)" : "Kundli Milan (Guna Milan)"}
      subtitle={lang === "hi"
        ? "वर और वधू का अष्टकूट गुण मिलान, दोष जाँच और रिपोर्ट, हिंदी और अंग्रेज़ी में।"
        : "Check Ashtakoota marriage compatibility out of 36 gunas, with dosha cancellation checks and a downloadable report."}
      aboutHeading="Kundli Milan"
      about={[
        { title: "How the 36 Gunas are scored", body: "Eight kootas (Varna 1, Vashya 2, Tara 3, Yoni 4, Graha Maitri 5, Gana 6, Bhakoot 7 and Nadi 8) are compared using each person's Moon sign and birth Nakshatra. The points add up to a maximum of 36." },
        { title: "Dosha cancellation (Parihara)", body: "A dosha does not always mean a bad match. This tool checks the commonly cited exceptions for Nadi, Bhakoot and Gana Dosha, and shows plainly whether each dosha is present, cancelled or absent." },
        { title: "Moon position from birth details", body: "Enter the date, time and time zone of birth and the tool calculates the Moon's sidereal longitude with the Lahiri ayanamsa, then derives the Rashi, Nakshatra and Pada. The calculation is accurate to roughly a tenth of a degree." },
        { title: "Hindi and English report", body: "Switch between English and Hindi at any time, then download the report as a PDF or share the summary on WhatsApp. Everything is calculated in your browser, so birth details are never uploaded or stored." },
      ]}
      faqs={faqs}
    >
      <Card className="mb-6">
        <div className="mb-5 grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-bold text-slate-800">{t.langLabel}</p>
            <Tabs value={lang} onChange={setLang} options={[{ value: "en", label: "English" }, { value: "hi", label: "हिन्दी" }]} />
          </div>
          <div>
            <p className="mb-2 text-sm font-bold text-slate-800">{t.modeLabel}</p>
            <Tabs value={mode} onChange={setMode} options={[{ value: "birth", label: t.birthTab }, { value: "star", label: t.starTab }]} />
          </div>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <PersonForm title={t.groom} p={boy} set={setBoy} mode={mode} lang={lang} />
          <PersonForm title={t.bride} p={girl} set={setGirl} mode={mode} lang={lang} />
        </div>
      </Card>

      {out ? (
        <Card>
          {close && <div className="mb-4"><Note tone="amber">{t.close}</Note></div>}
          <div className="mb-5 flex flex-wrap gap-3">
            <PrimaryButton onClick={downloadPdf} disabled={busy}>
              <Download size={17} /> {busy ? t.pdfBusy : t.pdf}
            </PrimaryButton>
            <SmallButton onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(summary())}`, "_blank", "noopener")} className="px-4">
              <MessageCircle size={16} /> {t.wa}
            </SmallButton>
            <CopyButton text={summary} label={t.copy} className="px-4" />
          </div>
          <Report innerRef={reportRef} lang={lang} res={out.res} boy={out.b} girl={out.g} names={names} />
        </Card>
      ) : (
        <Card>
          <Note tone="amber">{lang === "hi" ? "कृपया दोनों की जन्म तिथि और समय भरें (वर्ष 1900 से 2100 के बीच)।" : "Please enter a valid date and time of birth for both people (years 1900 to 2100)."}</Note>
        </Card>
      )}
    </ToolShell>
  );
}
