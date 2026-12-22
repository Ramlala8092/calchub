// Sidereal (Lahiri) panchang on top of astronomy-engine (MIT, runs in the browser).
import { Body, Observer, SearchRiseSet, SunPosition, EclipticGeoMoon, AngleFromSun } from "astronomy-engine";

const norm = (d) => ((d % 360) + 360) % 360;
const ayanamsa = (date) => {
  const T = (date.getTime() / 86400000 + 2440587.5 - 2451545) / 36525;
  return 23.85306 + 1.396971 * T + 0.000309 * T * T;
};
const split = (s) => s.split(",");
export const NAK = split("Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati");
const YOGA = split("Vishkumbha,Priti,Ayushman,Saubhagya,Shobhana,Atiganda,Sukarma,Dhriti,Shula,Ganda,Vriddhi,Dhruva,Vyaghata,Harshana,Vajra,Siddhi,Vyatipata,Variyana,Parigha,Shiva,Siddha,Sadhya,Shubha,Shukla,Brahma,Indra,Vaidhriti");
const TITHI = split("Pratipada,Dwitiya,Tritiya,Chaturthi,Panchami,Shashthi,Saptami,Ashtami,Navami,Dashami,Ekadashi,Dwadashi,Trayodashi,Chaturdashi");
const KARANA = split("Bava,Balava,Kaulava,Taitila,Gara,Vanija,Vishti");
const karanaName = (k) => (k === 0 ? "Kimstughna" : k >= 57 ? ["Shakuni", "Chatushpada", "Naga"][k - 57] : KARANA[(k - 1) % 7]);

export function panchangAt(date) {
  const ay = ayanamsa(date);
  const sun = norm(SunPosition(date).elon - ay);
  const moon = norm(EclipticGeoMoon(date).lon - ay);
  const el = norm(moon - sun);
  const t = Math.floor(el / 12) + 1;
  const n = Math.floor(moon / (360 / 27));
  return {
    tithiNo: t,
    tithi: t === 15 ? "Purnima" : t === 30 ? "Amavasya" : TITHI[(t - 1) % 15],
    paksha: t <= 15 ? "Shukla" : "Krishna",
    nakNo: n + 1,
    nakshatra: NAK[n],
    pada: Math.floor((moon % (360 / 27)) / (360 / 108)) + 1,
    yoga: YOGA[Math.floor(norm(sun + moon) / (360 / 27))],
    karana: karanaName(Math.floor(el / 6)),
  };
}

const offset = (ms, tz) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(ms).map((x) => [x.type, +x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms;
};
export const clock = (d, tz) => (d ? d.toLocaleTimeString("en-IN", { timeZone: tz, hour: "2-digit", minute: "2-digit" }) : "None");

const CHOG = split("Udveg,Char,Labh,Amrit,Kaal,Shubh,Rog");
const NIGHT = split("Shubh,Amrit,Char,Rog,Kaal,Labh,Udveg");
const parts = (a, b, names, first) => Array.from({ length: 8 }, (_, i) => ({ name: names[(first + i) % 7], start: new Date(+a + ((b - a) * i) / 8), end: new Date(+a + ((b - a) * (i + 1)) / 8) }));

export function dayInfo(iso, { lat, lon, tz }) {
  const utc = Date.parse(iso + "T00:00:00Z");
  const midnight = new Date(utc - offset(utc, tz));
  const obs = new Observer(lat, lon, 0);
  const find = (body, dir, from, days = 1) => SearchRiseSet(body, obs, dir, from, days)?.date ?? null;
  const rise = find(Body.Sun, 1, midnight);
  const set = rise && find(Body.Sun, -1, rise);
  const next = set && find(Body.Sun, 1, set);
  if (!next) return null;
  const wd = new Date(utc).getUTCDay();
  const day = parts(rise, set, CHOG, [0, 3, 6, 2, 5, 1, 4][wd]);
  const seg = (map) => day[map[wd] - 1];
  const muh = (set - rise) / 15;
  return {
    iso, wd, rise, set, day,
    night: parts(set, next, NIGHT, [0, 2, 4, 6, 1, 3, 5][wd]),
    moonrise: find(Body.Moon, 1, midnight), moonset: find(Body.Moon, -1, midnight),
    rahu: seg([8, 2, 7, 5, 6, 4, 3]), yama: seg([5, 4, 3, 2, 1, 7, 6]), gulika: seg([7, 6, 5, 4, 3, 2, 1]),
    abhijit: wd === 3 ? null : { start: new Date(+rise + muh * 7), end: new Date(+rise + muh * 8) },
    brahma: { start: new Date(rise - 96 * 60000), end: new Date(rise - 48 * 60000) },
    // Combustion limits: Jupiter 11°, Venus 10° from the Sun
    asta: AngleFromSun(Body.Jupiter, rise) < 11 || AngleFromSun(Body.Venus, rise) < 10,
  };
}