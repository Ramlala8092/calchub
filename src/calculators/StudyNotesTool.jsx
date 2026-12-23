import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Loader2, Sparkles } from "lucide-react";
import ToolShell, { Card, TextField, SelectField, Tabs, PrimaryButton, SmallButton, Note } from "../components/ToolShell";

const FREE_PER_DAY = 3;
const TABS = [
  { value: "explain", label: "Explanation" },
  { value: "questions", label: "Important Q&A" },
  { value: "mcq", label: "MCQ" },
  { value: "notes", label: "Handwritten Notes" },
];
const STEPS = [["explain", "Explanation"], ["questions", "Questions"], ["mcq", "MCQ"]];

const read = (k, d) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
};
const write = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ }
};

const css = `
.study-notes{font-family:'Kalam',cursive;color:#1e3a8a;font-size:17px;line-height:32px;padding:32px 20px 32px 52px;
  background-color:#fffdf5;background-image:linear-gradient(90deg,transparent 38px,#f87171 38px,#f87171 40px,transparent 40px),
  repeating-linear-gradient(transparent 0 31px,#bfdbfe 31px 32px);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.study-notes h2,.study-notes h3{color:#b91c1c;font-weight:700}
.study-sheet{display:none}
@media print{
  body>*:not(.study-sheet){display:none!important}
  .study-sheet{display:block;color:#0f172a;font-size:12pt;line-height:1.6}
  .study-sheet h2{font-size:16pt;font-weight:800;margin:18px 0 8px}
  .study-sheet .study-notes{font-size:13pt;line-height:32px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
  .study-sheet article,.study-sheet img{break-inside:avoid}
}`;

function Picture({ source }) {
  if (!source?.image) return null;
  return (
    <figure className="my-4">
      <img src={source.image} alt={source.title} className="mx-auto max-h-72 rounded-xl" />
      <figcaption className="mt-1 text-center text-xs text-slate-500">
        Image: <a href={source.imagePage} target="_blank" rel="noreferrer" className="underline">Wikimedia (credit aur license)</a>
      </figcaption>
    </figure>
  );
}

function Flow({ steps = [] }) {
  if (!steps.length) return null;
  return (
    <div className="my-4 flex flex-col items-center">
      {steps.map((s, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="text-blue-600">↓</span>}
          <span className="max-w-md rounded-xl border-2 border-blue-300 px-4 py-1 text-center">{s}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

function Explain({ d }) {
  return (
    <div>
      <h2 className="text-xl font-extrabold">{d.title}</h2>
      <p className="mt-2">{d.intro}</p>
      <Picture source={d.source} />
      {d.sections?.map((s, i) => (
        <article key={i} className="mt-5">
          <h3 className="font-bold">{s.heading}</h3>
          <p className="mt-1 whitespace-pre-line">{s.body}</p>
          {s.example && <p className="mt-2"><b>Example:</b> {s.example}</p>}
        </article>
      ))}
      <Flow steps={d.flow} />
      {d.source && (
        <p className="mt-4 text-xs text-slate-500">
          Reference: <a href={d.source.url} target="_blank" rel="noreferrer" className="underline">{d.source.title} – Wikipedia (CC BY-SA)</a>
        </p>
      )}
    </div>
  );
}

function Questions({ d }) {
  return d.questions?.map((x, i) => (
    <article key={i} className="mt-4">
      <h3 className="font-bold">Q{i + 1}. {x.q} ({x.marks} marks)</h3>
      <p className="mt-1 whitespace-pre-line">{x.a}</p>
    </article>
  ));
}

function Mcqs({ d, printing }) {
  const [picked, setPicked] = useState({});
  return (
    <div>
      {d.mcqs?.map((m, i) => (
        <article key={i} className="mt-5">
          <h3 className="font-bold">{i + 1}. {m.q}</h3>
          {m.options.map((o, j) => {
            const done = picked[i] !== undefined;
            const tone = done && j === m.answer ? "border-emerald-400 bg-emerald-50"
              : picked[i] === j ? "border-red-300 bg-red-50" : "border-slate-200";
            return printing ? (
              <p key={j}>{"ABCD"[j]}) {o}</p>
            ) : (
              <button key={j} type="button" disabled={done} onClick={() => setPicked({ ...picked, [i]: j })}
                className={`mt-2 block w-full rounded-xl border px-4 py-2.5 text-left ${tone}`}>
                {"ABCD"[j]}) {o}
              </button>
            );
          })}
          {!printing && picked[i] !== undefined && <p className="mt-2 text-slate-600">{m.why}</p>}
        </article>
      ))}
      {printing && (
        <>
          <h2>Answer Key</h2>
          {d.mcqs?.map((m, i) => <p key={i}>{i + 1}. {"ABCD"[m.answer]} – {m.why}</p>)}
        </>
      )}
    </div>
  );
}

function Notes({ d }) {
  return (
    <div className="study-notes rounded-xl">
      <h2 className="text-center text-2xl">{d.title}</h2>
      <p>{d.intro}</p>
      <Picture source={d.source} />
      {d.sections?.map((s, i) => <h3 key={i}>• {s.heading}</h3>)}
      <Flow steps={d.flow} />
      <h3>Yaad rakhne wali baatein</h3>
      {d.keyPoints?.map((k, i) => <p key={i}>★ {k}</p>)}
    </div>
  );
}

export default function StudyNotesTool() {
  const [topic, setTopic] = useState("");
  const [lang, setLang] = useState("hinglish");
  const [apiKey, setApiKey] = useState(() => read("study_key", ""));
  const [data, setData] = useState({});
  const [tab, setTab] = useState("explain");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [printMode, setPrintMode] = useState("all");

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);

  const generate = async () => {
    const t = topic.trim();
    if (t.length < 2) return setError("Pehle topic likhein.");
    setError("");
    const cacheKey = `study_${lang}_${t.toLowerCase()}`;
    const saved = read(cacheKey, {});
    const complete = STEPS.every(([p]) => saved[p]);
    const today = new Date().toDateString();
    const usage = read("study_usage", {});
    const used = usage.day === today ? usage.count : 0;
    if (!complete && !apiKey && used >= FREE_PER_DAY) {
      return setError(`Aaj ke ${FREE_PER_DAY} free topic ho gaye. Aage ke liye apni free Gemini API key daalein.`);
    }
    const result = { ...saved };
    setData(result);
    setTab("explain");
    try {
      for (const [part, label] of STEPS) {
        if (result[part]) continue;
        setStatus(`${label} ban raha hai...`);
        const q = new URLSearchParams({ part, lang, topic: t.toLowerCase() });
        const r = await fetch(`/api/study?${q}`, { headers: apiKey ? { "x-user-key": apiKey } : {} });
        const json = await r.json().catch(() => null);
        if (!r.ok || !json) throw new Error(json?.error || "Server se jawab nahi mila.");
        result[part] = json;
        setData({ ...result });
        write(cacheKey, result);
      }
      if (!complete && !apiKey) write("study_usage", { day: today, count: used + 1 });
    } catch (e) {
      setError(e.message);
    }
    setStatus("");
  };

  const download = (mode) => {
    setPrintMode(mode);
    setTimeout(() => window.print(), 300);
  };

  const ready = data.explain;
  const views = {
    explain: ready && <Explain d={data.explain} />,
    questions: data.questions && <Questions d={data.questions} />,
    mcq: data.mcq && <Mcqs key={data.explain?.title} d={data.mcq} />,
    notes: ready && <Notes d={data.explain} />,
  };

  return (
    <ToolShell
      full
      badge="Students"
      title="AI Study Notes Maker"
      subtitle="Koi bhi topic likhein: depth explanation, important questions, MCQ aur handwritten notes, PDF download ke saath."
      faqs={[
        { question: "Kya ye free hai?", answer: `Haan. Roz ${FREE_PER_DAY} naye topic free hain. Apni Gemini API key se aur bana sakte hain.` },
        { question: "PDF kaise download karein?", answer: "Download button dabayein aur print window me 'Save as PDF' chunein." },
        { question: "Kya jawab hamesha sahi hote hain?", answer: "AI galti kar sakta hai. Important facts apni book se check karein." },
      ]}
    >
      <style>{css}</style>
      <Card>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="Topic" value={topic} onChange={setTopic} placeholder="Jaise: Photosynthesis" />
          <SelectField label="Language" value={lang} onChange={setLang}
            options={[{ value: "hinglish", label: "Hinglish" }, { value: "hindi", label: "हिन्दी" }, { value: "english", label: "English" }]} />
        </div>
        <details className="mt-4 text-sm text-slate-600">
          <summary className="cursor-pointer font-bold">Apni Gemini API key (optional)</summary>
          <input type="password" value={apiKey} placeholder="API key paste karein"
            onChange={(e) => { setApiKey(e.target.value.trim()); write("study_key", e.target.value.trim()); }}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
          <p className="mt-1 text-xs">
            Key aapke browser me save hoti hai aur request ke saath hamare server se hokar Google ko jaati hai. Server use save nahi karta. Key{" "}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="underline">Google AI Studio</a> se banayein (18+).
          </p>
        </details>
        <PrimaryButton onClick={generate} disabled={!!status} className="mt-5 w-full">
          {status ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />} {status || "Notes banao"}
        </PrimaryButton>
        {error && <div className="mt-4"><Note tone="red">{error}</Note></div>}
      </Card>

      {ready && (
        <Card className="mt-6">
          <Tabs options={TABS} value={tab} onChange={setTab} />
          <div className="mb-5 flex flex-wrap gap-2">
            <SmallButton disabled={!!status} onClick={() => download("all")}><Download size={15} /> Sab kuch PDF</SmallButton>
            <SmallButton disabled={!!status} onClick={() => download("notes")}><Download size={15} /> Sirf notes PDF</SmallButton>
          </div>
          <div className="text-sm leading-7 text-slate-700">
            {views[tab] || <p>{status || "Ye hissa nahi ban paya. 'Notes banao' dobara dabayein."}</p>}
          </div>
          <div className="mt-5"><Note tone="amber">AI se bana content hai. Important facts apni book se check karein.</Note></div>
        </Card>
      )}

      {ready && createPortal(
        <div className="study-sheet">
          {printMode === "all" && (
            <>
              <Explain d={data.explain} />
              {data.questions && <><h2>Important Questions</h2><Questions d={data.questions} /></>}
              {data.mcq && <><h2>MCQ</h2><Mcqs d={data.mcq} printing /></>}
              <h2>Handwritten Notes</h2>
            </>
          )}
          <Notes d={data.explain} />
        </div>,
        document.body
      )}
    </ToolShell>
  );
}