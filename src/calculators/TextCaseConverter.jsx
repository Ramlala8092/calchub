import React, { useMemo, useState } from "react";
import ToolShell, { Field, Tabs, SmallButton, CopyButton, PrimaryButton, Note, TextField, num } from "../components/ToolShell";

const words = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[\s_\-]+/).filter(Boolean);
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
const SMALL = new Set(["a", "an", "the", "and", "but", "or", "for", "nor", "on", "at", "to", "by", "in", "of", "up", "as"]);

const CASES = [
  ["UPPERCASE", (s) => s.toUpperCase()],
  ["lowercase", (s) => s.toLowerCase()],
  ["Title Case", (s) => s.toLowerCase().replace(/\b[\p{L}\p{N}']+/gu, (w, i) => (i > 0 && SMALL.has(w) ? w : cap(w)))],
  ["Sentence case", (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (m, a, b) => a + b.toUpperCase())],
  ["camelCase", (s) => words(s).map((w, i) => (i ? cap(w) : w.toLowerCase())).join("")],
  ["PascalCase", (s) => words(s).map(cap).join("")],
  ["snake_case", (s) => words(s).map((w) => w.toLowerCase()).join("_")],
  ["kebab-case", (s) => words(s).map((w) => w.toLowerCase()).join("-")],
  ["CONSTANT_CASE", (s) => words(s).map((w) => w.toUpperCase()).join("_")],
  ["aLtErNaTiNg", (s) => [...s].map((c, i) => (i % 2 ? c.toUpperCase() : c.toLowerCase())).join("")],
  ["iNVERSE", (s) => [...s].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("")],
];

const LOREM = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum".split(" ");

function makeLorem(kind, n, startClassic) {
  let seed = 7;
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const word = () => LOREM[Math.floor(rand() * LOREM.length)];
  const sentence = (first) => {
    const len = 8 + Math.floor(rand() * 9);
    const w = Array.from({ length: len }, word);
    if (first && startClassic) w.splice(0, 5, "lorem", "ipsum", "dolor", "sit", "amet");
    const s = w.join(" ");
    return s.charAt(0).toUpperCase() + s.slice(1) + ".";
  };
  if (kind === "words") {
    const w = Array.from({ length: n }, word);
    if (startClassic) ["lorem", "ipsum", "dolor", "sit", "amet"].forEach((x, i) => { if (i < n) w[i] = x; });
    return w.join(" ");
  }
  if (kind === "sentences") return Array.from({ length: n }, (_, i) => sentence(i === 0)).join(" ");
  return Array.from({ length: n }, (_, p) => Array.from({ length: 4 + Math.floor(rand() * 3) }, (_, i) => sentence(p === 0 && i === 0)).join(" ")).join("\n\n");
}

const faqs = [
  { q: "Which text cases are supported?", a: "UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, alternating and inverse case." },
  { q: "Does Title Case skip small words?", a: "Yes. Short words like 'and', 'of' and 'the' stay lowercase unless they start the title, as in most style guides." },
  { q: "What is Lorem Ipsum?", a: "Lorem Ipsum is placeholder text used by designers and developers to fill a layout before the real content is ready." },
  { q: "Can I start with the classic 'Lorem ipsum dolor sit amet'?", a: "Yes. Keep the classic start option on, or turn it off for fully random text." },
  { q: "Is my text uploaded?", a: "No. Everything runs in your browser and nothing is stored or sent." },
  { q: "Does it work with Hindi or other languages?", a: "Case conversion applies to letters that have upper and lower case, such as English. Scripts without case, such as Hindi, stay unchanged." },
];

export default function TextCaseConverter() {
  const [tab, setTab] = useState("case");
  const [text, setText] = useState("");
  const [applied, setApplied] = useState("");
  const [kind, setKind] = useState("paragraphs");
  const [count, setCount] = useState("3");
  const [classic, setClassic] = useState(true);

  const lorem = useMemo(() => makeLorem(kind, Math.min(Math.max(Math.round(num(count)), 1), 200), classic), [kind, count, classic]);
  const shown = applied || text;
  const stats = useMemo(() => ({ chars: shown.length, words: shown.trim() ? shown.trim().split(/\s+/).length : 0, lines: shown ? shown.split("\n").length : 0 }), [shown]);

  const leftPane = (
    <div className="space-y-4">
      <Tabs value={tab} onChange={setTab} options={[{ value: "case", label: "Text case converter" }, { value: "lorem", label: "Lorem ipsum generator" }]} />
      {tab === "case" ? (
        <>
          <TextField label="Your text" rows={8} value={text} onChange={(v) => { setText(v); setApplied(""); }} placeholder="Type or paste text here" />
          <div className="flex flex-wrap gap-2">
            {CASES.map(([name, fn]) => <SmallButton key={name} onClick={() => setApplied(fn(text))} disabled={!text}>{name}</SmallButton>)}
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount" value={count} onChange={setCount} min="1" />
            <label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">Type</span>
              <select value={kind} onChange={(e) => setKind(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800"><option value="paragraphs">Paragraphs</option><option value="sentences">Sentences</option><option value="words">Words</option></select></label>
          </div>
          <label className="flex items-center gap-3 text-sm font-semibold text-slate-700"><input type="checkbox" checked={classic} onChange={(e) => setClassic(e.target.checked)} className="h-4 w-4" /> Start with “Lorem ipsum dolor sit amet”</label>
        </>
      )}
    </div>
  );

  const rightPane = (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold">{tab === "case" ? "Converted Text" : "Generated Text"}</h2>
        <div className="mt-5 min-h-[260px] whitespace-pre-wrap break-words rounded-xl border border-white/20 bg-white p-5 text-sm leading-7 text-slate-800">
          {tab === "case" ? (shown || <span className="text-slate-400">Your converted text will appear here.</span>) : lorem}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <CopyButton label="Copy text" text={() => (tab === "case" ? shown : lorem)} />
        {tab === "case" && applied && <SmallButton onClick={() => { setText(applied); setApplied(""); }}>Use as input</SmallButton>}
        {tab === "case" && <span className="text-xs font-semibold text-slate-500">{stats.chars} characters · {stats.words} words · {stats.lines} lines</span>}
      </div>
    </>
  );

  return (
    <ToolShell
      badge="TEXT CASE CONVERTER & LOREM IPSUM TOOL"
      title="Text Case Converter & Lorem Ipsum Generator"
      subtitle="Change text to any case in one click, or generate placeholder text for designs and documents."
      left={leftPane}
      right={rightPane}
      aboutHeading="About Text Case and Placeholder Text"
      about={[
        { title: "Fix text in seconds", body: "Pasted a heading in capitals or a variable name in the wrong style? Pick a case and copy the result instead of retyping." },
        { title: "Placeholder text for layouts", body: "Generate paragraphs, sentences or words of Lorem Ipsum to test how a page, poster or document looks before the final copy arrives." },
      ]}
      faqs={faqs}
    />
  );
}
