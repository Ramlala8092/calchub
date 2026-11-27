import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator, Copy, Download, RefreshCw, Check, ShieldCheck, Flame, Activity, HeartPulse } from "lucide-react";
import { tools } from "../data/tools";

const calorieFaqs = [
  { q: "What is BMR?", a: "BMR (Basal Metabolic Rate) estimates the calories your body uses at rest to support essential functions such as breathing and circulation." },
  { q: "What is the difference between BMR and TDEE?", a: "BMR estimates energy use at rest. TDEE estimates your total daily energy expenditure after accounting for your selected activity level." },
  { q: "Which formula does this calculator use?", a: "This calculator uses the Mifflin–St Jeor equation, a commonly used method for estimating resting energy needs in adults." },
  { q: "Are these calorie results exact?", a: "No. The results are estimates. Your actual energy needs can vary with body composition, health, hormones, daily movement and other factors." },
  { q: "What activity level should I choose?", a: "Choose the option that best reflects your usual weekly activity, not just an occasional workout. If unsure, use a lower estimate and reassess over time." },
  { q: "Should I change my calories if my weight stops changing?", a: "Small adjustments are normal, because your needs change as your weight, activity and routine change. Recalculate with your current details and, for large changes or medical conditions, speak to a doctor or registered dietitian." },
];

const activityOptions = [
  { value: "1.2", label: "Sedentary", detail: "Little or no exercise" },
  { value: "1.375", label: "Lightly Active", detail: "Light exercise 1–3 days/week" },
  { value: "1.55", label: "Moderately Active", detail: "Moderate exercise 3–5 days/week" },
  { value: "1.725", label: "Very Active", detail: "Hard exercise 6–7 days/week" },
  { value: "1.9", label: "Extra Active", detail: "Very hard exercise or physical job" }
];

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const smallButton = "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

function Field({ label, value, onChange, placeholder, type = "number", min, max, step = "any" }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-800">{label}</span>
      <input type={type} min={min} max={max} step={step} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={inputClass} />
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

export default function CalorieBMRCalculator() {
  const [gender, setGender] = useState("male");
  const [unit, setUnit] = useState("metric");
  const [age, setAge] = useState("25");
  const [weight, setWeight] = useState("65");
  const [height, setHeight] = useState("170");
  const [activity, setActivity] = useState("1.55");
  const [goal, setGoal] = useState("maintain");
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const a = Number(age);
    let w = Number(weight);
    let h = Number(height);
    if (!a || a < 18 || a > 100 || !w || !h || w <= 0 || h <= 0) return null;
    if (unit === "imperial") { w *= 0.45359237; h *= 2.54; }
    const bmr = gender === "male"
      ? 10 * w + 6.25 * h - 5 * a + 5
      : 10 * w + 6.25 * h - 5 * a - 161;
    const tdee = bmr * Number(activity);
    const target = goal === "lose" ? tdee - 400 : goal === "gain" ? tdee + 300 : tdee;
    if (!Number.isFinite(target) || bmr <= 0) return null;
    return {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      target: Math.round(target),
      goalLabel: goal === "lose" ? "Weight loss estimate" : goal === "gain" ? "Weight gain estimate" : "Weight maintenance",
      activityLabel: activityOptions.find((item) => item.value === activity)?.label || "—"
    };
  }, [gender, unit, age, weight, height, activity, goal]);

  const resultText = result
    ? `Calorie & BMR Calculator\nBMR: ${result.bmr} kcal/day\nMaintenance calories (TDEE): ${result.tdee} kcal/day\nDaily calorie target: ${result.target} kcal/day\nActivity level: ${result.activityLabel}\nGoal: ${result.goalLabel}`
    : "";

  const calculate = () => {
    if (!result) { setNotice("Please enter valid details. Age must be between 18 and 100 years."); return; }
    setHistory((items) => [{ id: `${Date.now()}-${items.length}`, date: new Date().toLocaleString(), bmr: result.bmr, tdee: result.tdee, target: result.target, goal: result.goalLabel }, ...items].slice(0, 8));
    setNotice("Your calorie and BMR estimate is ready.");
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
      `BMR (kcal/day),${result.bmr}`,
      `Maintenance calories TDEE (kcal/day),${result.tdee}`,
      `Daily calorie target (kcal/day),${result.target}`,
      `Activity level,${result.activityLabel}`,
      `Goal,${result.goalLabel}`
    ].join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "calchub-calorie-bmr-results.csv");
  };

  const resetForm = () => {
    setGender("male"); setUnit("metric"); setAge("25"); setWeight("65"); setHeight("170");
    setActivity("1.55"); setGoal("maintain"); setNotice(""); setHistory([]);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">HEALTH & FITNESS TOOL</span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Calorie & BMR Calculator</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Estimate your BMR, daily maintenance calories and a goal-based calorie target using your body details and activity level.</p>
              </div>

              <div className="mb-6">
                <span className="mb-3 block text-sm font-bold text-slate-800">Select Biological Sex for Formula</span>
                <div className="grid grid-cols-2 gap-2">
                  {["male", "female"].map((item) => (
                    <button key={item} type="button" onClick={() => { setGender(item); setNotice(""); }} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold capitalize transition ${gender === item ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}>
                      {item === "male" ? <Icons.UserRound size={16} /> : <Icons.UserRound size={16} />} {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold text-slate-800">Measurement Units</span>
                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  <button type="button" onClick={() => { setUnit("metric"); setWeight("65"); setHeight("170"); }} className={`rounded-md px-3 py-1.5 text-xs font-bold ${unit === "metric" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500"}`}>Metric (kg / cm)</button>
                  <button type="button" onClick={() => { setUnit("imperial"); setWeight("143"); setHeight("67"); }} className={`rounded-md px-3 py-1.5 text-xs font-bold ${unit === "imperial" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500"}`}>Imperial (lb / in)</button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Age (years)" value={age} onChange={setAge} placeholder="e.g. 25" min="18" max="100" />
                <Field label={`Weight (${unit === "metric" ? "kg" : "lb"})`} value={weight} onChange={setWeight} placeholder={unit === "metric" ? "e.g. 65" : "e.g. 143"} min="1" />
                <div className="sm:col-span-2"><Field label={`Height (${unit === "metric" ? "cm" : "inches"})`} value={height} onChange={setHeight} placeholder={unit === "metric" ? "e.g. 170" : "e.g. 67"} min="1" /></div>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-bold text-slate-800">Activity Level</label>
                <select value={activity} onChange={(event) => setActivity(event.target.value)} className={inputClass}>
                  {activityOptions.map((item) => <option key={item.value} value={item.value}>{item.label} — {item.detail}</option>)}
                </select>
              </div>

              <div className="mt-5">
                <span className="mb-3 block text-sm font-bold text-slate-800">Your Goal</span>
                <div className="grid grid-cols-3 gap-2">
                  {[["lose", "Lose Weight"], ["maintain", "Maintain"], ["gain", "Gain Weight"]].map(([value, label]) => (
                    <button key={value} type="button" onClick={() => setGoal(value)} className={`rounded-xl border px-2 py-3 text-xs font-bold transition sm:text-sm ${goal === value ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}>{label}</button>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                <ShieldCheck className="mr-1 inline" size={15} /> This estimate is for adults aged 18–100. It is general information, not a medical or personalised nutrition prescription.
              </div>

              {notice && <div role="status" className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button type="button" onClick={calculate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg">
                  <Calculator size={19} /> Calculate Calories & BMR
                </button>
                <button type="button" onClick={copyResults} disabled={!result} className={smallButton}>
                  {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy Results"}
                </button>
                <button type="button" onClick={resetForm} className={smallButton}><RefreshCw size={15} /> Reset Form</button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><p className="text-sm font-semibold text-blue-100">Estimated Daily Calorie Target</p><h2 className="mt-2 text-4xl font-extrabold tabular-nums">{result ? result.target.toLocaleString("en-IN") : "—"} <span className="text-base font-bold text-blue-100">kcal/day</span></h2><p className="mt-2 text-xs text-blue-100">{result ? result.goalLabel : "Enter your details to calculate"}</p></div>
                  <div className="rounded-2xl bg-white/15 p-4"><Flame size={34} /></div>
                </div>
                <div className="mt-7 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/10 p-4"><p className="text-xs font-semibold text-blue-100">BMR</p><p className="mt-2 text-2xl font-extrabold tabular-nums">{result ? result.bmr.toLocaleString("en-IN") : "—"}</p><p className="text-xs text-blue-100">kcal / day</p></div>
                  <div className="rounded-xl bg-white/10 p-4"><p className="text-xs font-semibold text-blue-100">TDEE / Maintenance</p><p className="mt-2 text-2xl font-extrabold tabular-nums">{result ? result.tdee.toLocaleString("en-IN") : "—"}</p><p className="text-xs text-blue-100">kcal / day</p></div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Activity Level" value={result?.activityLabel || "—"} />
                <Stat label="Selected Goal" value={result?.goalLabel || "—"} />
                <Stat label="Daily BMR" value={result ? `${result.bmr} kcal` : "—"} />
                <Stat label="Daily Target" value={result ? `${result.target} kcal` : "—"} />
              </div>

              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Activity className="mt-0.5 shrink-0 text-blue-600" size={21} />
                  <div><p className="font-bold text-blue-900">How to read your result</p><p className="mt-1 text-sm leading-6 text-blue-800">BMR estimates energy used at rest. TDEE adds your activity level. Your goal target is a simple estimate based on maintenance calories.</p></div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={downloadResults} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Download size={17} /> Download Results (CSV)</button>
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-2 text-sm font-bold text-slate-800">Calculation Method</p>
                <p className="text-xs leading-6 text-slate-600">Mifflin–St Jeor equation: BMR is estimated from age, sex, weight and height. TDEE = BMR × activity factor.</p>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-xl font-extrabold text-slate-900">Recent Calculations</h2><p className="mt-2 text-sm text-slate-500">{history.length ? "Your recent calorie estimates in this session." : "Your calculated results will appear here."}</p></div>
              {history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}
            </div>
            {history.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {history.map((item) => <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{item.goal}</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`BMR: ${item.bmr} kcal/day\nTDEE: ${item.tdee} kcal/day\nTarget: ${item.target} kcal/day`); setNotice("Previous calculation copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous calculation"><Copy size={15} /></button></div><p className="mt-3 text-sm font-bold text-slate-800">BMR {item.bmr} · TDEE {item.tdee} · Target {item.target} kcal</p><p className="mt-1 text-xs text-slate-500">{item.date}</p></div>)}
              </div>
            ) : <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center"><HeartPulse size={30} className="text-blue-500" /><h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3><p className="mt-1 text-sm text-slate-500">Calculate your BMR and daily calories to see your recent results here.</p></div>}
          </section>

          <section className="mt-12">
            <div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Calories & BMR</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Understand how your body uses energy, what BMR and TDEE mean, and how activity level affects estimated daily calorie needs.</p></div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">What Is BMR?</h3><p className="mt-3 text-sm leading-7 text-slate-600">Basal Metabolic Rate is an estimate of the energy your body uses while at rest to maintain essential processes such as breathing, circulation and cell function.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">What Is TDEE?</h3><p className="mt-3 text-sm leading-7 text-slate-600">Total Daily Energy Expenditure estimates the calories you use in a typical day. This calculator estimates it by multiplying BMR by an activity factor.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Mifflin–St Jeor BMR Formula</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Men</h4><p className="mt-2 text-sm leading-6 text-slate-600">BMR = 10 × weight (kg) + 6.25 × height (cm) − 5 × age + 5</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Women</h4><p className="mt-2 text-sm leading-6 text-slate-600">BMR = 10 × weight (kg) + 6.25 × height (cm) − 5 × age − 161</p></div>
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-600">TDEE = BMR × activity factor. The goal adjustment shown here is a rough estimate only. Actual calorie needs and appropriate goals vary between individuals.</p>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about BMR, TDEE, activity levels and daily calorie estimates." faqs={calorieFaqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}
