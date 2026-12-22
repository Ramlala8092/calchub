import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Download, Eye, EyeOff, FileImage, Printer, RotateCcw, Trash2, Upload, ShieldCheck, X } from "lucide-react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import { Link } from "react-router-dom";
import { biodataLanding } from "../data/biodataLanding";
import ToolShell, { Card, Field, TextField, SelectField, Tabs, PrimaryButton, SmallButton, Note, inputClass } from "../components/ToolShell";
import { TEMPLATES, TemplateThumb, Frame, W, H, templatesForReligion } from "./biodata/templates";
import { EXTRA_TEMPLATES, ExtraFrame, ExtraThumb } from "./biodata/extraTemplate";
import { SECTIONS, EXTRA, INVOCATIONS, MANDATORY, SAMPLE, SAMPLE_PHOTO } from "./biodata/fields";
import { RELIGIONS, RELIGION_KEYS, SYMBOLS, SymbolMark, religionKeyOf, religionDisplay, scriptStyle } from "./biodata/religions";

const STORE = "calchub-biodata-v1";
const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=Lora:wght@400;600;700&family=Playfair+Display:wght@400;600;700&family=Poppins:wght@400;500;600&family=Noto+Serif+Devanagari:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;500;600&family=Noto+Naskh+Arabic:wght@400;600;700&family=Noto+Sans+Gurmukhi:wght@400;600;700&display=swap";

const MAX_GALLERY = 2;

const DEFAULT_TITLE = "Marriage Biodata Maker – Free, With Photo, PDF | CalcHub";
const DEFAULT_DESCRIPTION =
  "Make a marriage biodata online for free. Add photo, pick from 40+ templates, choose Hindi or English and download PDF or image without watermark.";

const faqs = [
  { q: "How do I make a marriage biodata online?", a: "Fill in your personal, education, family and contact details, add a photo, choose one of the 40+ templates and press Download. The preview updates as you type." },
  { q: "Can I make the biodata in Hindi?", a: "Yes. Switch the language to Hindi and all the headings and labels change to Hindi. Type your answers in Hindi too if you want the whole page in Hindi." },
  { q: "What information should a marriage biodata include?", a: "Name, date and place of birth, height, religion and community, education, occupation, family details, contact details and a short note about expectations. Add horoscope details such as rashi, nakshatra and manglik if your family uses them." },
  { q: "Is my photo or personal information uploaded anywhere?", a: "No. Everything is created in your browser. Your photo and details are saved only on your own device so you can come back later, and you can clear them any time." },
  { q: "Will all my details fit on one page?", a: "Yes. The text size adjusts automatically so the biodata fits a single A4 page. Remove fields you do not need to keep the text larger." },
  { q: "Can I remove a detail like blood group?", a: "Yes. Every optional field has a clear button (X) that empties it, and an eye button that hides it without deleting it. Empty or hidden fields, including their labels, are left out of the preview, PDF, image and print." },
  { q: "Can I add more photos at the bottom?", a: "Yes. In the Template & photo tab you can add one or two extra pictures, for example a family photo or a full-length photo. They appear in a row at the bottom of the biodata." },
  { q: "Are the templates different for each religion?", a: "Yes. Choose your religion and the heading, blessing and designs change to suit it, for example a Hindu, Muslim, Christian, Sikh, Buddhist or Jain style. The religious heading and symbol are optional and can be changed or removed." },
  { q: "In which formats can I download it?", a: "As a print-ready A4 PDF or a high-quality PNG image that you can share on WhatsApp. You can also print it directly." },
];

const ageFrom = (dob) => {
  if (!dob) return "";
  const [y, m, d] = dob.split("-").map(Number);
  if (!y) return "";
  const n = new Date();
  let a = n.getFullYear() - y;
  if (n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < d)) a--;
  return a > 0 && a < 100 ? a : "";
};
const fmtDob = (dob, lang) => {
  if (!dob) return "";
  const [y, m, d] = dob.split("-").map(Number);
  if (!y) return "";
  return new Date(y, m - 1, d).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" });
};
const fmtTob = (t) => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

function buildSections(d, lang) {
  const L = (f) => (lang === "hi" ? f.hi : f.en);
  return SECTIONS.map((s) => {
    const rows = [];
    s.fields.forEach((f) => {
      let v = d[f.k];
      if (f.k === "dob") {
        v = fmtDob(d.dob, lang);
        if (v) {
          rows.push([L(f), v]);
          const age = ageFrom(d.dob);
          if (age) rows.push([lang === "hi" ? "आयु" : "Age", `${age} ${lang === "hi" ? "वर्ष" : "Years"}`]);
        }
        return;
      }
      if (f.k === "tob") v = fmtTob(d.tob);
      // an empty field adds no row, so its label (for example "Blood Group") never appears in the biodata
      if (v && String(v).trim()) rows.push([L(f), String(v).trim()]);
    });
    return { id: s.id, title: L(s), rows };
  }).filter((s) => s.rows.length);
}

/* ---------- page pieces ---------- */

function PhotoBox({ src, shape, w, t, zoom, ox, oy }) {
  if (!src) return null;
  const dims = { rect: [w, w * 1.25], round: [w, w], oval: [w, w * 1.3], arch: [w, w * 1.3] }[shape] || [w, w * 1.25];
  const radius = { rect: "0.4em", round: "50%", oval: "50%", arch: `${w}em ${w}em 0.4em 0.4em` }[shape];
  return (
    <div style={{ width: `${dims[0]}em`, height: `${dims[1]}em`, borderRadius: radius, overflow: "hidden", border: `0.25em solid ${t.page.accent}`, boxShadow: `0 0 0 0.18em ${t.page.soft}`, flexShrink: 0, background: t.page.soft, boxSizing: "content-box" }}>
      <img src={src} alt="" crossOrigin="anonymous" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transform: `translate(${ox}%, ${oy}%) scale(${zoom})` }} />
    </div>
  );
}

const Divider = ({ t }) => (
  <div style={{ display: "flex", alignItems: "center", gap: "0.6em", margin: "0.35em auto 0", width: "70%" }}>
    <span style={{ flex: 1, height: 1.5, background: t.page.accent, opacity: 0.7 }} />
    <span style={{ width: "0.5em", height: "0.5em", background: t.page.accent, transform: "rotate(45deg)" }} />
    <span style={{ flex: 1, height: 1.5, background: t.page.accent, opacity: 0.7 }} />
  </div>
);

function Rows({ rows, t, cols = 2, stacked }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, columnGap: "1.6em" }}>
      {rows.map(([l, v]) => (
        <div key={l} style={{ display: "flex", flexDirection: stacked ? "column" : "row", gap: stacked ? "0.05em" : "0.4em", padding: "0.17em 0", lineHeight: 1.35 }}>
          <span style={{ width: stacked ? "auto" : "7.6em", flexShrink: 0, fontWeight: 600, color: t.page.accent, fontSize: stacked ? "0.88em" : "1em" }}>{l}</span>
          <span style={{ flex: 1, minWidth: 0, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{stacked ? v : `: ${v}`}</span>
        </div>
      ))}
    </div>
  );
}

function Block({ title, children, t, variant }) {
  const base = { marginTop: "0.8em" };
  if (variant === "pill")
    return (
      <div style={base}>
        <div style={{ display: "inline-block", background: t.page.accent, color: t.page.onAccent || "#fff", fontWeight: 700, fontSize: "1.02em", padding: "0.12em 0.9em", borderRadius: 999, marginBottom: "0.3em" }}>{title}</div>
        {children}
      </div>
    );
  if (variant === "center")
    return (
      <div style={base}>
        <div style={{ textAlign: "center", fontWeight: 700, fontSize: "1.1em", color: t.page.head, marginBottom: "0.25em" }}>
          <span style={{ display: "inline-block", borderBottom: `1.5px solid ${t.page.accent}`, padding: "0 1.2em 0.1em" }}>{title}</span>
        </div>
        {children}
      </div>
    );
  return (
    <div style={base}>
      <div style={{ fontWeight: 700, fontSize: "1.1em", color: t.page.head, borderBottom: `1.5px solid ${t.page.accent}`, paddingBottom: "0.1em", marginBottom: "0.3em" }}>{title}</div>
      {children}
    </div>
  );
}

function TextBlock({ title, text, t, variant }) {
  if (!text || !text.trim()) return null;
  return (
    <Block title={title} t={t} variant={variant}>
      <div style={{ lineHeight: 1.45, whiteSpace: "pre-line", textAlign: variant === "center" ? "center" : "left" }}>{text.trim()}</div>
    </Block>
  );
}

function PageContent({ t, d, lang, inv, sym, photo, shape, zoom, ox, oy }) {
  const secs = buildSections(d, lang);
  const title = lang === "hi" ? "विवाह बायोडाटा" : "Marriage Biodata";
  const sub = [d.occ, d.company].filter((x) => x && x.trim()).join(" · ");
  const extras = EXTRA.map((e) => [lang === "hi" ? e.hi : e.en, d[e.k]]);
  const ph = (w) => <PhotoBox src={photo} shape={shape} w={w} t={t} zoom={zoom} ox={ox} oy={oy} />;
  const showSym = sym && sym !== "none";
  const InvLine = inv || showSym ? (
    <div style={{ textAlign: "center", fontWeight: 600, color: t.page.head }}>
      {showSym && <SymbolMark kind={sym} color={t.page.head} />}
      {inv && <div dir="auto" style={scriptStyle(inv)}>{inv}</div>}
    </div>
  ) : null;
  const nameEl = (size, align) => (
    <div style={{ textAlign: align }}>
      <div style={{ fontSize: `${size}em`, fontWeight: 700, color: t.page.head, lineHeight: 1.15 }}>{d.name || (lang === "hi" ? "नाम" : "Your Name")}</div>
      {sub && <div style={{ marginTop: "0.2em", opacity: 0.85 }}>{sub}</div>}
    </div>
  );
  const personal = secs.find((s) => s.id === "personal"), edu = secs.find((s) => s.id === "edu"), fam = secs.find((s) => s.id === "family"), con = secs.find((s) => s.id === "contact");
  const blocks = (variant, cols, only) =>
    (only || secs).map((s) => (
      <Block key={s.id} title={s.title} t={t} variant={variant}><Rows rows={s.rows} t={t} cols={cols} /></Block>
    ));
  const extraBlocks = (variant) => extras.map(([l, v]) => <TextBlock key={l} title={l} text={v} t={t} variant={variant} />);

  if (t.layout === "banner") {
    const left = [personal, edu].filter(Boolean), right = [fam, con].filter(Boolean);
    return (
      <>
        {InvLine}
        <div style={{ display: "flex", alignItems: "center", gap: "1.3em", background: t.page.accent, color: t.page.onAccent || "#fff", borderRadius: "0.9em", padding: "0.9em 1.3em", marginTop: "0.5em" }}>
          {ph(7.4)}
          <div>
            <div style={{ fontSize: "0.95em", opacity: 0.9, letterSpacing: "0.05em" }}>{title}</div>
            <div style={{ fontSize: "2em", fontWeight: 700, lineHeight: 1.15 }}>{d.name || (lang === "hi" ? "नाम" : "Your Name")}</div>
            {sub && <div style={{ marginTop: "0.2em", opacity: 0.92 }}>{sub}</div>}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1.8em", alignItems: "start" }}>
          <div>{blocks("pill", 1, left)}</div>
          <div>{blocks("pill", 1, right)}{extraBlocks("pill")}</div>
        </div>
      </>
    );
  }

  if (t.layout === "sidebar") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "31% 1fr", gap: "1.5em", alignItems: "start" }}>
        <div style={{ background: t.page.soft, borderRadius: "0.8em", padding: "1.1em 0.9em", display: "flex", flexDirection: "column", alignItems: "center" }}>
          {ph(9)}
          <div style={{ marginTop: "0.8em" }}>{nameEl(1.45, "center")}</div>
          {con && <div style={{ width: "100%", marginTop: "0.6em" }}><Block title={con.title} t={t}><Rows rows={con.rows} t={t} cols={1} stacked /></Block></div>}
          {extraBlocks("line").slice(0, 1)}
        </div>
        <div>
          {InvLine}
          <div style={{ textAlign: "center", fontSize: "1.9em", fontWeight: 700, color: t.page.head }}>{title}</div>
          <Divider t={t} />
          {[personal, edu, fam].filter(Boolean).map((s) => <Block key={s.id} title={s.title} t={t}><Rows rows={s.rows} t={t} cols={1} /></Block>)}
          {extraBlocks("line").slice(1)}
        </div>
      </div>
    );
  }

  if (t.layout === "centered") {
    return (
      <>
        {InvLine}
        <div style={{ textAlign: "center", fontSize: "1.9em", fontWeight: 700, color: t.page.head, marginTop: "0.1em" }}>{title}</div>
        <Divider t={t} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "0.7em" }}>
          {ph(8.4)}
          <div style={{ marginTop: "0.6em" }}>{nameEl(1.8, "center")}</div>
        </div>
        {blocks("center", 2)}
        {extraBlocks("center")}
      </>
    );
  }

  // classic
  return (
    <>
      {InvLine}
      <div style={{ textAlign: "center", fontSize: "2em", fontWeight: 700, color: t.page.head, marginTop: "0.1em" }}>{title}</div>
      <Divider t={t} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1.4em", marginTop: "0.7em" }}>
        {nameEl(1.9, "left")}
        {ph(8)}
      </div>
      {blocks("line", 2)}
      {extraBlocks("line")}
    </>
  );
}

/* ---------- bottom pictures (family photo, full-length photo, etc.) ---------- */

function Gallery({ images, t, h }) {
  if (!images.length) return null;
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: "0.9em", marginTop: "0.9em" }}>
      {images.map((src, i) => (
        <div key={i} style={{ flex: 1, maxWidth: images.length === 1 ? "70%" : "50%", height: `${h}em`, borderRadius: "0.6em", overflow: "hidden", border: `0.2em solid ${t.page.accent}`, boxSizing: "border-box", background: t.page.soft }}>
          <img src={src} alt="" crossOrigin="anonymous" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
      ))}
    </div>
  );
}

/* ---------- page wrapper with auto-fit ---------- */

const Page = React.forwardRef(function Page({ t, onFit, gallery, galleryH, ...rest }, ref) {
  const content = useRef(null);
  const fit = useCallback(() => {
    const el = content.current;
    if (!el) return;
    let fs = 17.5;
    el.style.fontSize = fs + "px";
    while (el.scrollHeight > el.clientHeight + 1 && fs > 7) {
      fs -= 0.3;
      el.style.fontSize = fs + "px";
    }
    onFit && onFit(fs, el.scrollHeight > el.clientHeight + 1);
  }, [onFit]);
  useLayoutEffect(fit, [fit, t, rest.d, rest.lang, rest.inv, rest.sym, rest.photo, rest.shape, rest.zoom, rest.ox, rest.oy, gallery, galleryH]);
  useEffect(() => { if (document.fonts?.ready) document.fonts.ready.then(fit); }, [fit]);

  const f = t.frame;
  const padX = f.inset + (f.corner ? 52 : 38);
  const padTop = f.inset + (f.corner ? 48 : 36) + (f.top === "crown" ? 26 : 0);
  const padBottom = padTop + (f.corner === "floral" ? 34 * (f.cornerSize || 1) : 0);
  return (
    <div ref={ref} style={{ position: "relative", width: W, height: H, background: t.page.bg, color: t.page.ink, fontFamily: t.page.font, overflow: "hidden" }}>
      {t.extra ? <ExtraFrame t={t} /> : <Frame t={t} id={`pg-${t.id}`} />}
      <div ref={content} style={{ position: "absolute", left: padX, right: padX, top: padTop, bottom: padBottom, overflow: "hidden" }}>
        <PageContent t={t} {...rest} />
        <Gallery images={gallery || []} t={t} h={galleryH || 10} />
      </div>
    </div>
  );
});

/* ---------- small field buttons ---------- */

// Only decides whether a value appears in the biodata. The input itself stays visible and keeps its value.
function VisToggle({ shown, onToggle, label }) {
  const Icon = shown ? Eye : EyeOff;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={shown}
      aria-label={`${label}: ${shown ? "shown in biodata, click to hide" : "hidden from biodata, click to show"}`}
      title={shown ? "Shown in biodata (click to hide)" : "Hidden from biodata (click to show)"}
      className={`absolute right-0 top-[-3px] inline-flex h-7 w-7 items-center justify-center rounded-lg transition ${shown ? "text-blue-600 hover:bg-blue-50" : "bg-slate-200 text-slate-500 hover:bg-slate-300"}`}
    >
      <Icon size={16} />
    </button>
  );
}

// Empties the field. An empty field adds no row, so its label is removed from the biodata as well.
function ClearBtn({ onClear, label, hasValue }) {
  return (
    <button
      type="button"
      onClick={onClear}
      disabled={!hasValue}
      aria-label={`Clear ${label}`}
      title={hasValue ? `Clear ${label} (removes it from the biodata)` : "Nothing to clear"}
      className={`absolute right-8 top-[-3px] inline-flex h-7 w-7 items-center justify-center rounded-lg transition ${hasValue ? "text-red-500 hover:bg-red-50" : "cursor-default text-slate-300"}`}
    >
      <X size={16} />
    </button>
  );
}

/* ---------- main tool ---------- */

const loadStore = () => {
  try { return JSON.parse(localStorage.getItem(STORE) || "null"); } catch { return null; }
};

const resizeImage = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const max = 900, s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.88));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });

export default function MarriageBiodataMaker({ landing } = {}) {
  const saved = useMemo(loadStore, []);
  const [data, setData] = useState(() => {
    const base = saved?.data || { ...SAMPLE, ...(landing?.religionKey ? { religion: RELIGIONS[landing.religionKey].en } : {}) };
    // religion used to be free text: map old values onto the new list, keeping unknown ones under "Other"
    const k = religionKeyOf(base.religion);
    if (k === "other" && base.religion !== "Other") return { ...base, religion: "Other", religionOther: base.religionOther || base.religion };
    if (k && k !== "other") return { ...base, religion: RELIGIONS[k].en };
    return base;
  });
  const startKey = religionKeyOf(data.religion) || "other";
  const [tplId, setTplId] = useState(saved?.tpl || RELIGIONS[startKey].tpl);
  const [lang, setLang] = useState(saved?.lang || landing?.lang || "en");
  const [invKey, setInvKey] = useState(saved?.inv || RELIGIONS[startKey].defInv);
  const [sym, setSym] = useState(saved?.sym || "none");
  const [hidden, setHidden] = useState(saved?.hidden || {});
  const [customInv, setCustomInv] = useState(saved?.customInv || "");
  const [shape, setShape] = useState(saved?.shape || "default");
  const [photo, setPhoto] = useState(saved?.photo === undefined ? SAMPLE_PHOTO : saved.photo);
  const [gallery, setGallery] = useState(saved?.gallery || []);
  const [galleryH, setGalleryH] = useState(saved?.galleryH || 10);
  const [zoom, setZoom] = useState(1);
  const [ox, setOx] = useState(0);
  const [oy, setOy] = useState(0);
  const [tab, setTab] = useState("design");
  const [busy, setBusy] = useState("");
  const [fitInfo, setFitInfo] = useState({ fs: 15, over: false });
  const [scale, setScale] = useState(0.55);
  const wrapRef = useRef(null);
  const pageRef = useRef(null);

  // religion decides which templates, headings and symbols are on offer
  const rk = religionKeyOf(data.religion);
  const R = RELIGIONS[rk || "other"];
  const baseGroups = useMemo(() => templatesForReligion(rk || "other"), [rk]);
  const tplGroups = useMemo(() => ({ ...baseGroups, all: [...baseGroups.all, ...EXTRA_TEMPLATES] }), [baseGroups]);
  const t = tplGroups.all.find((x) => x.id === tplId) || TEMPLATES.find((x) => x.id === R.tpl) || TEMPLATES[0];

  // "none" lets anyone remove the top heading (for example the Ganesh line) completely
  const invKeys = ["none", ...R.inv.filter((k) => k !== "none")];
  const effInv = invKeys.includes(invKey) ? invKey : R.defInv;
  const effSym = R.symbols.includes(sym) ? sym : "none";
  const invText = effInv === "none" ? "" : effInv === "custom" ? customInv : INVOCATIONS.find((i) => i.k === effInv)?.text || "";
  const useShape = shape === "default" ? t.photo : shape;
  const set = (k) => (v) => setData((d) => ({ ...d, [k]: v }));

  const applyReligionDefaults = (key) => {
    const C = RELIGIONS[key || "other"];
    setTplId(C.tpl); setInvKey(C.defInv); setSym("none");
  };
  const changeReligion = (label) => {
    const nk = religionKeyOf(label);
    setData((d) => ({ ...d, religion: label }));
    if (nk !== rk) applyReligionDefaults(nk);
  };

  // each landing page applies its own language and religion, even with saved data
  useEffect(() => {
    if (!landing) return;
    if (landing.lang) setLang(landing.lang);
    const key = landing.religionKey;
    if (key && key !== rk) changeReligion(RELIGIONS[key].en);
  }, [landing]);

  // SEO: page title and meta description
  useEffect(() => {
    document.title = landing?.title || DEFAULT_TITLE;
    document.querySelector('meta[name="description"]')?.setAttribute("content", landing?.description || DEFAULT_DESCRIPTION);
  }, [landing]);

  const isShown = (k) => !hidden[k];
  const toggleShown = (k) => setHidden((h) => ({ ...h, [k]: !h[k] }));
  const setAllShown = (keys, shown) => setHidden((h) => { const n = { ...h }; keys.forEach((k) => { if (shown) delete n[k]; else n[k] = true; }); return n; });

  // what the biodata actually shows: hidden optional fields are blanked here, the form data is untouched
  const view = useMemo(() => {
    const v = { ...data };
    Object.keys(hidden).forEach((k) => { if (hidden[k] && !MANDATORY.includes(k)) v[k] = ""; });
    v.religion = religionDisplay(data, lang);
    return v;
  }, [data, hidden, lang]);

  // fonts
  useEffect(() => {
    if (document.getElementById("biodata-fonts")) return;
    const l = document.createElement("link");
    l.id = "biodata-fonts"; l.rel = "stylesheet"; l.href = FONT_URL;
    document.head.appendChild(l);
  }, []);

  // autosave in this browser (drops the pictures first if the browser storage is full)
  useEffect(() => {
    const id = setTimeout(() => {
      const trySave = (o) => { try { localStorage.setItem(STORE, JSON.stringify(o)); return true; } catch { return false; } };
      const base = { data, tpl: tplId, lang, inv: invKey, sym, hidden, customInv, shape, galleryH };
      trySave({ ...base, photo, gallery }) || trySave({ ...base, photo }) || trySave(base);
    }, 500);
    return () => clearTimeout(id);
  }, [data, tplId, lang, invKey, sym, hidden, customInv, shape, photo, gallery, galleryH]);

  // keep the preview sized to its column
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / W));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onFit = useCallback((fs, over) => setFitInfo((p) => (p.fs === fs && p.over === over ? p : { fs, over })), []);

  const onPhoto = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) return;
    try { setPhoto(await resizeImage(f)); setZoom(1); setOx(0); setOy(0); } catch { /* unreadable image */ }
  };

  const onGallery = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    const room = MAX_GALLERY - gallery.length;
    const out = [];
    for (const f of files.slice(0, Math.max(room, 0))) {
      if (!f.type.startsWith("image/")) continue;
      try { out.push(await resizeImage(f)); } catch { /* unreadable image */ }
    }
    if (out.length) setGallery((g) => [...g, ...out].slice(0, MAX_GALLERY));
  };

  const render = async () => {
    if (document.fonts?.ready) await document.fonts.ready;
    return toPng(pageRef.current, { pixelRatio: 2, cacheBust: true, width: W, height: H });
  };
  const run = async (kind) => {
    // open the print window immediately, while it still counts as a user click
    const w = kind === "print" ? window.open("", "_blank") : null;
    setBusy(kind);
    try {
      const url = await render();
      const base = `marriage-biodata-${(data.name || "calchub").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
      if (kind === "png") {
        const a = document.createElement("a"); a.href = url; a.download = `${base}.png`; a.click();
      } else if (kind === "pdf") {
        const pdf = new jsPDF("p", "mm", "a4");
        pdf.addImage(url, "PNG", 0, 0, 210, 297, undefined, "FAST");
        pdf.save(`${base}.pdf`);
      } else if (w) {
        w.document.write(`<html><head><title>Marriage Biodata</title><style>@page{size:A4;margin:0}html,body{margin:0}img{width:100vw;display:block}</style></head><body><img src="${url}" onload="setTimeout(function(){window.print()},200)"/></body></html>`);
        w.document.close();
      }
    } catch {
      w?.close(); // export failed, button re-enables
    }
    setBusy("");
  };

  const reset = () => { setData({ ...SAMPLE }); setPhoto(SAMPLE_PHOTO); setGallery([]); applyReligionDefaults(religionKeyOf(SAMPLE.religion)); };
  const clear = () => { setData({}); setPhoto(""); setGallery([]); };

  const religionSelect = (
    <SelectField
      label={lang === "hi" ? "धर्म / Religion" : "Religion"}
      value={rk ? R.en : ""}
      onChange={changeReligion}
      options={[{ value: "", label: "Select religion" }, ...RELIGION_KEYS.map((k) => ({ value: RELIGIONS[k].en, label: RELIGIONS[k].en }))]}
    />
  );
  const religionOther = rk === "other" && (
    <TextField label="Specify religion (optional)" value={data.religionOther || ""} onChange={set("religionOther")} />
  );

  const renderInput = (f) => {
    const L = lang === "hi" ? `${f.hi} / ${f.en}` : f.en;
    if (f.opts) return <SelectField label={L} value={data[f.k] || ""} onChange={set(f.k)} options={["", ...f.opts]} />;
    if (f.type === "date" || f.type === "time") return <Field label={L} type={f.type} value={data[f.k] || ""} onChange={set(f.k)} />;
    if (f.multi) return <TextField label={L} rows={2} value={data[f.k] || ""} onChange={set(f.k)} />;
    return <TextField label={L} value={data[f.k] || ""} onChange={set(f.k)} placeholder={f.ph} />;
  };

  // every optional field gets a clear (X) button and an eye button
  const renderField = (f) => {
    if (f.k === "religion") return <React.Fragment key={f.k}><div>{religionSelect}</div>{religionOther && <div>{religionOther}</div>}</React.Fragment>;
    return (
      <div key={f.k} className={`relative ${f.multi ? "sm:col-span-2" : ""}`}>
        {renderInput(f)}
        {!MANDATORY.includes(f.k) && (
          <>
            <ClearBtn label={f.en} hasValue={!!String(data[f.k] || "").trim()} onClear={() => set(f.k)("")} />
            <VisToggle shown={isShown(f.k)} onToggle={() => toggleShown(f.k)} label={f.en} />
          </>
        )}
      </div>
    );
  };

  const VisBar = ({ keys }) => (
    <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
      <span className="inline-flex items-center gap-1.5 font-semibold"><Eye size={14} className="text-blue-600" /> Use X to clear a field, or the eye to hide it. Empty and hidden fields do not appear in the biodata.</span>
      <span className="ml-auto flex gap-2">
        <button type="button" onClick={() => setAllShown(keys, true)} className="rounded-lg bg-white px-2.5 py-1 font-bold text-blue-700 ring-1 ring-slate-200 hover:bg-blue-50">Show all</button>
        <button type="button" onClick={() => setAllShown(keys, false)} className="rounded-lg bg-white px-2.5 py-1 font-bold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100">Hide all</button>
      </span>
    </div>
  );
  const optionalKeys = (fields) => fields.map((f) => f.k).filter((k) => !MANDATORY.includes(k));

  const tabs = [{ value: "design", label: "Template & photo" }, { value: "name", label: "Name" }, ...SECTIONS.map((s) => ({ value: s.id, label: s.en.split(" & ")[0] })), { value: "more", label: "About & expectations" }];
  const sec = SECTIONS.find((s) => s.id === tab);

  const templateLists = [
    [`Designed for ${R.en === "Other" ? "all faiths" : R.en + " biodata"}`, tplGroups.specific],
    ["New 2D & 3D designs", EXTRA_TEMPLATES],
    ["Universal designs", tplGroups.universal],
  ];

  return (
    <ToolShell
      full
      badge={landing?.badge || "MARRIAGE BIODATA MAKER TOOL"}
      title={landing?.h1 || "Marriage Biodata Maker"}
      subtitle={landing?.subtitle || "Fill in your details, add photos and pick from 40+ templates, including 2D and 3D designs. Download a print-ready biodata in English or Hindi."}
      aboutHeading="About Marriage Biodata"
      about={landing?.about || [
        { title: "What a good biodata includes", body: "Start with your name and photo, then add birth details, height, community, education, work, family and contact information. A short note about yourself and what you look for in a partner helps families understand you better." },
        { title: "Private and free", body: "Your details and photos are used only inside your browser to build the page. Nothing is uploaded, and you can clear everything with one click." },
      ]}
      faqs={landing?.faqs || faqs}
      faqDescription="Answers to common questions about making a marriage biodata online."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
        <Card>
          <Tabs value={tab} onChange={setTab} options={tabs} />

          {tab === "design" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {religionSelect}
                {religionOther}
                <p className="self-end pb-3 text-xs text-slate-500 sm:col-span-2">Your religion sets the default design and the heading at the top. You can change both below, or choose "None" to leave the heading out.</p>
              </div>
              {templateLists.map(([title, list]) => list.length > 0 && (
                <div key={title}>
                  <p className="mb-3 text-sm font-bold text-slate-800">{title} ({list.length})</p>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                    {list.map((x) => (
                      <button key={x.id} type="button" onClick={() => setTplId(x.id)} className="text-left" aria-label={x.name} aria-pressed={x.id === t.id}>
                        {x.extra ? <ExtraThumb t={x} active={x.id === t.id} /> : <TemplateThumb t={x} active={x.id === t.id} />}
                        <span className={`mt-1.5 block text-[11px] font-bold leading-tight ${x.id === t.id ? "text-blue-700" : "text-slate-600"}`}>{x.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField label="Language of headings" value={lang} onChange={setLang} options={[{ value: "en", label: "English" }, { value: "hi", label: "हिन्दी (Hindi)" }]} />
                <SelectField
                  label="Top blessing / heading (optional)"
                  value={effInv}
                  onChange={setInvKey}
                  options={invKeys.map((k) => ({ value: k, label: k === "none" ? "None (no heading)" : INVOCATIONS.find((i) => i.k === k)?.label || k }))}
                />
                {effInv === "custom" && <TextField label="Your custom text" value={customInv} onChange={setCustomInv} />}
                {R.symbols.length > 1 && <SelectField label="Religious symbol (optional)" value={effSym} onChange={setSym} options={R.symbols.map((k) => ({ value: k, label: SYMBOLS[k] }))} />}
                <SelectField label="Photo shape" value={shape} onChange={setShape} options={[{ value: "default", label: "Template default" }, { value: "rect", label: "Rectangle" }, { value: "round", label: "Round" }, { value: "oval", label: "Oval" }, { value: "arch", label: "Arch" }]} />
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-3 flex items-center justify-between text-sm font-bold text-slate-800">Photo
                  <span className="relative inline-block h-7 w-7"><VisToggle shown={isShown("photo")} onToggle={() => toggleShown("photo")} label="Photo" /></span>
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
                    <Upload size={16} /> Upload photo
                    <input type="file" accept="image/*" className="hidden" onChange={onPhoto} />
                  </label>
                  {photo && <SmallButton onClick={() => setPhoto("")}><Trash2 size={14} /> Remove photo</SmallButton>}
                </div>
                {photo && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {[["Zoom", zoom, setZoom, 1, 3, 0.05], ["Move left / right", ox, setOx, -40, 40, 1], ["Move up / down", oy, setOy, -40, 40, 1]].map(([l, v, fn, mn, mx, st]) => (
                      <label key={l} className="text-xs font-bold text-slate-600">{l}
                        <input type="range" min={mn} max={mx} step={st} value={v} onChange={(e) => fn(Number(e.target.value))} className="mt-2 w-full" />
                      </label>
                    ))}
                  </div>
                )}
                <p className="mt-3 text-xs text-slate-500">The placeholder portrait is only a sample. Upload your own photo for the final biodata.</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-1 flex items-center justify-between text-sm font-bold text-slate-800">Bottom pictures (optional)
                  <span className="relative inline-block h-7 w-7"><VisToggle shown={isShown("gallery")} onToggle={() => toggleShown("gallery")} label="Bottom pictures" /></span>
                </p>
                <p className="mb-3 text-xs text-slate-500">Add one or two pictures, such as a family photo or a full-length photo. They appear in a row at the bottom of the biodata.</p>
                <div className="flex flex-wrap items-center gap-3">
                  {gallery.length < MAX_GALLERY && (
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
                      <Upload size={16} /> Add picture ({gallery.length}/{MAX_GALLERY})
                      <input type="file" accept="image/*" multiple className="hidden" onChange={onGallery} />
                    </label>
                  )}
                  {gallery.length > 0 && <SmallButton onClick={() => setGallery([])}><Trash2 size={14} /> Remove all</SmallButton>}
                </div>
                {gallery.length > 0 && (
                  <>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {gallery.map((src, i) => (
                        <div key={i} className="relative h-20 w-20 overflow-hidden rounded-lg border border-slate-300 bg-white">
                          <img src={src} alt={`Bottom picture ${i + 1}`} className="h-full w-full object-cover" />
                          <button type="button" onClick={() => setGallery((g) => g.filter((_, j) => j !== i))} aria-label={`Remove picture ${i + 1}`} className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-red-600 shadow hover:bg-white">
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <label className="mt-4 block text-xs font-bold text-slate-600">Picture height
                      <input type="range" min={6} max={16} step={0.5} value={galleryH} onChange={(e) => setGalleryH(Number(e.target.value))} className="mt-2 w-full" />
                    </label>
                  </>
                )}
              </div>
            </div>
          )}

          {tab === "name" && (
            <div className="space-y-4">
              <TextField label={lang === "hi" ? "पूरा नाम / Full name" : "Full name"} value={data.name || ""} onChange={set("name")} placeholder="e.g. Aarav Sharma" />
              <Note>The name appears at the top of your biodata beside the photo. Fill the other tabs and leave out anything you do not want to show. Empty fields are skipped.</Note>
            </div>
          )}

          {sec && (<>
            <VisBar keys={optionalKeys(sec.fields)} />
            <div className="grid gap-4 sm:grid-cols-2">{sec.fields.map(renderField)}</div>
          </>)}

          {tab === "more" && (
            <div>
              <VisBar keys={EXTRA.map((e) => e.k)} />
              <div className="space-y-4">
                {EXTRA.map((e) => (
                  <div key={e.k} className="relative">
                    <TextField label={lang === "hi" ? `${e.hi} / ${e.en}` : e.en} rows={3} value={data[e.k] || ""} onChange={set(e.k)} />
                    <ClearBtn label={e.en} hasValue={!!String(data[e.k] || "").trim()} onClear={() => set(e.k)("")} />
                    <VisToggle shown={isShown(e.k)} onToggle={() => toggleShown(e.k)} label={e.en} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
            <SmallButton onClick={reset}><RotateCcw size={14} /> Load sample details</SmallButton>
            <SmallButton onClick={clear}><Trash2 size={14} /> Clear everything</SmallButton>
          </div>
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-blue-600" />
            <p>Your details and photos stay in your browser. They are saved on this device only so you can continue later.</p>
          </div>
        </Card>

        <div className="xl:sticky xl:top-4">
          <Card className="!p-4 md:!p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm font-extrabold text-slate-900">Live preview · {t.name}</p>
              <span className="text-xs font-semibold text-slate-500">A4</span>
            </div>
            <div ref={wrapRef} className="w-full">
              <div style={{ width: W * scale, height: H * scale, margin: "0 auto", boxShadow: "0 6px 24px rgba(15,23,42,0.18)", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "top left" }}>
                  <Page ref={pageRef} t={t} d={view} lang={lang} inv={invText} sym={effSym} photo={isShown("photo") ? photo : ""} gallery={isShown("gallery") ? gallery : []} galleryH={galleryH} shape={useShape} zoom={zoom} ox={ox} oy={oy} onFit={onFit} />
                </div>
              </div>
            </div>
            {fitInfo.over && <div className="mt-3"><Note tone="amber">There is too much text for one page. Shorten the long fields, remove some details or use smaller bottom pictures.</Note></div>}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <PrimaryButton onClick={() => run("pdf")} disabled={!!busy}><Download size={16} /> {busy === "pdf" ? "Preparing…" : "Download PDF"}</PrimaryButton>
              <SmallButton onClick={() => run("png")} disabled={!!busy} className="py-3.5"><FileImage size={15} /> {busy === "png" ? "Preparing…" : "Save image"}</SmallButton>
              <SmallButton onClick={() => run("print")} disabled={!!busy} className="py-3.5"><Printer size={15} /> Print</SmallButton>
            </div>
            <p className="mt-3 text-xs text-slate-500">Text size adjusts automatically to fit one page.</p>
          </Card>
        </div>
      </div>

      <section className="mt-10" aria-label="More biodata makers">
        <Card>
          <h2 className="text-lg font-extrabold text-slate-900">Biodata makers for every community</h2>
          <p className="mt-1 text-sm text-slate-500">Choose the page that matches what you need. All of them are free, with no watermark.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[{ slug: "marriage-biodata-maker", h1: "Marriage Biodata Maker" }, ...biodataLanding].map((p) => (
              <Link key={p.slug} to={`/${p.slug}`} className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-blue-500 hover:text-blue-700">
                {p.h1.replace(/\s*\(.*$/, "").replace(/\s*–.*$/, "")}
              </Link>
            ))}
          </div>
        </Card>
      </section>
    </ToolShell>
  );
}