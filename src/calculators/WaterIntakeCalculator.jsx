import React, { useMemo, useState } from "react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import {
  ArrowUpRight,
  Calculator,
  Copy,
  Download,
  RefreshCw,
  Check,
  Droplets,
  GlassWater,
  Info,
  Sparkles,
  ShieldCheck,
  Plus,
  Minus,
} from "lucide-react";
import { tools } from "../data/tools";

const waterFaqs = [
  {
    q: "How much water should I drink every day?",
    a: "Daily fluid needs vary with body size, activity, climate, diet and health. This calculator provides a general estimate, not a personalised medical prescription.",
  },
  {
    q: "How does the Water Intake Calculator work?",
    a: "It uses your body weight as a starting point and adjusts the estimate for activity level and hot weather. The result is shown as an approximate daily fluid target.",
  },
  {
    q: "Do tea, coffee and other drinks count toward fluid intake?",
    a: "Yes. Water and other beverages contribute to fluid intake, and foods with high water content also provide some fluid. Water is a simple everyday choice.",
  },
  {
    q: "Should I drink more water when I exercise?",
    a: "You may need additional fluids when you sweat during exercise, especially in hot or humid conditions. Drink according to thirst and consider your individual needs and activity duration.",
  },
  {
    q: "Can I drink too much water?",
    a: "Yes. Drinking excessive amounts of water, especially quickly, can be harmful. Do not force fluids to meet a calculator target; seek medical advice if you have a condition that affects fluid balance.",
  },
  { q: "Does the result include water from food and other drinks?", a: "The target is a general estimate of total daily fluid. Water-rich foods, tea, coffee and other drinks also contribute, so you do not need to drink the whole amount as plain water." },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const smallButton =
  "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

const formatLitres = (value) =>
  `${Number(value).toFixed(2).replace(/\.?0+$/, "")} L`;

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

export default function WaterIntakeCalculator() {
  const [weight, setWeight] = useState("65");
  const [activity, setActivity] = useState("moderate");
  const [climate, setClimate] = useState("normal");
  const [cupSize, setCupSize] = useState("250");
  const [completedCups, setCompletedCups] = useState(0);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");

  const result = useMemo(() => {
    const kg = Number(weight);
    if (!weight.trim() || !Number.isFinite(kg) || kg < 10 || kg > 300) return null;

    // General educational estimate: 30 ml per kg, with modest lifestyle adjustments.
    const activityExtra = activity === "low" ? 0 : activity === "moderate" ? 0.35 : 0.7;
    const climateExtra = climate === "hot" ? 0.5 : 0;
    const litres = Math.max(0.5, (kg * 0.03) + activityExtra + climateExtra);
    const ml = Math.round(litres * 1000);
    const cupMl = Number(cupSize);
    const cups = Math.ceil(ml / cupMl);

    return {
      litres,
      ml,
      cups,
      cupMl,
      remainingCups: Math.max(0, cups - completedCups),
      progress: Math.min(100, (completedCups / cups) * 100),
    };
  }, [weight, activity, climate, cupSize, completedCups]);

  const copyResults = async () => {
    if (!result) return;
    const summary = [
      `Estimated daily fluid target: ${formatLitres(result.litres)}`,
      `Approximate amount: ${result.ml.toLocaleString("en-IN")} ml`,
      `Cup size: ${result.cupMl} ml`,
      `Estimated cups: ${result.cups}`,
      "This is a general estimate, not medical advice.",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice("Copy was blocked by your browser. Please copy the result manually.");
    }
  };

  const downloadResults = () => {
    if (!result) return;
    const rows = [
      ["Water Intake Estimate", ""],
      ["Daily fluid target", formatLitres(result.litres)],
      ["Approximate amount", `${result.ml} ml`],
      ["Cup size", `${result.cupMl} ml`],
      ["Estimated cups", result.cups],
      ["Activity level", activity],
      ["Climate", climate],
      ["Note", "General estimate only; individual fluid needs vary."],
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CalcHub-Water-Intake-Estimate.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setWeight("65");
    setActivity("moderate");
    setClimate("normal");
    setCupSize("250");
    setCompletedCups(0);
    setNotice("");
  };

  const incrementCups = () => {
    if (result) setCompletedCups((count) => Math.min(result.cups, count + 1));
  };

  const decrementCups = () => setCompletedCups((count) => Math.max(0, count - 1));

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">HEALTH & WELLNESS TOOL</span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Water Intake Calculator</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Estimate a general daily fluid target based on your weight, activity and climate.
                </p>
              </div>

              <div className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-800">Your Weight (kg)</span>
                  <div className="relative">
                    <input type="number" min="10" max="300" step="0.1" value={weight} onChange={(event) => { setWeight(event.target.value); setNotice(""); }} className={`${inputClass} pr-14`} placeholder="e.g. 65" />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">kg</span>
                  </div>
                  <span className="mt-1.5 block text-xs text-slate-500">Enter a weight between 10 and 300 kg.</span>
                </label>

                <div>
                  <span className="mb-2 block text-sm font-bold text-slate-800">Daily Activity Level</span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {[
                      { id: "low", label: "Low", desc: "Mostly sitting" },
                      { id: "moderate", label: "Moderate", desc: "Some movement" },
                      { id: "high", label: "High", desc: "Active / exercise" },
                    ].map((item) => (
                      <button key={item.id} type="button" onClick={() => setActivity(item.id)} className={`rounded-xl border px-3 py-3 text-left transition ${activity === item.id ? "border-blue-600 bg-blue-50 ring-1 ring-blue-100" : "border-slate-200 bg-white hover:border-blue-300"}`}>
                        <span className={`block text-sm font-extrabold ${activity === item.id ? "text-blue-700" : "text-slate-800"}`}>{item.label}</span>
                        <span className="mt-1 block text-xs text-slate-500">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-sm font-bold text-slate-800">Climate</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setClimate("normal")} className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${climate === "normal" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600 hover:border-blue-300"}`}>Normal / Cool</button>
                    <button type="button" onClick={() => setClimate("hot")} className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${climate === "hot" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600 hover:border-blue-300"}`}>Hot / Humid</button>
                  </div>
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-800">Your Glass / Bottle Size</span>
                  <select value={cupSize} onChange={(event) => setCupSize(event.target.value)} className={inputClass}>
                    <option value="150">Small glass — 150 ml</option>
                    <option value="200">Regular glass — 200 ml</option>
                    <option value="250">Standard glass — 250 ml</option>
                    <option value="300">Large glass — 300 ml</option>
                    <option value="500">Bottle — 500 ml</option>
                    <option value="750">Large bottle — 750 ml</option>
                    <option value="1000">1 litre bottle</option>
                  </select>
                </label>

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <div className="flex items-start gap-3">
                    <Info className="mt-0.5 shrink-0 text-blue-600" size={19} />
                    <p className="text-xs leading-5 text-blue-800">
                      This tool provides a rough educational estimate. Your needs can differ due to pregnancy, breastfeeding, illness, medicines and other factors.
                    </p>
                  </div>
                </div>

                {notice && <div role="status" className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button type="button" onClick={reset} className={`${smallButton} col-span-2 py-3.5`}>
                    <RefreshCw size={16} /> Reset Calculator
                  </button>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Daily hydration estimate</p>
                    <h2 className="mt-2 text-xl font-bold">Your Water Intake</h2>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><Droplets size={24} /></div>
                </div>

                {result ? (
                  <>
                    <div className="mt-6 rounded-xl border border-white/15 bg-white/10 p-5">
                      <p className="text-sm font-medium text-blue-100">Estimated Daily Fluid Target</p>
                      <p className="mt-2 text-4xl font-extrabold">{formatLitres(result.litres)}</p>
                      <p className="mt-2 text-xs text-blue-100">{result.ml.toLocaleString("en-IN")} millilitres per day (approx.)</p>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white/10 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-100"><GlassWater size={16} /> Estimated Glasses</div>
                        <p className="mt-2 text-2xl font-extrabold">{result.cups}</p>
                        <p className="mt-1 text-xs text-blue-100">At {result.cupMl} ml each</p>
                      </div>
                      <div className="rounded-xl bg-white/10 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-100"><Droplets size={16} /> Remaining</div>
                        <p className="mt-2 text-2xl font-extrabold">{result.remainingCups}</p>
                        <p className="mt-1 text-xs text-blue-100">Glasses to target</p>
                      </div>
                    </div>

                    <div className="mt-4 rounded-xl bg-white p-4 text-slate-800">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-bold text-slate-500">Daily glass tracker</p>
                        <p className="text-sm font-extrabold text-blue-700">{Math.round(result.progress)}%</p>
                      </div>
                      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all" style={{ width: `${result.progress}%` }} />
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <p className="text-xs text-slate-500">{completedCups} of {result.cups} glasses logged</p>
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={decrementCups} disabled={completedCups === 0} className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40" aria-label="Remove one glass"><Minus size={15} /></button>
                          <button type="button" onClick={incrementCups} disabled={completedCups >= result.cups} className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"><Plus size={14} /> Add glass</button>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="mt-6 flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white/10 px-5 text-center">
                    <Droplets size={48} className="text-blue-100" />
                    <p className="mt-4 text-base font-bold">Your hydration estimate will appear here</p>
                    <p className="mt-2 max-w-xs text-xs leading-5 text-blue-100">Enter your weight and select your activity level to see the estimate.</p>
                  </div>
                )}
                <p className="mt-4 text-center text-xs leading-5 text-blue-100">Do not force fluids to reach a target. Drink according to your needs and professional advice.</p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Body Weight" value={weight.trim() && Number.isFinite(Number(weight)) ? `${weight} kg` : "—"} />
                <Stat label="Activity Level" value={activity.charAt(0).toUpperCase() + activity.slice(1)} />
                <Stat label="Climate" value={climate === "hot" ? "Hot / Humid" : "Normal / Cool"} />
                <Stat label="Glass Size" value={`${cupSize} ml`} />
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button type="button" onClick={downloadResults} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                  <Download size={17} /> Download Results
                </button>
                <button type="button" onClick={copyResults} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50">
                  {copied ? <Check size={17} /> : <Copy size={17} />} {copied ? "Copied" : "Copy Summary"}
                </button>
              </div>

              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} />
                  <p className="text-sm leading-6 text-blue-800"><strong>Health note:</strong> This calculator is for general information only. People with kidney, heart or other conditions affecting fluid balance should follow advice from their healthcare professional.</p>
                </div>
              </div>
            </section>
          </div>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">Understand Your <span className="text-blue-600">Daily Water Intake</span></h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Staying hydrated supports everyday body functions. The amount of fluid a person needs can vary from day to day, depending on activity, weather, food and individual health.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Why Is Hydration Important?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Fluids help regulate body temperature, transport nutrients and support normal digestion. Water is a convenient way to replace fluid lost through normal daily activities and sweating.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Can Change Your Fluid Needs?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Exercise, hot weather, fever, pregnancy, breastfeeding, diet and some medical conditions can affect fluid needs. A single calculator formula cannot account for every personal circumstance.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Simple Hydration Habits</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Keep Water Nearby</h4><p className="mt-2 text-sm leading-6 text-slate-600">Keep a refillable bottle accessible during work, study and travel.</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Notice Your Thirst</h4><p className="mt-2 text-sm leading-6 text-slate-600">Use thirst and your daily circumstances as practical hydration cues.</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Adjust With Activity</h4><p className="mt-2 text-sm leading-6 text-slate-600">Consider extra fluid needs when sweating or spending time in hot conditions.</p></div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ title="Frequently Asked Questions" description="Common questions about daily water intake and hydration estimates." faqs={waterFaqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}
