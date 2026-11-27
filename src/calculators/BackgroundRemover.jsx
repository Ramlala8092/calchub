import React, { useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import { Upload, Download, RefreshCw, ShieldCheck, Lightbulb, Trash2, Eye, Pipette } from "lucide-react";

const faqs = [
  { q: "How does the background remover work?", a: "It looks at the colour of the background, usually sampled from the edges of your photo, and makes every connected pixel of a similar colour transparent. Everything happens in your browser, so no AI service or upload is involved." },
  { q: "Which photos give the best result?", a: "Photos taken against a plain, evenly lit wall or sheet, such as most passport-style photos, work best. Busy backgrounds, shadows and backgrounds that match the colour of clothes or hair are harder for this method." },
  { q: "Why is there a light outline or leftover patch around my subject?", a: "Increase Tolerance a little to remove more of the background shade, raise Edge cleanup to trim the halo, or click the preview on the background to pick the exact colour to remove. Turn off Edge-connected only if patches are trapped inside gaps." },
  { q: "Can I make a white, blue or red passport photo background?", a: "Yes. After removing the background, choose White, Blue, Red, Green or any custom colour and download the photo as a JPG or PNG. You can then lay it out for printing with the Photo Sheet Maker." },
  { q: "Can I download a transparent PNG?", a: "Yes. Keep the background set to Transparent and download as PNG. JPG cannot store transparency, so the tool always saves a transparent result as PNG." },
  { q: "Are my photos uploaded to a server?", a: "No. The photo is processed locally in your browser and is never sent to our servers. Closing or refreshing the page clears it." },
];

const MAX_SIDE = 1600;
const BG_CHOICES = [
  { id: "transparent", label: "Transparent", color: null },
  { id: "white", label: "White", color: "#ffffff" },
  { id: "blue", label: "Blue", color: "#2563eb" },
  { id: "red", label: "Red", color: "#dc2626" },
  { id: "green", label: "Green", color: "#16a34a" },
];

const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const rgbToHex = (r, g, b) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

function averageBorder(img) {
  const { data, width: w, height: h } = img;
  const band = Math.max(2, Math.round(Math.min(w, h) * 0.01));
  let r = 0, g = 0, b = 0, n = 0;
  const add = (x, y) => { const p = (y * w + x) * 4; if (data[p + 3] > 10) { r += data[p]; g += data[p + 1]; b += data[p + 2]; n++; } };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (x < band || y < band || x >= w - band || y >= h - band) add(x, y);
  }
  return n ? rgbToHex(r / n, g / n, b / n) : "#ffffff";
}

function buildMask(img, key, tol, edgeOnly) {
  const { data, width: w, height: h } = img;
  const n = w * h;
  const removed = new Uint8Array(n);
  const [kr, kg, kb] = key;
  const limit = tol * tol * 3;
  const match = (i) => {
    const p = i * 4;
    if (data[p + 3] < 10) return true;
    const dr = data[p] - kr, dg = data[p + 1] - kg, db = data[p + 2] - kb;
    return dr * dr + dg * dg + db * db <= limit;
  };
  if (!edgeOnly) {
    for (let i = 0; i < n; i++) if (match(i)) removed[i] = 1;
    return removed;
  }
  const stack = new Int32Array(n);
  let sp = 0;
  const push = (i) => { if (!removed[i] && match(i)) { removed[i] = 1; stack[sp++] = i; } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (sp) {
    const i = stack[--sp];
    const x = i % w, y = (i / w) | 0;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (y > 0) push(i - w);
    if (y < h - 1) push(i + w);
  }
  return removed;
}

// grow the removed area by `px` pixels to trim colour fringes
function shrinkSubject(removed, w, h, px) {
  let cur = removed;
  for (let k = 0; k < px; k++) {
    const next = new Uint8Array(cur);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (cur[i]) continue;
      if ((x > 0 && cur[i - 1]) || (x < w - 1 && cur[i + 1]) || (y > 0 && cur[i - w]) || (y < h - 1 && cur[i + w])) next[i] = 1;
    }
    cur = next;
  }
  return cur;
}

function softAlpha(removed, w, h, passes) {
  let a = new Uint8ClampedArray(w * h);
  for (let i = 0; i < a.length; i++) a[i] = removed[i] ? 0 : 255;
  for (let k = 0; k < passes; k++) {
    const b = new Uint8ClampedArray(a.length);
    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - 1) * w, y1 = y * w, y2 = Math.min(h - 1, y + 1) * w;
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - 1), x2 = Math.min(w - 1, x + 1);
        b[y1 + x] = (a[y0 + x0] + a[y0 + x] + a[y0 + x2] + a[y1 + x0] + a[y1 + x] + a[y1 + x2] + a[y2 + x0] + a[y2 + x] + a[y2 + x2]) / 9;
      }
    }
    a = b;
  }
  return a;
}

export default function BackgroundRemover() {
  const inputRef = useRef(null);
  const dataRef = useRef(null);       // original pixels (scaled to MAX_SIDE)
  const outRef = useRef(null);        // visible canvas
  const [file, setFile] = useState(null);
  const [version, setVersion] = useState(0);
  const [keyHex, setKeyHex] = useState("#ffffff");
  const [tolerance, setTolerance] = useState(40);
  const [shrink, setShrink] = useState(1);
  const [softness, setSoftness] = useState(1);
  const [edgeOnly, setEdgeOnly] = useState(true);
  const [bgId, setBgId] = useState("transparent");
  const [customBg, setCustomBg] = useState("#ffffff");
  const [format, setFormat] = useState("png");
  const [showOriginal, setShowOriginal] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const bgColor = bgId === "custom" ? customBg : BG_CHOICES.find((b) => b.id === bgId)?.color ?? null;

  const loadFile = (selected) => {
    if (!selected) return;
    if (!selected.type.startsWith("image/")) { setError("Please select a valid image file (JPG, PNG or WebP)."); return; }
    if (selected.size > 20 * 1024 * 1024) { setError("Please choose an image smaller than 20 MB."); return; }
    const url = URL.createObjectURL(selected);
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      dataRef.current = ctx.getImageData(0, 0, w, h);
      URL.revokeObjectURL(url);
      setKeyHex(averageBorder(dataRef.current));
      setFile(selected);
      setError("");
      setShowOriginal(false);
      setVersion((v) => v + 1);
    };
    img.onerror = () => { URL.revokeObjectURL(url); setError("This image could not be read. Try another file."); };
    img.src = url;
  };

  // re-render the result whenever a setting changes
  useEffect(() => {
    const src = dataRef.current;
    const canvas = outRef.current;
    if (!src || !canvas) return undefined;
    setBusy(true);
    const t = setTimeout(() => {
      const { width: w, height: h } = src;
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (showOriginal) {
        ctx.putImageData(src, 0, 0);
        setBusy(false);
        return;
      }
      let removed = buildMask(src, hexToRgb(keyHex), tolerance, edgeOnly);
      removed = shrinkSubject(removed, w, h, shrink);
      const alpha = softAlpha(removed, w, h, softness);
      const out = new ImageData(new Uint8ClampedArray(src.data), w, h);
      for (let i = 0; i < alpha.length; i++) out.data[i * 4 + 3] = Math.min(out.data[i * 4 + 3], alpha[i]);
      const tmp = document.createElement("canvas");
      tmp.width = w; tmp.height = h;
      tmp.getContext("2d").putImageData(out, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (bgColor) { ctx.fillStyle = bgColor; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(tmp, 0, 0);
      setBusy(false);
    }, 40);
    return () => clearTimeout(t);
  }, [version, keyHex, tolerance, shrink, softness, edgeOnly, bgColor, showOriginal]);

  const pickColor = (e) => {
    const src = dataRef.current;
    const canvas = outRef.current;
    if (!src || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.min(src.width - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * src.width)));
    const y = Math.min(src.height - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * src.height)));
    const p = (y * src.width + x) * 4;
    setKeyHex(rgbToHex(src.data[p], src.data[p + 1], src.data[p + 2]));
    setShowOriginal(false);
  };

  const download = () => {
    const canvas = outRef.current;
    if (!canvas || !file) return;
    const asJpg = format === "jpg" && bgColor;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${file.name.replace(/\.[^.]+$/, "")}-no-bg.${asJpg ? "jpg" : "png"}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, asJpg ? "image/jpeg" : "image/png", 0.95);
  };

  const reset = () => {
    dataRef.current = null;
    setFile(null);
    setError("");
    setBgId("transparent");
    setTolerance(40); setShrink(1); setSoftness(1); setEdgeOnly(true); setShowOriginal(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  const checker = "checker-bg";

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            {/* CONTROLS */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">PHOTO TOOL</span>
                <h1 className="mt-4">Background Remover &amp; Changer</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Remove a plain photo background or swap it for white, blue or any colour. Works in your browser, so your photo stays private.</p>
              </div>

              <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => loadFile(e.target.files?.[0])} />
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); loadFile(e.dataTransfer.files?.[0]); }}
                className={`flex min-h-44 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${dragging ? "border-blue-600 bg-blue-50" : "border-slate-300 bg-slate-50 hover:border-blue-600 hover:bg-blue-50/50"}`}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><Upload size={27} /></span>
                <span className="mt-4 text-sm font-extrabold text-slate-800">{file ? "Choose another photo" : "Click to upload or drag and drop"}</span>
                <span className="mt-2 text-xs text-slate-500">JPG, PNG or WebP · Maximum 20 MB</span>
                {file && <span className="mt-3 break-all text-xs font-semibold text-blue-700">{file.name}</span>}
              </button>

              {file && (
                <>
                  <div className="mt-6 rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-bold text-slate-800">Background colour to remove</p>
                      <div className="flex items-center gap-2">
                        <span className="h-8 w-8 rounded-lg border border-slate-300" style={{ background: keyHex }} aria-hidden="true" />
                        <input type="color" value={keyHex} onChange={(e) => setKeyHex(e.target.value)} aria-label="Pick background colour to remove" className="h-8 w-10 cursor-pointer rounded border border-slate-300 bg-white p-0.5" />
                      </div>
                    </div>
                    <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-slate-500"><Pipette size={15} className="mt-0.5 shrink-0 text-blue-600" />Detected automatically from the edges. You can also click on the background in the preview to pick the exact shade.</p>
                  </div>

                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between"><label htmlFor="tol" className="text-sm font-bold text-slate-800">Tolerance</label><span className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-extrabold text-blue-700">{tolerance}</span></div>
                    <input id="tol" type="range" min="5" max="120" value={tolerance} onChange={(e) => setTolerance(+e.target.value)} className="w-full accent-blue-600" />
                    <p className="mt-1 text-xs text-slate-500">Higher removes more shades similar to the background.</p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4">
                    <div>
                      <div className="mb-2 flex items-center justify-between"><label htmlFor="shr" className="text-sm font-bold text-slate-800">Edge cleanup</label><span className="text-sm font-bold text-slate-600">{shrink}px</span></div>
                      <input id="shr" type="range" min="0" max="4" value={shrink} onChange={(e) => setShrink(+e.target.value)} className="w-full accent-blue-600" />
                    </div>
                    <div>
                      <div className="mb-2 flex items-center justify-between"><label htmlFor="soft" className="text-sm font-bold text-slate-800">Edge softness</label><span className="text-sm font-bold text-slate-600">{softness}</span></div>
                      <input id="soft" type="range" min="0" max="4" value={softness} onChange={(e) => setSoftness(+e.target.value)} className="w-full accent-blue-600" />
                    </div>
                  </div>

                  <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                    <input type="checkbox" checked={edgeOnly} onChange={(e) => setEdgeOnly(e.target.checked)} className="h-4 w-4 accent-blue-600" />
                    Edge-connected only (keeps matching colours inside the subject)
                  </label>

                  <div className="mt-6">
                    <p className="mb-2 text-sm font-bold text-slate-800">New background</p>
                    <div className="flex flex-wrap gap-2">
                      {BG_CHOICES.map((b) => (
                        <button key={b.id} type="button" onClick={() => setBgId(b.id)} aria-pressed={bgId === b.id}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${bgId === b.id ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-300 text-slate-600 hover:border-blue-600"}`}>
                          <span className={`h-4 w-4 rounded-full border border-slate-300 ${b.color ? "" : checker}`} style={b.color ? { background: b.color } : undefined} aria-hidden="true" />
                          {b.label}
                        </button>
                      ))}
                      <label className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${bgId === "custom" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-300 text-slate-600 hover:border-blue-600"}`}>
                        Custom
                        <input type="color" value={customBg} onChange={(e) => { setCustomBg(e.target.value); setBgId("custom"); }} className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0" aria-label="Custom background colour" />
                      </label>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button type="button" onClick={download} disabled={busy} className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-4 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:opacity-60 sm:col-span-1"><Download size={18} />Download {format === "jpg" && bgColor ? "JPG" : "PNG"}</button>
                    <select value={format} onChange={(e) => setFormat(e.target.value)} aria-label="Download format" className="rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-700">
                      <option value="png">PNG (supports transparency)</option>
                      <option value="jpg">JPG (needs a background colour)</option>
                    </select>
                    <button type="button" onClick={reset} className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-600 transition hover:border-blue-600 hover:text-blue-600"><Trash2 size={17} />Remove photo &amp; start over</button>
                  </div>
                </>
              )}

              {error && <div role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{error}</div>}
              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500"><ShieldCheck size={15} className="text-green-600" />Your photo never leaves your device</div>
            </section>

            {/* PREVIEW */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="flex items-center justify-between gap-3">
                <h2>Preview</h2>
                {file && (
                  <button type="button" onClick={() => setShowOriginal((s) => !s)} className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-blue-600 hover:text-blue-600">
                    <Eye size={15} />{showOriginal ? "Show result" : "Show original"}
                  </button>
                )}
              </div>

              <div className={`mt-5 flex min-h-72 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 p-3 ${bgColor || showOriginal ? "bg-slate-100" : checker + " bg-slate-50"}`}>
                {file ? (
                  <canvas ref={outRef} onClick={pickColor} title="Click to pick the background colour" className="h-auto max-h-[560px] w-auto max-w-full cursor-crosshair rounded-lg" />
                ) : (
                  <p className="px-6 text-center text-sm text-slate-500">Upload a photo to see the result here.</p>
                )}
              </div>
              {busy && file && <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-blue-700"><RefreshCw size={14} className="animate-spin" />Updating…</p>}

              <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-slate-600">Works best on plain, evenly lit backgrounds. If a patch is left behind, raise Tolerance or click it in the preview. Need passport copies? Take the result to the <Link to="/photo-sheet-maker" className="font-bold text-blue-700 underline">Photo Sheet Maker</Link>.</p>
                </div>
              </div>
            </section>
          </div>

          <section className="mt-12">
            <div className="mb-8">
              <h2>How to <span className="text-blue-600">remove a background</span></h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500">Three quick steps, with nothing to install and no account needed.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {[
                ["1. Upload your photo", "Choose a photo with a plain wall or sheet behind the person."],
                ["2. Fine-tune the edges", "Adjust Tolerance, Edge cleanup or click the background to pick its exact colour."],
                ["3. Pick a background and download", "Keep it transparent, or choose white, blue, red, green or any colour."],
              ].map(([t, d]) => (
                <div key={t} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3>{t}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{d}</p></div>
              ))}
            </div>
          </section>

          <RelatedTools />
          <UniversalFAQ title="Frequently Asked Questions" description="Answers about removing and changing photo backgrounds." faqs={faqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}
