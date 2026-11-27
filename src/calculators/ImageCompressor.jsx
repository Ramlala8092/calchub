import React, { useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { Image as ImageIcon, Upload, Download, Copy, RefreshCw, ArrowUpRight, Check, ShieldCheck, Maximize2, Trash2 } from "lucide-react";
import { tools } from "../data/tools";

const faqs = [
  { q: "How does the image compressor work?", a: "The image is processed locally in your browser using the Canvas API. You can adjust output format, quality and dimensions before downloading." },
  { q: "Which image formats are supported?", a: "You can upload common browser-supported images such as JPEG, PNG, WebP, GIF and BMP. The output can be JPEG, PNG or WebP. Animated GIFs are converted to a still image." },
  { q: "Will image quality decrease?", a: "JPEG and WebP compression can reduce visual quality depending on the quality setting. PNG is lossless, but may not always produce the smallest file." },
  { q: "Can I resize an image without changing its proportions?", a: "Yes. Keep Maintain aspect ratio enabled and change either width or height. The other dimension is calculated automatically." },
  { q: "Are my images uploaded to a server?", a: "No. Image processing happens locally in your browser. The selected image is not sent to our server." },
  { q: "Why is my PNG file larger after conversion?", a: "PNG uses lossless compression. Photos often become smaller as JPEG or WebP, while graphics with transparency may be better kept as PNG or WebP." },
  { q: "Can I compress multiple images at once?", a: "This version processes one image at a time. Download the result, then select another image to process it." },
  { q: "What image dimensions should I use?", a: "Choose dimensions based on where the image will be used. Smaller dimensions reduce file size, but avoid enlarging small images because that can make them look blurry." }
];

const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function ImageCompressor() {
  const inputRef = useRef(null);
  const imageRef = useRef(null);
  const [file, setFile] = useState(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [outputUrl, setOutputUrl] = useState("");
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [outWidth, setOutWidth] = useState(0);
  const [outHeight, setOutHeight] = useState(0);
  const [keepRatio, setKeepRatio] = useState(true);
  const [quality, setQuality] = useState(80);
  const [format, setFormat] = useState("image/webp");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (outputUrl) URL.revokeObjectURL(outputUrl);
  }, [sourceUrl, outputUrl]);

  const loadFile = (selected) => {
    if (!selected) return;
    if (!selected.type.startsWith("image/")) { setError("Please select a valid image file."); return; }
    if (selected.size > 25 * 1024 * 1024) { setError("Please choose an image smaller than 25 MB."); return; }
    const url = URL.createObjectURL(selected);
    const img = new window.Image();
    img.onload = () => {
      setFile(selected); setSourceUrl(url); setWidth(img.naturalWidth); setHeight(img.naturalHeight);
      setOutWidth(img.naturalWidth); setOutHeight(img.naturalHeight); setOutputUrl(""); setResult(null); setError(""); imageRef.current = img;
    };
    img.onerror = () => { URL.revokeObjectURL(url); setError("This image could not be opened. Try another file."); };
    img.src = url;
  };

  const changeWidth = (value) => {
    const n = Math.max(1, Math.min(12000, Number(value) || 1)); setOutWidth(n);
    if (keepRatio && width) setOutHeight(Math.max(1, Math.round(n * height / width)));
  };
  const changeHeight = (value) => {
    const n = Math.max(1, Math.min(12000, Number(value) || 1)); setOutHeight(n);
    if (keepRatio && height) setOutWidth(Math.max(1, Math.round(n * width / height)));
  };

  const processImage = () => {
    if (!imageRef.current) { setError("Please upload an image first."); return; }
    setBusy(true); setError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.min(12000, Number(outWidth)));
      canvas.height = Math.max(1, Math.min(12000, Number(outHeight)));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Your browser does not support image processing.");
      if (format === "image/jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      ctx.drawImage(imageRef.current, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) { setError("Could not create the compressed image. Try another format."); setBusy(false); return; }
        const url = URL.createObjectURL(blob);
        setOutputUrl(url); setResult({ blob, size: blob.size, width: canvas.width, height: canvas.height, type: blob.type }); setBusy(false);
      }, format, format === "image/png" ? undefined : quality / 100);
    } catch (e) { setError(e.message || "Something went wrong while processing the image."); setBusy(false); }
  };

  const download = () => {
    if (!result || !outputUrl) return;
    const ext = result.type === "image/jpeg" ? "jpg" : result.type === "image/png" ? "png" : "webp";
    const a = document.createElement("a"); a.href = outputUrl; a.download = `${file.name.replace(/\.[^.]+$/, "")}-optimized.${ext}`; document.body.appendChild(a); a.click(); a.remove();
  };
  const reset = () => { setFile(null); setSourceUrl(""); setOutputUrl(""); setResult(null); setError(""); setWidth(0); setHeight(0); setOutWidth(0); setOutHeight(0); if (inputRef.current) inputRef.current.value = ""; };
  const saved = result && file ? Math.round((1 - result.size / file.size) * 100) : 0;

  return <>
    <Header />
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-8">
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">IMAGE TOOL</span>
              <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Image Compressor & Resizer</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">Compress image size and resize dimensions online. Optimize JPG, PNG and WebP images directly in your browser.</p>
            </div>

            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => loadFile(e.target.files?.[0])} />
            <button type="button" onClick={() => inputRef.current?.click()} onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); loadFile(e.dataTransfer.files?.[0]); }} className={`flex min-h-48 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${dragging ? "border-blue-500 bg-blue-50" : "border-blue-200 bg-blue-50/40 hover:border-blue-400 hover:bg-blue-50"}`}>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><Upload size={27} /></span>
              <span className="mt-4 text-sm font-extrabold text-slate-800">{file ? "Choose another image" : "Click to upload or drag and drop"}</span>
              <span className="mt-2 text-xs text-slate-500">JPG, PNG, WebP, GIF or BMP · Maximum 25 MB</span>
              {file && <span className="mt-3 break-all text-xs font-semibold text-blue-700">{file.name}</span>}
            </button>

            {file && <>
              <div className="mt-6 flex items-center justify-between gap-3"><p className="text-sm font-bold text-slate-800">Resize Dimensions</p><button onClick={() => { setOutWidth(width); setOutHeight(height); }} className="text-xs font-bold text-blue-600 hover:text-blue-700">Reset size</button></div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="text-xs font-semibold text-slate-600">Width (px)<input type="number" min="1" max="12000" value={outWidth} onChange={(e) => changeWidth(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-bold text-slate-900 outline-none focus:border-blue-500" /></label>
                <label className="text-xs font-semibold text-slate-600">Height (px)<input type="number" min="1" max="12000" value={outHeight} onChange={(e) => changeHeight(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-bold text-slate-900 outline-none focus:border-blue-500" /></label>
              </div>
              <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={keepRatio} onChange={(e) => setKeepRatio(e.target.checked)} className="h-4 w-4 accent-blue-600" />Maintain aspect ratio</label>
              <div className="mt-6"><div className="mb-3 flex items-center justify-between"><label className="text-sm font-bold text-slate-800">Image Quality</label><span className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-extrabold text-blue-700">{quality}%</span></div><input type="range" min="10" max="100" step="5" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="h-2 w-full cursor-pointer accent-blue-600" disabled={format === "image/png"} /><div className="mt-2 flex justify-between text-xs text-slate-400"><span>Smaller file</span><span>Higher quality</span></div></div>
              <div className="mt-6"><label className="mb-2 block text-sm font-bold text-slate-800">Output Format</label><select value={format} onChange={(e) => setFormat(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none focus:border-blue-500"><option value="image/webp">WebP – Recommended</option><option value="image/jpeg">JPEG / JPG</option><option value="image/png">PNG – Lossless</option></select><p className="mt-2 text-xs text-slate-500">Quality setting does not apply to PNG output.</p></div>
              <div className="mt-7 grid grid-cols-2 gap-3"><button onClick={processImage} disabled={busy} className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-4 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:opacity-60"><RefreshCw size={17} className={busy ? "animate-spin" : ""} />{busy ? "Processing..." : "Compress & Resize"}</button><button onClick={reset} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"><Trash2 size={17} />Clear</button></div>
            </>}
            {error && <div role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{error}</div>}
            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500"><ShieldCheck size={15} className="text-green-600" />Your images stay on your device</div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg"><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold">Image Preview</h2><span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{result ? "● Optimized" : "● Waiting"}</span></div>
              <div className="mt-6 grid grid-cols-2 gap-3"><div><p className="mb-2 text-xs font-semibold text-blue-100">Original</p><div className="flex h-44 items-center justify-center overflow-hidden rounded-xl bg-white/10 p-2">{sourceUrl ? <img src={sourceUrl} alt="Original image preview" className="max-h-full max-w-full object-contain" /> : <ImageIcon size={34} className="text-blue-100" />}</div></div><div><p className="mb-2 text-xs font-semibold text-blue-100">Compressed</p><div className="flex h-44 items-center justify-center overflow-hidden rounded-xl bg-white/10 p-2">{outputUrl ? <img src={outputUrl} alt="Compressed image preview" className="max-h-full max-w-full object-contain" /> : <ImageIcon size={34} className="text-blue-100" />}</div></div></div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-blue-100">{result ? `${saved > 0 ? `${saved}% smaller` : saved < 0 ? `${Math.abs(saved)}% larger` : "Same file size"}` : "Your optimized image will appear here"}</span><button onClick={download} disabled={!result} className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-50 disabled:opacity-50"><Download size={15} />Download Image</button></div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3"><Stat label="Original Size" value={file ? formatBytes(file.size) : "—"} /><Stat label="Compressed Size" value={result ? formatBytes(result.size) : "—"} /><Stat label="Original Dimensions" value={width ? `${width} × ${height}` : "—"} /><Stat label="Output Dimensions" value={result ? `${result.width} × ${result.height}` : "—"} /></div>
            <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} /><p className="text-sm leading-6 text-blue-800"><strong>Tip:</strong> WebP often gives a good balance of image quality and smaller file size. Keep the original image if you may need it later.</p></div></div>
            {result && <div className="mt-5 rounded-xl border border-slate-200 p-4"><p className="text-sm font-bold text-slate-800">Compression summary</p><p className="mt-2 text-sm text-slate-600">{formatBytes(file.size)} → {formatBytes(result.size)} ({saved > 0 ? `${saved}% reduction` : saved < 0 ? `${Math.abs(saved)}% increase` : "no size change"})</p></div>}
          </section>
        </div>

        <section className="mt-12"><div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Image Compression</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Optimize images for websites, documents and social media. Adjust image dimensions and output quality to find a practical balance between file size and visual clarity.</p></div><div className="grid gap-6 md:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Why Compress Images?</h3><p className="mt-3 text-sm leading-7 text-slate-600">Smaller image files can reduce upload times, save storage space and help web pages load faster. Choose the right output format and dimensions for your intended use.</p></article><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Compression vs Resizing</h3><p className="mt-3 text-sm leading-7 text-slate-600">Compression changes how image data is encoded, while resizing changes its pixel dimensions. Combining both can reduce file size significantly.</p></article><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2"><h3 className="text-xl font-bold text-slate-900">Supported Output Formats</h3><div className="mt-4 grid gap-4 sm:grid-cols-3">{[{t:"WebP",d:"Modern format with efficient compression for web use."},{t:"JPEG",d:"Widely supported and suitable for photographs."},{t:"PNG",d:"Lossless format useful for graphics and transparency."}].map(x=><div key={x.t} className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">{x.t}</h4><p className="mt-2 text-sm leading-6 text-slate-600">{x.d}</p></div>)}</div></article></div></section>

        <RelatedTools />
        <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about image compression, resizing, formats and privacy." faqs={faqs} />
      </div>
    </main>
    <Footer />
  </>;
}

function Stat({ label, value }) { return <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p></div>; }
