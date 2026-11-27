import React, { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Download, FileText, Image as ImageIcon, ShieldCheck, Trash2, Upload } from "lucide-react";
import { jsPDF } from "jspdf";
import ToolShell, { Tabs, SelectField, PrimaryButton, SmallButton, Note, downloadBlob } from "../components/ToolShell";

const faqs = [
  { q: "Are my files uploaded to a server?", a: "No. Files are processed inside your browser and never leave your device, so private documents stay private." },
  { q: "How do I merge PDFs?", a: "Add two or more PDF files, put them in the order you want with the arrows, then press Merge PDFs. The merged file downloads automatically." },
  { q: "How do I turn images into a PDF?", a: "Add JPG, PNG or WebP images, set the page size and orientation, reorder them if needed and press Create PDF. Each image becomes one page." },
  { q: "Can I merge password-protected PDFs?", a: "No. Remove the password in a PDF viewer first, then add the file again." },
  { q: "Is there a file size limit?", a: "There is no fixed limit, but very large files depend on your device's memory. Merge in smaller batches if the page becomes slow." },
  { q: "Will the quality drop?", a: "Merging keeps PDF pages unchanged. For images, the original image data is placed on the page without recompression where possible." },
];

const kb = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
let fid = 0;
const move = (arr, i, d) => { const a = [...arr], j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; };

const readDataUrl = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

export default function PdfTools() {
  const [tab, setTab] = useState("merge");
  const [pdfs, setPdfs] = useState([]);
  const [imgs, setImgs] = useState([]);
  const [page, setPage] = useState("a4");
  const [orient, setOrient] = useState("auto");
  const [fit, setFit] = useState("fit");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const pdfInput = useRef(null);
  const imgInput = useRef(null);

  const addPdfs = (files) => {
    const list = [...files].filter((f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
    if (list.length !== files.length) setMsg({ tone: "amber", text: "Only PDF files were added. Other file types were skipped." });
    setPdfs((p) => [...p, ...list.map((f) => ({ id: ++fid, file: f }))]);
  };
  const addImgs = async (files) => {
    const list = [...files].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type));
    if (list.length !== files.length) setMsg({ tone: "amber", text: "Only JPG, PNG and WebP images were added." });
    const items = await Promise.all(list.map(async (f) => ({ id: ++fid, file: f, url: await readDataUrl(f) })));
    setImgs((p) => [...p, ...items]);
  };

  const merge = async () => {
    setBusy(true); setMsg(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const out = await PDFDocument.create();
      for (const { file } of pdfs) {
        const src = await PDFDocument.load(await file.arrayBuffer());
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      const bytes = await out.save();
      downloadBlob(new Blob([bytes], { type: "application/pdf" }), "calchub-merged.pdf");
      setMsg({ tone: "green", text: `Merged ${pdfs.length} files into one PDF with ${out.getPageCount()} pages.` });
    } catch {
      setMsg({ tone: "red", text: "One of the files could not be read. It may be damaged or password-protected." });
    }
    setBusy(false);
  };

  const makePdf = async () => {
    setBusy(true); setMsg(null);
    try {
      let doc = null;
      for (const it of imgs) {
        const img = await loadImage(it.url);
        const landscape = orient === "auto" ? img.naturalWidth > img.naturalHeight : orient === "landscape";
        const fmt = page === "fit" ? [img.naturalWidth * 0.2646, img.naturalHeight * 0.2646] : page;
        const o = page === "fit" ? (img.naturalWidth > img.naturalHeight ? "l" : "p") : landscape ? "l" : "p";
        if (!doc) doc = new jsPDF({ orientation: o, unit: "mm", format: fmt });
        else doc.addPage(fmt, o);
        const pw = doc.internal.pageSize.getWidth(), ph = doc.internal.pageSize.getHeight();
        const m = page === "fit" ? 0 : 8;
        const bw = pw - m * 2, bh = ph - m * 2;
        let w = bw, h = bh;
        if (fit === "fit" || page === "fit") {
          const s = Math.min(bw / img.naturalWidth, bh / img.naturalHeight);
          w = img.naturalWidth * s; h = img.naturalHeight * s;
        }
        const type = it.file.type === "image/png" ? "PNG" : it.file.type === "image/webp" ? "WEBP" : "JPEG";
        doc.addImage(it.url, type, (pw - w) / 2, (ph - h) / 2, w, h);
      }
      doc.save("calchub-images.pdf");
      setMsg({ tone: "green", text: `Created a PDF with ${imgs.length} pages.` });
    } catch {
      setMsg({ tone: "red", text: "An image could not be added. Try converting it to JPG or PNG first." });
    }
    setBusy(false);
  };

  const Drop = ({ onFiles, accept, inputRef, label }) => (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
      onClick={() => inputRef.current?.click()}
      className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-blue-400 hover:bg-blue-50/50"
      role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") inputRef.current?.click(); }}
    >
      <Upload className="text-blue-600" size={28} />
      <p className="mt-3 text-sm font-bold text-slate-800">{label}</p>
      <p className="mt-1 text-xs text-slate-500">Drag and drop, or click to choose files</p>
      <input ref={inputRef} type="file" multiple accept={accept} className="hidden" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
    </div>
  );

  const list = tab === "merge" ? pdfs : imgs;
  const setList = tab === "merge" ? setPdfs : setImgs;

  const leftPane = (
    <div className="space-y-4">
      <Tabs value={tab} onChange={(t) => { setTab(t); setMsg(null); }} options={[{ value: "merge", label: "Merge PDFs" }, { value: "img", label: "Image to PDF" }]} />
      {tab === "merge" ? <Drop onFiles={addPdfs} accept="application/pdf,.pdf" inputRef={pdfInput} label="Add PDF files to merge" /> : <Drop onFiles={addImgs} accept="image/jpeg,image/png,image/webp" inputRef={imgInput} label="Add JPG, PNG or WebP images" />}
      {tab === "img" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField label="Page size" value={page} onChange={setPage} options={[{ value: "a4", label: "A4" }, { value: "letter", label: "Letter" }, { value: "a5", label: "A5" }, { value: "fit", label: "Same as image" }]} />
          <SelectField label="Orientation" value={orient} onChange={setOrient} options={[{ value: "auto", label: "Auto" }, { value: "portrait", label: "Portrait" }, { value: "landscape", label: "Landscape" }]} />
          <SelectField label="Image fit" value={fit} onChange={setFit} options={[{ value: "fit", label: "Fit inside page" }, { value: "fill", label: "Stretch to page" }]} />
        </div>
      )}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800"><ShieldCheck size={20} className="mt-0.5 shrink-0 text-blue-600" /><p>Your files are processed in your browser and never uploaded.</p></div>
    </div>
  );

  const rightPane = (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold">{tab === "merge" ? "Files to merge" : "Pages in your PDF"}</h2>
        <p className="mt-1 text-sm text-white/80">{list.length ? `${list.length} ${list.length === 1 ? "file" : "files"} · use the arrows to set the order` : "Nothing added yet"}</p>
      </div>
      <div className="mt-5 space-y-2">
        {list.map((it, i) => (
          <div key={it.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
            {tab === "img" ? <img src={it.url} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-50 text-red-500"><FileText size={22} /></span>}
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-800">{i + 1}. {it.file.name}</p><p className="text-xs text-slate-500">{kb(it.file.size)}</p></div>
            <SmallButton onClick={() => setList((l) => move(l, i, -1))} disabled={i === 0} title="Move up"><ArrowUp size={14} /></SmallButton>
            <SmallButton onClick={() => setList((l) => move(l, i, 1))} disabled={i === list.length - 1} title="Move down"><ArrowDown size={14} /></SmallButton>
            <SmallButton onClick={() => setList((l) => l.filter((x) => x.id !== it.id))} title="Remove"><Trash2 size={14} /></SmallButton>
          </div>
        ))}
      </div>
      {msg && <div className="mt-4"><Note tone={msg.tone}>{msg.text}</Note></div>}
      <div className="mt-5 flex flex-wrap gap-3">
        {tab === "merge" ? (
          <PrimaryButton onClick={merge} disabled={busy || pdfs.length < 2}><Download size={17} /> {busy ? "Merging…" : "Merge PDFs"}</PrimaryButton>
        ) : (
          <PrimaryButton onClick={makePdf} disabled={busy || imgs.length < 1}><ImageIcon size={17} /> {busy ? "Creating…" : "Create PDF"}</PrimaryButton>
        )}
        {list.length > 0 && <SmallButton onClick={() => setList([])}>Clear all</SmallButton>}
      </div>
      {tab === "merge" && pdfs.length === 1 && <p className="mt-3 text-xs text-slate-500">Add at least one more PDF to merge.</p>}
    </>
  );

  return (
    <ToolShell
      badge="PDF MERGE & IMAGE TO PDF TOOL"
      title="PDF Merge & Image to PDF"
      subtitle="Combine PDFs or turn photos into a PDF. Everything runs in your browser, so your files stay private."
      left={leftPane}
      right={rightPane}
      aboutHeading="About PDF Tools"
      about={[
        { title: "Private by design", body: "Most online PDF tools upload your files to a server. This one does the work on your own device, which matters for ID cards, bank statements and certificates." },
        { title: "Common uses", body: "Merge scanned pages into one application file, combine several certificates, or turn phone photos of documents into a single PDF you can email." },
      ]}
      faqs={faqs}
    />
  );
}
