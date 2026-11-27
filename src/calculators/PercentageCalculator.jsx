import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator, Copy, Download, RefreshCw, Check, Percent, ShieldCheck, TrendingUp, BookOpen } from "lucide-react";
import { tools } from "../data/tools";

const percentageFaqs = [
  { q: "How do I calculate a percentage of a number?", a: "Divide the percentage by 100 and multiply it by the number. For example, 20% of 500 is (20 ÷ 100) × 500 = 100." },
  { q: "How do I find what percentage one number is of another?", a: "Divide the part by the whole and multiply by 100. For example, 25 out of 200 is (25 ÷ 200) × 100 = 12.5%." },
  { q: "How do I calculate percentage increase?", a: "Subtract the original value from the new value, divide the difference by the original value, then multiply by 100." },
  { q: "How do I calculate percentage decrease?", a: "Subtract the new value from the original value, divide the difference by the original value, then multiply by 100." },
  { q: "What is the difference between percentage and percentage points?", a: "A percentage describes a proportion out of 100. Percentage points describe the arithmetic difference between two percentages. A change from 20% to 25% is 5 percentage points." },
  { q: "Does this percentage calculator work with decimals?", a: "Yes. You can enter whole numbers or decimal values in the input fields." }
];

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const smallButton = "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";
const modes = [
  { id: "of", label: "Percentage of a Number", description: "Find X% of a number" },
  { id: "is", label: "What % Is A of B?", description: "Find what percentage one number is of another" },
  { id: "change", label: "Percentage Change", description: "Calculate increase or decrease" }
];

function Field({ label, value, onChange, placeholder }) {
  return <label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">{label}</span><input type="number" step="any" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inputClass} /></label>;
}
function Stat({ label, value }) {
  return <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p></div>;
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
}

export default function PercentageCalculator() {
  const [mode, setMode] = useState("of");
  const [first, setFirst] = useState("20");
  const [second, setSecond] = useState("500");
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (first.trim() === "" || second.trim() === "") return null;
    const a = Number(first), b = Number(second);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    if (mode === "of") return a < 0 ? null : { mode, a, b, answer: (a / 100) * b, formula: `(${a} ÷ 100) × ${b}`, label: `${a}% of ${b}` };
    if (mode === "is") return b === 0 ? null : { mode, a, b, answer: (a / b) * 100, formula: `(${a} ÷ ${b}) × 100`, label: `${a} is what % of ${b}?` };
    if (a === 0) return null;
    const difference = b - a, answer = (difference / a) * 100;
    return { mode, a, b, answer, difference, formula: `((${b} − ${a}) ÷ ${a}) × 100`, label: `Change from ${a} to ${b}`, direction: difference > 0 ? "Increase" : difference < 0 ? "Decrease" : "No change" };
  }, [first, second, mode]);

  const formatAnswer = (item = result) => !item ? "—" : item.mode === "of" ? item.answer.toLocaleString("en-IN", { maximumFractionDigits: 6 }) : `${item.answer.toLocaleString("en-IN", { maximumFractionDigits: 4 })}%`;
  const generate = () => {
    if (!result) { setNotice(mode === "is" ? "Please enter valid numbers. The whole value cannot be zero." : mode === "change" ? "Please enter valid numbers. The original value cannot be zero." : "Please enter valid numbers. Percentage cannot be negative."); return; }
    setHistory((items) => [{ id: `${Date.now()}-${items.length}`, ...result }, ...items].slice(0, 8));
    setNotice("Your percentage calculation is ready.");
  };
  const resultText = () => result ? [`Calculation: ${result.label}`, `Result: ${formatAnswer()}`, `Formula: ${result.formula}`, ...(mode === "change" ? [`Change: ${result.direction}`, `Difference: ${result.difference}`] : [])].join("\n") : "";
  const copyResult = async () => {
    if (!result) return;
    try { await navigator.clipboard.writeText(resultText()); setCopied(true); setNotice("Calculation result copied."); setTimeout(() => setCopied(false), 1600); }
    catch { setNotice("Copy was blocked by your browser. Please copy the result manually."); }
  };
  const downloadResult = () => {
    if (!result) return;
    const rows = [["Metric", "Value"], ["Calculation", result.label], ["Result", formatAnswer()], ["Formula", result.formula], ...(mode === "change" ? [["Change Type", result.direction], ["Difference", result.difference]] : [])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }), "calchub-percentage-result.csv");
  };
  const clearForm = () => { setFirst(""); setSecond(""); setNotice(""); setCopied(false); };
  const reset = () => { setMode("of"); setFirst("20"); setSecond("500"); setNotice(""); setCopied(false); };
  const changeMode = (next) => { setMode(next); if (next === "of") { setFirst("20"); setSecond("500"); } else if (next === "is") { setFirst("25"); setSecond("200"); } else { setFirst("80"); setSecond("100"); } setNotice(""); setCopied(false); };

  return <>
    <Header />
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-8"><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">PERCENTAGE CALCULATOR TOOL</span><h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Percentage Calculator</h1><p className="mt-2 text-sm leading-6 text-slate-500">Calculate percentages, find what percent one number is of another, and work out percentage increase or decrease.</p></div>
            <div className="mb-6"><span className="mb-3 block text-sm font-bold text-slate-800">Choose Calculation Type</span><div className="grid grid-cols-1 gap-2 sm:grid-cols-3">{modes.map((item) => { const active = mode === item.id; return <button key={item.id} type="button" onClick={() => changeMode(item.id)} className={`flex min-h-16 flex-col items-start justify-center rounded-xl border px-3 py-3 text-left transition ${active ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}><span className="text-xs font-bold">{item.label}</span><span className={`mt-1 text-[10px] leading-4 ${active ? "text-blue-100" : "text-slate-400"}`}>{item.description}</span></button>; })}</div></div>
            <div className="mb-7 space-y-4"><p className="text-sm font-bold text-slate-800">Enter Your Numbers</p>
              {mode === "of" ? <><Field label="Percentage (%)" value={first} onChange={(v) => { setFirst(v); setNotice(""); }} placeholder="e.g. 20" /><Field label="Number" value={second} onChange={(v) => { setSecond(v); setNotice(""); }} placeholder="e.g. 500" /></> : mode === "is" ? <><Field label="Part (A)" value={first} onChange={(v) => { setFirst(v); setNotice(""); }} placeholder="e.g. 25" /><Field label="Whole (B)" value={second} onChange={(v) => { setSecond(v); setNotice(""); }} placeholder="e.g. 200" /></> : <><Field label="Original Value" value={first} onChange={(v) => { setFirst(v); setNotice(""); }} placeholder="e.g. 80" /><Field label="New Value" value={second} onChange={(v) => { setSecond(v); setNotice(""); }} placeholder="e.g. 100" /></>}
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><Percent className="mt-0.5 shrink-0 text-blue-600" size={20} /><p className="text-sm leading-6 text-blue-800"><strong>Formula:</strong> {mode === "of" ? "(Percentage ÷ 100) × Number" : mode === "is" ? "(Part ÷ Whole) × 100" : "((New Value − Original Value) ÷ Original Value) × 100"}</p></div></div>
            </div>
            {notice && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}
            {!result && (first !== "" || second !== "") && <div className="mb-5 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">Enter valid numbers. Percentage cannot be negative in the first mode. The whole or original value cannot be zero in the other modes.</div>}
            <div className="grid grid-cols-2 gap-3"><button type="button" onClick={generate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"><Calculator size={19} /> Calculate Percentage</button><button type="button" onClick={copyResult} disabled={!result} className={smallButton}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy Result"}</button><button type="button" onClick={clearForm} className={smallButton}><Icons.Trash2 size={15} /> Clear Form</button><button type="button" onClick={reset} className={`${smallButton} col-span-2`}><RefreshCw size={15} /> Reset Example</button></div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Calculation Result</h2><span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{result ? "● Calculated" : "● Live Preview"}</span></div>
              <div className="mt-7 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white p-6 text-center"><div className="flex h-28 w-28 items-center justify-center rounded-full border-[9px] border-blue-100 bg-blue-50"><Percent size={45} className="text-blue-600" /></div><p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Your Answer</p><p className="mt-1 break-all text-3xl font-extrabold tabular-nums text-slate-900">{result ? formatAnswer() : "—"}</p><p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">{result ? result.label : "Enter your values to see the calculated result."}</p></div><p className="mt-4 text-center text-xs leading-5 text-blue-100">Results update as you enter valid numbers.</p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3"><Stat label="Calculation Type" value={result ? (mode === "of" ? "X% of Y" : mode === "is" ? "A as % of B" : "Percentage Change") : "—"} /><Stat label="Result" value={result ? formatAnswer() : "—"} /><Stat label="First Value" value={result ? result.a.toLocaleString("en-IN") : "—"} /><Stat label="Second Value" value={result ? result.b.toLocaleString("en-IN") : "—"} /></div>
            {result && mode === "change" && <div className={`mt-5 rounded-xl border p-4 ${result.difference >= 0 ? "border-emerald-100 bg-emerald-50" : "border-amber-100 bg-amber-50"}`}><div className="flex items-start gap-3"><TrendingUp className={`mt-0.5 shrink-0 ${result.difference >= 0 ? "text-emerald-600" : "text-amber-600"}`} size={21} /><p className={`text-sm leading-6 ${result.difference >= 0 ? "text-emerald-800" : "text-amber-800"}`}>{result.direction === "No change" ? "There is no percentage change between these values." : `This is a ${result.direction.toLowerCase()} of ${Math.abs(result.answer).toFixed(2)}%.`}</p></div></div>}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"><button type="button" onClick={downloadResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Download size={17} /> Download CSV</button><button type="button" onClick={copyResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"><Copy size={17} /> Copy Summary</button></div>
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} /><p className="text-sm leading-6 text-blue-800"><strong>Quick tip:</strong> Percentage change uses the original value as its base. If the original value is zero, percentage change is undefined.</p></div></div>
            <div className="mt-7"><p className="mb-3 text-sm font-bold text-slate-800">Calculation Formula</p><div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600">{result ? result.formula : (mode === "of" ? "(Percentage ÷ 100) × Number" : mode === "is" ? "(Part ÷ Whole) × 100" : "((New Value − Original Value) ÷ Original Value) × 100")}</div></div>
          </section>
        </div>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold text-slate-900">Recent Calculations</h2><p className="mt-2 text-sm text-slate-500">{history.length ? "Your recently calculated percentage results." : "Your percentage calculations will appear here."}</p></div>{history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}</div>
          {history.length ? <div className="grid gap-3 md:grid-cols-2">{history.map((item) => <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{item.mode === "of" ? "Percentage of Number" : item.mode === "is" ? "Part as Percentage" : "Percentage Change"}</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${item.label}: ${item.answer.toFixed(4)}${item.mode === "of" ? "" : "%"}`); setNotice("Previous calculation copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous calculation"><Copy size={15} /></button></div><p className="mt-3 text-sm font-bold text-slate-800">{item.label}</p><p className="mt-1 text-sm text-slate-600">Result: {item.answer.toLocaleString("en-IN", { maximumFractionDigits: 4 })}{item.mode === "of" ? "" : "%"}</p></div>)}</div> : <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center"><Percent size={30} className="text-blue-500" /><h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3><p className="mt-1 text-sm text-slate-500">Calculate a percentage and it will appear here during this session.</p></div>}
        </section>

        <section className="mt-12"><div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Percentages</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Percentages express values as parts of 100. They are useful for discounts, exam scores, business reports, interest rates, statistics and everyday comparisons.</p></div>
          <div className="grid gap-6 md:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">What Is a Percentage?</h3><p className="mt-3 text-sm leading-7 text-slate-600">A percentage is a way of expressing a number as a fraction of 100. The symbol % means “per hundred”. For example, 25% means 25 out of every 100.</p></article><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Common Percentage Formulas</h3><div className="mt-3 space-y-3 text-sm leading-6 text-slate-600"><p><strong>Percentage of a number:</strong> (X ÷ 100) × Number</p><p><strong>What percent:</strong> (Part ÷ Whole) × 100</p><p><strong>Percentage change:</strong> ((New − Original) ÷ Original) × 100</p></div></article><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2"><h3 className="text-xl font-bold text-slate-900">Where Are Percentages Used?</h3><div className="mt-4 grid gap-4 sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Shopping Discounts</h4><p className="mt-2 text-sm leading-6 text-slate-600">Find discount amounts and compare sale prices.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Exam Results</h4><p className="mt-2 text-sm leading-6 text-slate-600">Calculate marks as a percentage of total marks.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Growth and Change</h4><p className="mt-2 text-sm leading-6 text-slate-600">Measure increases or decreases between two values.</p></div></div></article></div>
        </section>

        <RelatedTools />
        <div className="mt-12"><UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about percentage calculations, formulas, increase and decrease." faqs={percentageFaqs} /></div>
      </div>
    </main>
    <Footer />
  </>;
}
