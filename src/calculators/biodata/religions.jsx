import React from "react";

/*
 * Religion configuration for the biodata maker.
 *  - inv:     blessing / heading lines offered for this religion (keys of INVOCATIONS in fields.js)
 *  - defInv:  the heading used by default when the religion is selected
 *  - symbols: optional symbols offered for this religion
 *  - tpl:     default template id for this religion
 * Nothing religious is hardcoded in the shared page components; they only render what is chosen here.
 */
export const RELIGIONS = {
  hindu: { en: "Hindu", hi: "हिन्दू", inv: ["ganesh", "om", "krishna", "ram", "none", "custom"], defInv: "ganesh", symbols: ["none", "om"], tpl: "golden-floral" },
  muslim: { en: "Muslim", hi: "मुस्लिम", inv: ["bismillah", "bismillah-en", "n786", "none", "custom"], defInv: "bismillah", symbols: ["none", "crescent"], tpl: "islamic-emerald" },
  christian: { en: "Christian", hi: "ईसाई", inv: ["none", "god", "grace", "bless", "custom"], defInv: "none", symbols: ["none", "cross"], tpl: "christian-olive" },
  sikh: { en: "Sikh", hi: "सिख", inv: ["none", "onkar", "satgur", "waheguru", "custom"], defInv: "none", symbols: ["none", "onkar"], tpl: "sikh-kesari" },
  buddhist: { en: "Buddhist", hi: "बौद्ध", inv: ["none", "namo", "buddham", "mani", "custom"], defInv: "none", symbols: ["none", "wheel"], tpl: "buddhist-lotus" },
  jain: { en: "Jain", hi: "जैन", inv: ["none", "jinendra", "arihant", "custom"], defInv: "none", symbols: ["none"], tpl: "jain-saffron" },
  other: { en: "Other", hi: "अन्य", inv: ["none", "almighty", "custom"], defInv: "none", symbols: ["none"], tpl: "other-elegant" },
};

export const RELIGION_KEYS = ["hindu", "muslim", "christian", "sikh", "buddhist", "jain", "other"];

export const SYMBOLS = {
  none: "None",
  om: "Om (ॐ)",
  crescent: "Crescent & star",
  cross: "Cross",
  onkar: "Ik Onkar (ੴ)",
  wheel: "Dharma wheel",
};

// "" for an empty value, a key for anything else. Free text from older saved data maps to a key too.
export function religionKeyOf(text) {
  const s = String(text || "").trim().toLowerCase();
  if (!s) return "";
  if (s.includes("hindu")) return "hindu";
  if (s.includes("muslim") || s.includes("islam")) return "muslim";
  if (s.includes("christian") || s.includes("catholic") || s.includes("protestant")) return "christian";
  if (s.includes("sikh")) return "sikh";
  if (s.includes("buddh")) return "buddhist";
  if (s.includes("jain")) return "jain";
  return "other";
}

// The religion text that appears in the biodata itself.
export function religionDisplay(d, lang) {
  const k = religionKeyOf(d.religion);
  if (!k) return "";
  if (k === "other") return String(d.religionOther || "").trim();
  return lang === "hi" ? RELIGIONS[k].hi : RELIGIONS[k].en;
}

// Pick a font for headings in a script the page font may not cover.
export function scriptStyle(text) {
  if (/[؀-ۿ]/.test(text)) return { fontFamily: "'Noto Naskh Arabic', 'Amiri', serif", fontSize: "1.35em", lineHeight: 1.6 };
  if (/[਀-੿]/.test(text)) return { fontFamily: "'Noto Sans Gurmukhi', 'Noto Sans Devanagari', sans-serif", fontSize: "1.1em" };
  return { fontSize: "1.05em" };
}

/* ---------- optional religious symbols (drawn as small SVGs / glyphs) ---------- */

export function SymbolMark({ kind, color }) {
  const box = { display: "block", margin: "0 auto 0.15em", height: "2.1em", width: "auto" };
  if (kind === "om") return <div style={{ fontSize: "2em", lineHeight: 1.1, color, fontFamily: "'Noto Serif Devanagari', serif" }}>ॐ</div>;
  if (kind === "onkar") return <div style={{ fontSize: "2em", lineHeight: 1.2, color, fontFamily: "'Noto Sans Gurmukhi', sans-serif" }}>ੴ</div>;
  if (kind === "cross")
    return (
      <svg viewBox="-20 -20 40 44" style={box} aria-hidden="true">
        <path d="M-3 -18 H3 V-7 H12 V-1 H3 V20 H-3 V-1 H-12 V-7 H-3Z" fill={color} />
      </svg>
    );
  if (kind === "crescent")
    return (
      <svg viewBox="0 0 52 40" style={box} aria-hidden="true">
        <path d="M24 3 A17 17 0 1 0 24 37 A13 13 0 1 1 24 3Z" fill={color} />
        <path d="M38 12 L40.2 18 L46.5 18.2 L41.6 22 L43.4 28 L38 24.5 L32.6 28 L34.4 22 L29.5 18.2 L35.8 18Z" fill={color} />
      </svg>
    );
  if (kind === "wheel")
    return (
      <svg viewBox="-22 -22 44 44" style={box} aria-hidden="true">
        <circle r="17" fill="none" stroke={color} strokeWidth="2.4" />
        <circle r="4" fill="none" stroke={color} strokeWidth="2" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 -4 V-17" stroke={color} strokeWidth="2" />
            <circle cy="-20.2" r="1.7" fill={color} />
          </g>
        ))}
      </svg>
    );
  return null;
}
