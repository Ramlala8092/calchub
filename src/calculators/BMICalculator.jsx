import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator, Copy, Download, RefreshCw, Check, ShieldCheck, Scale, HeartPulse } from "lucide-react";
import { tools } from "../data/tools";

const bmiFaqs = [
  { q: "What is BMI?", a: "BMI (Body Mass Index) is a screening measure that uses height and weight to estimate whether an adult's weight falls within a commonly used range." },
  { q: "How do I calculate BMI?", a: "For metric units, divide weight in kilograms by height in metres squared: BMI = weight (kg) ÷ height (m)²." },
  { q: "What are the standard adult BMI categories?", a: "Common adult categories are below 18.5 (underweight), 18.5–24.9 (healthy weight), 25.0–29.9 (overweight), and 30 or above (obesity)." },
  { q: "Is BMI accurate for everyone?", a: "BMI is a screening tool, not a diagnosis. It may not fully reflect health for athletes, older adults, pregnant people or people with unusually high muscle mass." },
  { q: "Does BMI measure body fat?", a: "No. BMI does not directly measure body fat or show where fat is stored. A healthcare professional can interpret it alongside other health measures." },
  { q: "Can I use BMI to track my progress over time?", a: "Yes, as one of several measures. Checking your BMI at regular intervals can show a general trend, but it should be read alongside waist size, fitness, diet and advice from a healthcare professional rather than used as the only goal." },
];

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const smallButton = "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

function Field({ label, value, onChange, placeholder, min, step = "any" }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-800">{label}</span>
      <input type="number" min={min} step={step} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={inputClass} />
    </label>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

export default function BMICalculator() {
  const [unit, setUnit] = useState("metric");
  const [age, setAge] = useState("25");
  const [weight, setWeight] = useState("65");
  const [height, setHeight] = useState("170");
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const a = Number(age);
    const w = Number(weight);
    const h = Number(height);
    if (!a || a < 18 || a > 120 || !w || !h || w <= 0 || h <= 0) return null;
    const bmi = unit === "metric" ? w / ((h / 100) ** 2) : (w / (h ** 2)) * 703;
    if (!Number.isFinite(bmi) || bmi < 10 || bmi > 100) return null;

    let category = "Healthy weight";
    let range = "18.5 – 24.9";
    let color = "text-emerald-700";
    if (bmi < 18.5) { category = "Underweight"; range = "Below 18.5"; color = "text-amber-700"; }
    else if (bmi < 25) { category = "Healthy weight"; range = "18.5 – 24.9"; color = "text-emerald-700"; }
    else if (bmi < 30) { category = "Overweight"; range = "25.0 – 29.9"; color = "text-orange-700"; }
    else { category = "Obesity"; range = "30 or above"; color = "text-rose-700"; }

    const heightM = unit === "metric" ? h / 100 : h * 0.0254;
    const minKg = 18.5 * heightM * heightM;
    const maxKg = 24.9 * heightM * heightM;
    return { bmi: bmi.toFixed(1), category, range, color, healthyWeight: `${minKg.toFixed(1)}–${maxKg.toFixed(1)} kg` };
  }, [unit, age, weight, height]);

  const resultText = result
    ? `BMI Calculator\nBMI: ${result.bmi}\nCategory: ${result.category}\nAdult reference range: ${result.range}\nHealthy-weight reference for entered height: ${result.healthyWeight}`
    : "";

  const calculate = () => {
    if (!result) { setNotice("Please enter valid details. This calculator is designed for adults aged 18 and above."); return; }
    setHistory((items) => [{ id: `${Date.now()}-${items.length}`, date: new Date().toLocaleString(), bmi: result.bmi, category: result.category, range: result.range }, ...items].slice(0, 8));
    setNotice("Your BMI result is ready. BMI is a screening measure, not a diagnosis.");
  };

  const copyResults = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(resultText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { setNotice("Copy was blocked by your browser. You can select and copy the result manually."); }
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const downloadResults = () => {
    if (!result) return;
    const csv = [
      "Metric,Value",
      `BMI,${result.bmi}`,
      `Category,${result.category}`,
      `Adult reference range,${result.range}`,
      `Healthy-weight reference,${result.healthyWeight}`
    ].join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "calchub-bmi-results.csv");
  };

  const resetForm = () => { setUnit("metric"); setAge("25"); setWeight("65"); setHeight("170"); setHistory([]); setNotice(""); };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">HEALTH & FITNESS TOOL</span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">BMI Calculator</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Calculate your Body Mass Index using your height and weight, and view your adult BMI category instantly.</p>
              </div>

              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold text-slate-800">Measurement Units</span>
                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  <button type="button" onClick={() => { setUnit("metric"); setWeight("65"); setHeight("170"); }} className={`rounded-md px-3 py-1.5 text-xs font-bold ${unit === "metric" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500"}`}>Metric (kg / cm)</button>
                  <button type="button" onClick={() => { setUnit("imperial"); setWeight("143"); setHeight("67"); }} className={`rounded-md px-3 py-1.5 text-xs font-bold ${unit === "imperial" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500"}`}>Imperial (lb / in)</button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Age (years)" value={age} onChange={setAge} placeholder="e.g. 25" min="18" />
                <Field label={`Weight (${unit === "metric" ? "kg" : "lb"})`} value={weight} onChange={setWeight} placeholder={unit === "metric" ? "e.g. 65" : "e.g. 143"} min="1" />
                <div className="sm:col-span-2"><Field label={`Height (${unit === "metric" ? "cm" : "inches"})`} value={height} onChange={setHeight} placeholder={unit === "metric" ? "e.g. 170" : "e.g. 67"} min="1" /></div>
              </div>

              <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                <ShieldCheck className="mr-1 inline" size={15} /> This calculator uses common adult BMI categories. It is not intended for children or teens and does not provide a medical diagnosis.
              </div>

              {notice && <div role="status" className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button type="button" onClick={calculate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"><Calculator size={19} /> Calculate BMI</button>
                <button type="button" onClick={copyResults} disabled={!result} className={smallButton}>{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy Results"}</button>
                <button type="button" onClick={resetForm} className={smallButton}><RefreshCw size={15} /> Reset Form</button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><p className="text-sm font-semibold text-blue-100">Your Body Mass Index</p><h2 className="mt-2 text-5xl font-extrabold tabular-nums">{result ? result.bmi : "—"}</h2><p className="mt-2 text-xs text-blue-100">{result ? "Calculated BMI score" : "Enter your details to calculate"}</p></div>
                  <div className="rounded-2xl bg-white/15 p-4"><Scale size={34} /></div>
                </div>
                <div className="mt-7 rounded-xl bg-white/10 p-4">
                  <div className="flex justify-between gap-2 text-[10px] font-bold text-blue-100 sm:text-xs"><span>Underweight</span><span>Healthy</span><span>Overweight</span><span>Obesity</span></div>
                  <div className="mt-3 flex h-3 overflow-hidden rounded-full"><div className="w-[18.5%] bg-amber-300" /><div className="w-[25%] bg-emerald-300" /><div className="w-[20%] bg-orange-300" /><div className="flex-1 bg-rose-300" /></div>
                  <p className="mt-3 text-xs text-blue-100">Adult reference: below 18.5 · 18.5–24.9 · 25–29.9 · 30+</p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-500">BMI Category</p>
                <p className={`mt-2 text-2xl font-extrabold ${result ? result.color : "text-slate-400"}`}>{result?.category || "—"}</p>
                <p className="mt-1 text-xs text-slate-500">Adult reference range: {result?.range || "—"}</p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="BMI Score" value={result?.bmi || "—"} />
                <Stat label="Category" value={result?.category || "—"} />
                <Stat label="Adult Range" value={result?.range || "—"} />
                <Stat label="Healthy-weight reference" value={result?.healthyWeight || "—"} />
              </div>

              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3"><HeartPulse className="mt-0.5 shrink-0 text-blue-600" size={21} /><div><p className="font-bold text-blue-900">Healthy-weight reference</p><p className="mt-1 text-sm leading-6 text-blue-800">{result ? `For the entered height, the adult BMI range 18.5–24.9 corresponds to approximately ${result.healthyWeight}. This is a reference range, not a personal weight target.` : "Enter your height and weight to see the corresponding adult reference range."}</p></div></div>
              </div>

              <div className="mt-6">
                <button type="button" onClick={downloadResults} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Download size={17} /> Download Results (CSV)</button>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold text-slate-900">Recent Calculations</h2><p className="mt-2 text-sm text-slate-500">{history.length ? "Your recent BMI results in this session." : "Your calculated BMI results will appear here."}</p></div>{history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}</div>
            {history.length ? <div className="grid gap-3 md:grid-cols-2">{history.map((item) => <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{item.category}</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`BMI: ${item.bmi}\nCategory: ${item.category}\nAdult reference: ${item.range}`); setNotice("Previous BMI result copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous BMI result"><Copy size={15} /></button></div><p className="mt-3 text-sm font-bold text-slate-800">BMI {item.bmi} · {item.range}</p><p className="mt-1 text-xs text-slate-500">{item.date}</p></div>)}</div> : <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center"><Scale size={30} className="text-blue-500" /><h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3><p className="mt-1 text-sm text-slate-500">Calculate your BMI and it will appear here during this session.</p></div>}
          </section>

          <section className="mt-12">
            <div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About BMI</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Learn what Body Mass Index means, how it is calculated and how to interpret commonly used adult BMI categories.</p></div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">What Is BMI?</h3><p className="mt-3 text-sm leading-7 text-slate-600">Body Mass Index is a screening measure calculated from height and weight. It can help indicate whether an adult's weight is within a commonly used reference range, but it does not diagnose health conditions.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Understanding Adult BMI Categories</h3><p className="mt-3 text-sm leading-7 text-slate-600">Common adult categories are underweight (below 18.5), healthy weight (18.5–24.9), overweight (25.0–29.9) and obesity (30 or above). These are screening categories and may not suit every individual or population.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2"><h3 className="text-xl font-bold text-slate-900">BMI Formula</h3><div className="mt-4 rounded-xl bg-slate-50 p-5"><p className="font-bold text-slate-900">Metric formula</p><p className="mt-2 text-sm leading-6 text-slate-600">BMI = weight (kg) ÷ [height (m) × height (m)]</p><p className="mt-4 font-bold text-slate-900">Imperial formula</p><p className="mt-2 text-sm leading-6 text-slate-600">BMI = 703 × weight (lb) ÷ height (inches)²</p></div><p className="mt-4 text-sm leading-7 text-slate-600">BMI does not directly measure body fat, muscle mass or fat distribution. Interpret it with other health information and professional advice where appropriate.</p></article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about BMI, adult categories, calculation methods and result interpretation." faqs={bmiFaqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}
