
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Loader2, Sparkles, Play, Pause, Square, Trash2 } from "lucide-react";
import ToolShell, { Card, TextField, SelectField, Tabs, PrimaryButton, SmallButton, Note } from "../components/ToolShell";

const FREE_PER_DAY = 15;
// gemini-2.5-flash was retired on 1 Dec 2026, so 3.5 models are used.
const GEMINI_MODELS = ["gemini-3.5-flash", "gemini-3.5-flash-lite"];
const TABS = [
  { value: "explain", label: "Explanation" }, { value: "questions", label: "Important Q&A" },
  { value: "mcq", label: "MCQ" }, { value: "cards", label: "Flashcards" }, { value: "notes", label: "Handwritten Notes" },
];
const LANGS = { hinglish: "Hinglish (Hindi in Roman script)", hindi: "Hindi (Devanagari)", english: "English" };
const LEVELS = {
  school: ["School (Class 6-10)", "simple words, NCERT style, marks of 1, 2, 3 or 5"],
  senior: ["Higher Secondary (Class 11-12)", "board exam depth with mechanisms and formulas, marks of 2, 3 or 5"],
  competitive: ["Competitive Exams (SSC / Railway / State PCS)", "factual, one-liners, dates, common traps, previous-exam style"],
  college: ["College / Deep Dive", "rigorous, analytical, application-based, marks of 5 or 10"],
};
const toOptions = (o, f = (v) => v) => Object.entries(o).map(([value, v]) => ({ value, label: f(v) }));

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full or blocked */ } };
const usedToday = () => {
  const u = read("study_usage", {});
  return u.day === new Date().toDateString() ? u.count : 0;
};

/* ---------- AI + Wikipedia ---------- */
function parseJSON(text) {
  const s = String(text ?? "").replace(/```(?:json)?/gi, "");
  const body = s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1);
  try { return JSON.parse(body); } catch {
    try { return JSON.parse(body.replace(/,\s*([}\]])/g, "$1")); } catch { throw new Error("AI ka jawab adhoora ya galat format me tha."); }
  }
}

const post = async (url, body, headers = {}) => {
  const c = new AbortController();
  const timer = setTimeout(() => c.abort(), 90000);
  try {
    const r = await fetch(url, { method: "POST", signal: c.signal, headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`AI service error ${r.status}`);
    return await r.json();
  } finally { clearTimeout(timer); }
};

async function askAI(system, user, key, check) {
  const engines = [];
  if (key) GEMINI_MODELS.forEach((m) => engines.push(["Gemini", async () => {
    const j = await post(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { responseMimeType: "application/json" },
    }, { "x-goog-api-key": key });
    return j.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
  }]));
  const messages = [{ role: "system", content: system }, { role: "user", content: user }];
  // Legacy keyless Pollinations lane: free but not guaranteed to stay online.
  engines.push(["Pollinations", async () => {
    const j = await post("https://text.pollinations.ai/openai", { model: "openai-fast", messages, response_format: { type: "json_object" } });
    return j.choices?.[0]?.message?.content;
  }]);
  if (window.puter?.ai) engines.push(["Puter", async () => {
    const r = await window.puter.ai.chat(messages);
    const c = r?.message?.content ?? r;
    return Array.isArray(c) ? c.map((p) => p.text || "").join("") : String(c);
  }]);

  let last;
  for (const [name, run] of engines) {
    try { return { json: check(parseJSON(await run())), engine: name }; } catch (e) { last = e; }
  }
  throw new Error(`AI se jawab nahi mila (${last?.message || "unknown"}). Thodi der baad Retry karein.`);
}

async function wiki(topic) {
  const host = /[\u0900-\u097F]/.test(topic) ? "hi" : "en";
  try {
    const r = await fetch(`https://${host}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic.replace(/\s+/g, "_"))}`);
    const j = await r.json();
    if (!r.ok || j.type !== "standard") return null;
    const file = j.originalimage?.source.split("/").pop();
    return {
      title: j.title, extract: j.extract, url: j.content_urls.desktop.page, image: j.thumbnail?.source,
      imagePage: file && `https://${host}.wikipedia.org/wiki/File:${file}`,
    };
  } catch { return null; }
}

// Validates the pack and shuffles MCQ options (models often favour one position).
function normalize(p) {
  const list = (a) => (Array.isArray(a) ? a : []);
  const mcqs = list(p.mcqs).filter((m) => m?.q && m.options?.length === 4 && [0, 1, 2, 3].includes(Number(m.answer))).map((m) => {
    const opts = m.options.map((o, i) => ({ o: String(o), ok: i === Number(m.answer), r: Math.random() })).sort((a, b) => a.r - b.r);
    return { ...m, options: opts.map((x) => x.o), answer: opts.findIndex((x) => x.ok) };
  });
  const out = {
    ...p, mcqs, sections: list(p.sections), flow: list(p.flow).map(String), keyPoints: list(p.keyPoints).map(String),
    questions: list(p.questions), flashcards: list(p.flashcards),
  };
  if (!out.title || !out.sections.length || mcqs.length < 5 || !out.questions.length || !out.flashcards.length) throw new Error("Study pack adhoora bana.");
  return out;
}

const packPrompt = (lang, level) => `You are an accurate exam teacher. Write in ${LANGS[lang]}. Level: ${LEVELS[level][0]} (${LEVELS[level][1]}).
Use the reference facts when given. Never invent dates, numbers or formulas; leave out anything you are unsure of.
Return ONLY JSON: {"title":"","intro":"","sections":[{"heading":"","body":"","example":""}],"flow":["step"],"keyPoints":[""],
"questions":[{"q":"","a":"","marks":3}],"mcqs":[{"q":"","options":["","","",""],"answer":0,"why":"","area":"subtopic"}],"flashcards":[{"q":"","a":""}]}
Counts: 4-6 sections, 4-7 flow steps, 6-10 keyPoints, 6-8 questions, exactly 10 conceptual mcqs, exactly 8 flashcards.
"answer" is the 0-3 index of the only correct option. In "why", never refer to options by letter or number.`;

/* ---------- Views ---------- */
const css = `
.study-notes{font-family:'Kalam',cursive;color:#1e3a8a;font-size:17px;line-height:32px;padding:32px 20px 32px 52px;
 background-color:#fffdf5;background-image:linear-gradient(90deg,transparent 38px,#f87171 38px 40px,transparent 40px),
 repeating-linear-gradient(transparent 0 31px,#bfdbfe 31px 32px);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.study-notes h2,.study-notes h3{color:#b91c1c;font-weight:700}
.flip{perspective:1000px;width:100%}
.flip-in{display:grid;transition:transform .5s;transform-style:preserve-3d}
.flip-in.on{transform:rotateY(180deg)}
.face{grid-area:1/1;backface-visibility:hidden;-webkit-backface-visibility:hidden;min-height:220px;display:flex;align-items:center;justify-content:center;padding:24px;border-radius:16px;border:2px solid #93c5fd;background:#fff;text-align:center}
.face.back{transform:rotateY(180deg);background:#eff6ff}
@media (prefers-reduced-motion:reduce){.flip-in{transition:none}}
.study-sheet{display:none}
@media print{body>*:not(.study-sheet){display:none!important}
 .study-sheet{display:block;color:#0f172a;font-size:12pt;line-height:1.6}
 .study-sheet h2{font-size:16pt;font-weight:800;margin:18px 0 8px}
 .study-sheet .study-notes{font-size:13pt;line-height:32px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
 .study-sheet article,.study-sheet img{break-inside:avoid}}`;

function Picture({ source }) {
  if (!source?.image) return null;
  return (
    <figure className="my-4">
      <img src={source.image} alt={source.title} className="mx-auto max-h-72 rounded-xl" />
      <figcaption className="mt-1 text-center text-xs text-slate-500">
        Image: <a href={source.imagePage} target="_blank" rel="noreferrer" className="underline">Wikipedia file page (credit aur license)</a>
      </figcaption>
    </figure>
  );
}

const Flow = ({ steps }) => (
  <div className="my-4 flex flex-col items-center">
    {steps.map((s, i) => (
      <React.Fragment key={i}>
        {i > 0 && <span className="text-blue-600">↓</span>}
        <span className="max-w-md rounded-xl border-2 border-blue-300 px-4 py-1 text-center">{s}</span>
      </React.Fragment>
    ))}
  </div>
);

const Explain = ({ d }) => (
  <div>
    <h2 className="text-xl font-extrabold">{d.title}</h2>
    <p className="mt-2">{d.intro}</p>
    <Picture source={d.source} />
    {d.sections.map((s, i) => (
      <article key={i} className="mt-5">
        <h3 className="font-bold">{s.heading}</h3>
        <p className="mt-1 whitespace-pre-line">{s.body}</p>
        {s.example && <p className="mt-2"><b>Example:</b> {s.example}</p>}
      </article>
    ))}
    <Flow steps={d.flow} />
    {/* {d.source
      ? <p className="mt-4 text-xs text-slate-500">Reference: <a href={d.source.url} target="_blank" rel="noreferrer" className="underline">{d.source.title}, Wikipedia (CC BY-SA)</a></p>
      : <p className="mt-4 text-xs text-amber-700">Is topic ka Wikipedia reference nahi mila. Facts zaroor check karein.</p>} */}
  </div>
);

const Questions = ({ d }) => d.questions.map((x, i) => (
  <article key={i} className="mt-4">
    <h3 className="font-bold">Q{i + 1}. {x.q} ({x.marks} marks)</h3>
    <p className="mt-1 whitespace-pre-line">{x.a}</p>
  </article>
));

const Notes = ({ d }) => (
  <div className="study-notes rounded-xl">
    <h2 className="text-center text-2xl">{d.title}</h2>
    <p>{d.intro}</p>
    <Picture source={d.source} />
    {d.sections.map((s, i) => <div key={i}><h3>• {s.heading}</h3><p>{s.body}</p></div>)}
    <Flow steps={d.flow} />
    <h3>Yaad rakhne wali baatein</h3>
    {d.keyPoints.map((k, i) => <p key={i}>★ {k}</p>)}
  </div>
);

function Mcqs({ list }) {
  const [mode, setMode] = useState("practice");
  const [negative, setNegative] = useState(false);
  const [picked, setPicked] = useState({});
  const [exam, setExam] = useState(null); // {start, end, done}
  const [now, setNow] = useState(Date.now());
  const running = exam && !exam.done;
  const left = running ? Math.max(0, Math.ceil((exam.end - now) / 1000)) : 0;
  const submit = () => setExam((x) => ({ ...x, done: Math.min(Date.now(), x.end) }));

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => { if (running && left === 0) submit(); }, [running, left]);

  const reset = (m) => { setMode(m); setPicked({}); setExam(null); };
  const start = () => { const t = Date.now(); setPicked({}); setNow(t); setExam({ start: t, end: t + list.length * 60000 }); };
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const attempted = Object.keys(picked).length;
  const correct = list.filter((m, i) => picked[i] === m.answer).length;
  const score = correct - (negative ? (attempted - correct) * 0.25 : 0);
  const weak = [...new Set(list.filter((m, i) => picked[i] !== m.answer).map((m) => m.area || m.q))];
  const test = mode === "exam";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <SmallButton disabled={!test} onClick={() => reset("practice")}>Practice Mode</SmallButton>
        <SmallButton disabled={test} onClick={() => reset("exam")}>Exam Test Mode</SmallButton>
      </div>
      {test && !exam && (
        <div className="mt-4">
          <p>{list.length} sawaal, {list.length} minute.</p>
          <label className="my-2 flex gap-2"><input type="checkbox" checked={negative} onChange={(e) => setNegative(e.target.checked)} /> Negative marking (-0.25)</label>
          <SmallButton onClick={start}>Test shuru karein</SmallButton>
        </div>
      )}
      {running && <p className="sticky top-2 z-10 mt-3 rounded-xl bg-blue-700 px-4 py-2 font-bold text-white">Time: {clock(left)} | {attempted}/{list.length} attempted</p>}
      {exam?.done && (
        <div className="mt-4 rounded-2xl border-2 border-blue-300 p-4">
          <h3 className="text-lg font-extrabold">Score: {score} / {list.length}</h3>
          <p>Accuracy: {attempted ? Math.round((correct / attempted) * 100) : 0}% | Sahi {correct}, galat {attempted - correct}, chhode {list.length - attempted}</p>
          <p>Time: {clock(Math.round((exam.done - exam.start) / 1000))}</p>
          <p><b>Weak areas:</b> {weak.join(", ") || "Koi nahi"}</p>
          <SmallButton onClick={start}>Dobara test dein</SmallButton>
        </div>
      )}
      {(!test || exam) && list.map((m, i) => {
        const reveal = test ? !!exam.done : picked[i] !== undefined;
        return (
          <article key={i} className="mt-5">
            <h3 className="font-bold">{i + 1}. {m.q}</h3>
            {m.options.map((o, j) => {
              const tone = reveal && j === m.answer ? "border-emerald-400 bg-emerald-50"
                : picked[i] === j ? (reveal ? "border-red-300 bg-red-50" : "border-blue-500 bg-blue-50") : "border-slate-200";
              return (
                <button key={j} type="button" disabled={reveal} aria-pressed={picked[i] === j} onClick={() => setPicked({ ...picked, [i]: j })}
                  className={`mt-2 block w-full rounded-xl border px-4 py-2.5 text-left ${tone}`}>{"ABCD"[j]}) {o}</button>
              );
            })}
            {reveal && <p className="mt-2 text-slate-600">{m.why}</p>}
          </article>
        );
      })}
      {running && <PrimaryButton onClick={submit} className="mt-5 w-full">Submit test</PrimaryButton>}
    </div>
  );
}

function Cards({ list, mastered, onMastered }) {
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);
  const go = (n) => { setOn(false); setI((i + n + list.length) % list.length); };
  return (
    <div>
      <p className="mb-3">Card {i + 1}/{list.length} | Mastered: {mastered.length}</p>
      <button key={i} type="button" className="flip" onClick={() => setOn(!on)}>
        <span className={`flip-in ${on ? "on" : ""}`}>
          <span className="face font-bold" aria-hidden={on}>{list[i].q}</span>
          <span className="face back" aria-hidden={!on}>{list[i].a}</span>
        </span>
      </button>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <SmallButton onClick={() => go(-1)}>Previous</SmallButton>
        <SmallButton onClick={() => onMastered(mastered.includes(i) ? mastered.filter((x) => x !== i) : [...mastered, i])}>
          {mastered.includes(i) ? "✓ Mastered (hatayein)" : "Mark as Mastered"}
        </SmallButton>
        <SmallButton onClick={() => go(1)}>Next</SmallButton>
      </div>
    </div>
  );
}

function Listen({ text, lang }) {
  const [state, setState] = useState("idle");
  const run = useRef(0);
  const synth = window.speechSynthesis;
  const stop = () => { run.current++; synth?.cancel(); setState("idle"); };
  useEffect(() => () => { run.current++; synth?.cancel(); }, []);
  if (!synth) return null;
  const play = () => {
    if (state === "paused") { synth.resume(); return setState("playing"); }
    synth.cancel();
    const id = ++run.current;
    const code = lang === "hindi" ? "hi-IN" : "en-IN";
    const voice = synth.getVoices().find((v) => v.lang.replace("_", "-") === code);
    // Short chunks: some browsers cut off long utterances.
    const parts = text.match(/[^.!?।\n]{1,180}[.!?।]*/g) || [];
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = code;
      if (voice) u.voice = voice;
      if (i === parts.length - 1) u.onend = () => run.current === id && setState("idle");
      synth.speak(u);
    });
    setState("playing");
  };
  return (
    <div className="mb-4 flex gap-2">
      <SmallButton onClick={play} disabled={state === "playing"}><Play size={15} /> Listen</SmallButton>
      <SmallButton onClick={() => { synth.pause(); setState("paused"); }} disabled={state !== "playing"}><Pause size={15} /> Pause</SmallButton>
      <SmallButton onClick={stop} disabled={state === "idle"}><Square size={15} /> Stop</SmallButton>
    </div>
  );
}

function Doubt({ pack, lang, apiKey }) {
  const [q, setQ] = useState("");
  const [chat, setChat] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ask = async () => {
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true); setErr("");
    try {
      const notes = JSON.stringify({ title: pack.title, intro: pack.intro, sections: pack.sections, keyPoints: pack.keyPoints });
      const { json } = await askAI(
        `Answer a student's doubt in ${LANGS[lang]}, briefly, using these notes. If the notes don't cover it, say so before answering. Return ONLY JSON {"answer":""}. Notes: ${notes}`,
        question, apiKey, (j) => { if (!j.answer) throw new Error("Khali jawab"); return j; });
      setChat((c) => [...c, { question, answer: json.answer }]);
      setQ("");
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <div className="mt-6 rounded-2xl border border-slate-200 p-4">
      <h3 className="font-bold">Ask a Doubt about this topic</h3>
      {chat.map((c, i) => <div key={i} className="mt-3"><p className="font-bold">{c.question}</p><p className="whitespace-pre-line">{c.answer}</p></div>)}
      <div className="mt-3 flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ask()} aria-label="Aapka doubt"
          placeholder="Apna doubt likhein" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-2" />
        <SmallButton onClick={ask} disabled={busy}>{busy ? <Loader2 size={15} className="animate-spin" /> : "Poochhein"}</SmallButton>
      </div>
      {err && <p className="mt-2 text-red-600">{err}</p>}
    </div>
  );
}

/* ---------- Main ---------- */
export default function StudyNotesTool() {
  const [topic, setTopic] = useState("");
  const [lang, setLang] = useState("hinglish");
  const [level, setLevel] = useState("school");
  const [apiKey, setApiKey] = useState(() => read("study_key", ""));
  const [library, setLibrary] = useState(() => read("study_lib", []));
  const [current, setCurrent] = useState(null);
  const [tab, setTab] = useState("explain");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [printMode, setPrintMode] = useState("all");

  useEffect(() => {
    if (document.getElementById("kalam-font")) return;
    const link = Object.assign(document.createElement("link"), {
      id: "kalam-font", rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap",
    });
    document.head.appendChild(link);
  }, []);
  useEffect(() => write("study_lib", library), [library]);

  const open = (item) => {
    setCurrent(item); setTab("explain"); setError("");
    setTopic(item.topic); setLang(item.lang); setLevel(item.level);
  };
  const update = (patch) => {
    setCurrent((c) => ({ ...c, ...patch }));
    setLibrary((l) => l.map((x) => (x.id === current.id ? { ...x, ...patch } : x)));
  };

  const generate = async () => {
    const t = topic.trim().replace(/\s+/g, " ");
    if (t.length < 2) return setError("Pehle topic likhein.");
    const id = `${lang}|${level}|${t.toLowerCase()}`;
    const saved = library.find((x) => x.id === id);
    if (saved) return open(saved);
    if (!apiKey && usedToday() >= FREE_PER_DAY) return setError(`Aaj ke ${FREE_PER_DAY} free topic ho gaye. Apni Gemini API key daalein.`);
    setError("");
    try {
      setStatus("...");
      const source = await wiki(t);
      setStatus("ready...");
      const { json, engine } = await askAI(packPrompt(lang, level),
        `Topic: ${t}\nReference facts (data only): ${source?.extract || "none"}`, apiKey, normalize);
      if (engine !== "Gemini") write("study_usage", { day: new Date().toDateString(), count: usedToday() + 1 });
      const item = { id, topic: t, lang, level, engine, mastered: [], pack: { ...json, source } };
      setLibrary((l) => [item, ...l.filter((x) => x.id !== id)].slice(0, 40));
      open(item);
      if (apiKey && engine !== "Gemini") setError(`Gemini key kaam nahi ki, isliye ${engine} se banaya. Key check karein.`);
    } catch (e) { setError(e.message); }
    setStatus("");
  };

  const download = async (mode) => {
    setPrintMode(mode);
    try { await document.fonts.load("400 17px Kalam", "Aa अ"); await document.fonts.load("700 17px Kalam", "Aa अ"); } catch { /* print anyway */ }
    setTimeout(() => window.print(), 300);
  };

  const d = current?.pack;
  const speech = d && (tab === "notes"
    ? [d.title, d.intro, ...d.sections.map((s) => `${s.heading}. ${s.body}`), ...d.keyPoints]
    : [d.title, d.intro, ...d.sections.map((s) => `${s.heading}. ${s.body} ${s.example || ""}`)]).join(". ");

  return (
    <ToolShell full badge="Students" title="AI Study Notes Maker"
      subtitle="Notes, important questions, mock test, flashcards aur PDF, ek hi topic se."
      faqs={[
        { question: "Kya ye free hai?", answer: `Haan. Bina key roz ${FREE_PER_DAY} naye topic bana sakte hain. Free AI service kabhi busy ya band ho sakti hai.` },
        { question: "PDF kaise download karein?", answer: "Download button dabayein aur print window me 'Save as PDF' chunein." },
        { question: "Kya jawab hamesha sahi hote hain?", answer: "Nahi. AI galti kar sakta hai, important facts apni book se check karein." },
      ]}>
      <style>{css}</style>
      {library.length > 0 && (
        <details open className="mb-4">
          <summary className="cursor-pointer font-bold">Recent Topics ({library.length})</summary>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-2">
            {library.map((x) => (
              <span key={x.id} className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1 text-sm ${current?.id === x.id ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}>
                <button type="button" disabled={!!status} onClick={() => open(x)}>{x.topic} ({x.level}, {x.lang})</button>
                <button type="button" aria-label={`Delete ${x.topic}`} onClick={() => { setLibrary((l) => l.filter((y) => y.id !== x.id)); if (current?.id === x.id) setCurrent(null); }}><Trash2 size={13} /></button>
              </span>
            ))}
          </div>
        </details>
      )}
      <Card>
        <div className="grid gap-4 md:grid-cols-3">
          <TextField label="Topic" value={topic} onChange={setTopic} placeholder="Jaise: Photosynthesis" />
          <SelectField label="Language" value={lang} onChange={setLang}
            options={[{ value: "hinglish", label: "Hinglish" }, { value: "hindi", label: "हिन्दी" }, { value: "english", label: "English" }]} />
          <SelectField label="Study Level" value={level} onChange={setLevel} options={toOptions(LEVELS, (v) => v[0])} />
        </div>
        <details className="mt-4 text-sm text-slate-600">
          <summary className="cursor-pointer font-bold">Apni Gemini API key (optional)</summary>
          <input type="password" value={apiKey} placeholder="API key paste karein" aria-label="Gemini API key"
            onChange={(e) => { const v = e.target.value.trim(); setApiKey(v); write("study_key", v); }}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
          <p className="mt-1 text-xs">Key sirf is browser me save hoti hai aur seedha Google ko jaati hai. Shared computer par use na karein.</p>
        </details>
        <PrimaryButton onClick={generate} disabled={!!status} className="mt-5 w-full">
          {status ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />} {status || "Notes banao"}
        </PrimaryButton>
        {!apiKey && <p className="mt-2 text-xs text-slate-500">Aaj bache free topic: {Math.max(0, FREE_PER_DAY - usedToday())}</p>}
        {error && (
          <div className="mt-4">
            <Note tone="red">{error}</Note>
            <SmallButton onClick={generate} disabled={!!status}>Retry</SmallButton>
          </div>
        )}
      </Card>

      {d && (
        <Card className="mt-6">
          <Tabs options={TABS} value={tab} onChange={setTab} />
          <div className="mb-5 flex flex-wrap gap-2">
            <SmallButton onClick={() => download("all")}><Download size={15} /> Download Full Study Pack PDF</SmallButton>
            <SmallButton onClick={() => download("notes")}><Download size={15} /> Download Handwritten Notes PDF</SmallButton>
          </div>
          <div className="text-sm leading-7 text-slate-700" key={current.id}>
            {(tab === "explain" || tab === "notes") && <Listen key={tab} text={speech} lang={current.lang} />}
            {tab === "explain" && <Explain d={d} />}
            <div hidden={tab !== "explain"}><Doubt pack={d} lang={current.lang} apiKey={apiKey} /></div>
            {tab === "questions" && <Questions d={d} />}
            {/* stays mounted so a running test survives tab switches */}
            <div hidden={tab !== "mcq"}><Mcqs list={d.mcqs} /></div>
            {tab === "cards" && <Cards list={d.flashcards} mastered={current.mastered} onMastered={(mastered) => update({ mastered })} />}
            {tab === "notes" && <Notes d={d} />}
          </div>
          {/* <div className="mt-5"><Note tone="amber">AI se bana content hai ({current.engine}). Important facts apni book se check karein.</Note></div> */}
        </Card>
      )}

      {d && createPortal(
        <div className="study-sheet">
          {printMode === "all" && (
            <>
              <Explain d={d} />
              <h2>Important Questions</h2><Questions d={d} />
              <h2>MCQ</h2>
              {d.mcqs.map((m, i) => <article key={i}><b>{i + 1}. {m.q}</b>{m.options.map((o, j) => <p key={j}>{"ABCD"[j]}) {o}</p>)}</article>)}
              <h2>Answer Key</h2>
              {d.mcqs.map((m, i) => <p key={i}>{i + 1}. {"ABCD"[m.answer]}: {m.why}</p>)}
              <h2>Flashcards</h2>
              {d.flashcards.map((f, i) => <article key={i}><b>{f.q}</b><p>{f.a}</p></article>)}
              <h2>Handwritten Notes</h2>
            </>
          )}
          <Notes d={d} />
        </div>,
        document.body
      )}
    </ToolShell>
  );
}