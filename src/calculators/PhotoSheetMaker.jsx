import React, { useEffect, useMemo, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import { Upload, Download, Printer, ShieldCheck, Lightbulb, Trash2 } from "lucide-react";

const faqs = [
  { q: "How do I print many passport photos on one sheet?", a: "Upload one photo, choose the photo size and paper size, set the number of copies, then download the sheet or press Print. The tool arranges identical copies in a neat grid so a photocopy or photo shop can print and cut them." },
  { q: "Which photo and paper sizes are supported?", a: "Common photo sizes such as 35 × 45 mm, 2 × 2 inch, 25 × 35 mm and 20 × 25 mm, plus any custom size. Paper can be A4, A5, 4 × 6 inch, 5 × 7 inch or Letter, in portrait or landscape." },
  { q: "How many photos fit on an A4 sheet?", a: "With 35 × 45 mm photos, a 2 mm gap and a 5 mm margin, about 30 fit on one A4 sheet. The tool shows the exact number for your chosen sizes and updates it as you change the settings." },
  { q: "How do I print at the correct size?", a: "Print at 100% or Actual size and turn off Fit to page or Scale to fit in the print dialog. Scaling changes the photo size, so check one printed photo against a ruler." },
  { q: "How do I keep the face centred in each photo?", a: "Use the Zoom, Move left/right and Move up/down controls. The small preview shows exactly how a single photo will be cropped, and every copy on the sheet matches it." },
  { q: "Are my photos uploaded anywhere?", a: "No. The sheet is built in your browser and your photo never leaves your device. Closing or refreshing the page clears it." },
];

const DPI = 300;
const mmToPx = (mm) => Math.round((mm / 25.4) * DPI);

const SIZES = [
  { id: "35x45", label: "35 × 45 mm (passport size)", w: 35, h: 45 },
  { id: "2x2", label: "2 × 2 inch (51 × 51 mm)", w: 50.8, h: 50.8 },
  { id: "25x35", label: "25 × 35 mm", w: 25, h: 35 },
  { id: "20x25", label: "20 × 25 mm (stamp size)", w: 20, h: 25 },
  { id: "custom", label: "Custom size", w: 0, h: 0 },
];

const PAPERS = [
  { id: "a4", label: "A4 (210 × 297 mm)", w: 210, h: 297 },
  { id: "a5", label: "A5 (148 × 210 mm)", w: 148, h: 210 },
  { id: "4x6", label: "4 × 6 inch (102 × 152 mm)", w: 101.6, h: 152.4 },
  { id: "5x7", label: "5 × 7 inch (127 × 178 mm)", w: 127, h: 177.8 },
  { id: "letter", label: "Letter (216 × 279 mm)", w: 215.9, h: 279.4 },
];

function cropRect(img, ar, zoom, ox, oy) {
  const iw = img.naturalWidth, ih = img.naturalHeight;
  let bw, bh;
  if (iw / ih > ar) { bh = ih; bw = ih * ar; } else { bw = iw; bh = iw / ar; }
  const sw = bw / zoom, sh = bh / zoom;
  const sx = (iw - sw) / 2 + (ox / 100) * ((iw - sw) / 2);
  const sy = (ih - sh) / 2 + (oy / 100) * ((ih - sh) / 2);
  return [sx, sy, sw, sh];
}

const num = (v, fallback) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : fallback);

export default function PhotoSheetMaker() {
  const inputRef = useRef(null);
  const sheetRef = useRef(null);
  const cropCanvasRef = useRef(null);
  const [img, setImg] = useState(null);
  const [fileName, setFileName] = useState("");
  const [sizeId, setSizeId] = useState("35x45");
  const [customW, setCustomW] = useState("35");
  const [customH, setCustomH] = useState("45");
  const [paperId, setPaperId] = useState("a4");
  const [landscape, setLandscape] = useState(false);
  const [gap, setGap] = useState("2");
  const [margin, setMargin] = useState("5");
  const [fill, setFill] = useState(true);
  const [copies, setCopies] = useState("8");
  const [cutLines, setCutLines] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [offX, setOffX] = useState(0);
  const [offY, setOffY] = useState(0);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const layout = useMemo(() => {
    const size = SIZES.find((s) => s.id === sizeId);
    const w = sizeId === "custom" ? Math.max(5, num(customW, 35)) : size.w;
    const h = sizeId === "custom" ? Math.max(5, num(customH, 45)) : size.h;
    const paper = PAPERS.find((p) => p.id === paperId);
    const pw = landscape ? paper.h : paper.w;
    const ph = landscape ? paper.w : paper.h;
    const g = Math.max(0, num(gap, 2));
    const m = Math.max(0, num(margin, 5));
    const cols = Math.max(0, Math.floor((pw - 2 * m + g + 1e-6) / (w + g)));
    const rows = Math.max(0, Math.floor((ph - 2 * m + g + 1e-6) / (h + g)));
    const max = cols * rows;
    const wanted = fill ? max : Math.max(1, Math.floor(num(copies, 1)));
    const count = Math.min(wanted, max);
    return { w, h, pw, ph, g, m, cols, rows, max, count, paperLabel: paper.label.split(" (")[0] };
  }, [sizeId, customW, customH, paperId, landscape, gap, margin, fill, copies]);

  useEffect(() => {
    if (!img) return;
    const { w, h, pw, ph, g, m, cols, count } = layout;
    const canvas = sheetRef.current;
    if (!canvas) return;
    const W = mmToPx(pw), H = mmToPx(ph);
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    if (!count) return;
    const cw = mmToPx(w), ch = mmToPx(h);
    const [sx, sy, sw, sh] = cropRect(img, w / h, zoom, offX, offY);
    const usedCols = Math.min(count, cols);
    const gridW = usedCols * w + (usedCols - 1) * g;
    const startX = (pw - gridW) / 2;
    ctx.imageSmoothingQuality = "high";
    for (let i = 0; i < count; i++) {
      const x = mmToPx(startX + (i % cols) * (w + g));
      const y = mmToPx(m + Math.floor(i / cols) * (h + g));
      ctx.drawImage(img, sx, sy, sw, sh, x, y, cw, ch);
      if (cutLines) {
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);
      }
    }
  }, [img, layout, zoom, offX, offY, cutLines]);

  useEffect(() => {
    if (!img) return;
    const c = cropCanvasRef.current;
    if (!c) return;
    const ar = layout.w / layout.h;
    const H = 220, W = Math.round(H * ar);
    c.width = W; c.height = H;
    const [sx, sy, sw, sh] = cropRect(img, ar, zoom, offX, offY);
    c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
  }, [img, layout.w, layout.h, zoom, offX, offY]);

  const loadFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setError("Please select a valid image file (JPG, PNG or WebP)."); return; }
    if (f.size > 25 * 1024 * 1024) { setError("Please choose an image smaller than 25 MB."); return; }
    const url = URL.createObjectURL(f);
    const image = new window.Image();
    image.onload = () => { setImg(image); setFileName(f.name); setError(""); setZoom(1); setOffX(0); setOffY(0); };
    image.onerror = () => { URL.revokeObjectURL(url); setError("This image could not be read. Try another file."); };
    image.src = url;
  };

  const download = (type) => {
    const canvas = sheetRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `photo-sheet-${layout.paperLabel.replace(/\s/g, "")}-${layout.count}-photos.${type === "image/png" ? "png" : "jpg"}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, type, 0.95);
  };

  const print = () => {
    const canvas = sheetRef.current;
    if (!canvas) return;
    const src = canvas.toDataURL("image/jpeg", 0.95);
    const frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
    document.body.appendChild(frame);
    frame.srcdoc = `<!doctype html><html><head><style>@page{size:${layout.pw}mm ${layout.ph}mm;margin:0}html,body{margin:0;padding:0}img{display:block;width:${layout.pw}mm;height:${layout.ph}mm}</style></head><body><img src="${src}" /></body></html>`;
    frame.onload = () => {
      frame.contentWindow.focus();
      frame.contentWindow.print();
      setTimeout(() => frame.remove(), 2000);
    };
  };

  const reset = () => { setImg(null); setFileName(""); setError(""); if (inputRef.current) inputRef.current.value = ""; };

  const field = "mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800";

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
                <h1 className="mt-4">Passport Photo Sheet Maker</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Turn one photo into a print-ready sheet of many copies. Made for photocopy and photo shops, forms and ID applications.</p>
              </div>

              <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => loadFile(e.target.files?.[0])} />
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); loadFile(e.dataTransfer.files?.[0]); }}
                className={`flex min-h-40 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${dragging ? "border-blue-600 bg-blue-50" : "border-slate-300 bg-slate-50 hover:border-blue-600 hover:bg-blue-50/50"}`}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><Upload size={27} /></span>
                <span className="mt-4 text-sm font-extrabold text-slate-800">{img ? "Choose another photo" : "Click to upload or drag and drop"}</span>
                <span className="mt-2 text-xs text-slate-500">JPG, PNG or WebP · Maximum 25 MB</span>
                {fileName && <span className="mt-3 break-all text-xs font-semibold text-blue-700">{fileName}</span>}
              </button>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600">Photo size
                  <select value={sizeId} onChange={(e) => setSizeId(e.target.value)} className={field}>
                    {SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </label>
                <label className="text-xs font-semibold text-slate-600">Paper size
                  <select value={paperId} onChange={(e) => setPaperId(e.target.value)} className={field}>
                    {PAPERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </label>
              </div>

              {sizeId === "custom" && (
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <label className="text-xs font-semibold text-slate-600">Width (mm)<input type="number" min="5" max="200" value={customW} onChange={(e) => setCustomW(e.target.value)} className={field} /></label>
                  <label className="text-xs font-semibold text-slate-600">Height (mm)<input type="number" min="5" max="280" value={customH} onChange={(e) => setCustomH(e.target.value)} className={field} /></label>
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-4">
                <label className="text-xs font-semibold text-slate-600">Gap between photos (mm)<input type="number" min="0" max="20" step="0.5" value={gap} onChange={(e) => setGap(e.target.value)} className={field} /></label>
                <label className="text-xs font-semibold text-slate-600">Paper margin (mm)<input type="number" min="0" max="40" step="0.5" value={margin} onChange={(e) => setMargin(e.target.value)} className={field} /></label>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={landscape} onChange={(e) => setLandscape(e.target.checked)} className="h-4 w-4 accent-blue-600" />Landscape paper</label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={cutLines} onChange={(e) => setCutLines(e.target.checked)} className="h-4 w-4 accent-blue-600" />Show cutting lines</label>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 p-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-slate-800"><input type="checkbox" checked={fill} onChange={(e) => setFill(e.target.checked)} className="h-4 w-4 accent-blue-600" />Fill the whole sheet ({layout.max} photos)</label>
                {!fill && (
                  <label className="mt-3 block text-xs font-semibold text-slate-600">Number of copies (max {layout.max})
                    <input type="number" min="1" max={Math.max(1, layout.max)} value={copies} onChange={(e) => setCopies(e.target.value)} className={field} />
                  </label>
                )}
              </div>

              {img && (
                <div className="mt-6 rounded-xl border border-slate-200 p-4">
                  <p className="text-sm font-bold text-slate-800">Crop &amp; position</p>
                  <div className="mt-3 flex items-start gap-4">
                    <canvas ref={cropCanvasRef} className="h-36 w-auto shrink-0 rounded-lg border border-slate-300 bg-slate-100" aria-label="Single photo preview" />
                    <div className="min-w-0 flex-1 space-y-3">
                      <label className="block text-xs font-semibold text-slate-600">Zoom<input type="range" min="1" max="3" step="0.05" value={zoom} onChange={(e) => setZoom(+e.target.value)} className="w-full accent-blue-600" /></label>
                      <label className="block text-xs font-semibold text-slate-600">Move left / right<input type="range" min="-100" max="100" value={offX} onChange={(e) => setOffX(+e.target.value)} className="w-full accent-blue-600" /></label>
                      <label className="block text-xs font-semibold text-slate-600">Move up / down<input type="range" min="-100" max="100" value={offY} onChange={(e) => setOffY(+e.target.value)} className="w-full accent-blue-600" /></label>
                    </div>
                  </div>
                </div>
              )}

              {img && layout.max === 0 && <div role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">The photo is larger than the printable area. Choose a smaller photo size, larger paper or smaller margins.</div>}
              {error && <div role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{error}</div>}

              {img && (
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => download("image/png")} disabled={!layout.count} className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-4 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:opacity-60"><Download size={18} />Download PNG</button>
                  <button type="button" onClick={() => download("image/jpeg")} disabled={!layout.count} className="flex items-center justify-center gap-2 rounded-xl border border-blue-600 px-4 py-4 text-sm font-bold text-blue-700 transition hover:bg-blue-50 disabled:opacity-60"><Download size={18} />Download JPG</button>
                  <button type="button" onClick={print} disabled={!layout.count} className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-600 hover:text-blue-600 disabled:opacity-60"><Printer size={17} />Print sheet</button>
                  <button type="button" onClick={reset} className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-600 transition hover:border-blue-600 hover:text-blue-600"><Trash2 size={17} />Start over</button>
                </div>
              )}
              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500"><ShieldCheck size={15} className="text-green-600" />Your photo never leaves your device</div>
            </section>

            {/* PREVIEW */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <h2>Sheet Preview</h2>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <Stat label="Fits on sheet" value={layout.max} />
                <Stat label="Printing" value={img ? layout.count : "—"} />
                <Stat label="Layout" value={`${layout.cols} × ${layout.rows}`} />
              </div>

              <div className="mt-5 flex min-h-72 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-3">
                {img ? (
                  <canvas ref={sheetRef} className="h-auto max-h-[640px] w-auto max-w-full rounded bg-white shadow-md" aria-label="Photo sheet preview" />
                ) : (
                  <p className="px-6 text-center text-sm text-slate-500">Upload a photo to build your sheet.</p>
                )}
              </div>
              {img && <p className="mt-3 text-center text-xs text-slate-500">{layout.paperLabel} · {layout.w} × {layout.h} mm photos · exported at {DPI} DPI</p>}

              <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-slate-600">When printing, choose <strong>100% / Actual size</strong> and switch off “Fit to page”. Always check the size your form or office requires. Need a plain white or blue background first? Use the <Link to="/background-remover" className="font-bold text-blue-700 underline">Background Remover</Link>.</p>
                </div>
              </div>
            </section>
          </div>

          <section className="mt-12">
            <div className="mb-8">
              <h2>How to make a <span className="text-blue-600">photo sheet</span></h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500">Four steps from one photo to a sheet your print shop can cut.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                ["1. Upload", "Add a clear, front-facing photo."],
                ["2. Choose sizes", "Pick the photo size, paper size, gap and margin."],
                ["3. Position", "Zoom and move until the face is centred in the small preview."],
                ["4. Print or download", "Download a 300 DPI file or print at actual size."],
              ].map(([t, d]) => (
                <div key={t} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3>{t}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{d}</p></div>
              ))}
            </div>
          </section>

          <RelatedTools />
          <UniversalFAQ title="Frequently Asked Questions" description="Answers about printing passport-size photo sheets." faqs={faqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-extrabold text-slate-800">{value}</p>
    </div>
  );
}
