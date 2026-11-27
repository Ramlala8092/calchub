import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import {
  ArrowUpRight, Calculator, Copy, Download, RefreshCw, Check,
  GraduationCap, ShieldCheck, TrendingUp, BookOpen
} from "lucide-react";
import { tools } from "../data/tools";

const cgpaFaqs = [
  {
    q: "How do I convert CGPA into percentage?",
    a: "Choose the conversion multiplier prescribed by your university, then multiply your CGPA by that factor. For example, using a 9.5 multiplier, a CGPA of 8.0 converts to 76%."
  },
  {
    q: "How do I convert percentage into CGPA?",
    a: "Divide your percentage by the conversion multiplier used by your institution. The result is an estimate and should be checked against your university's official conversion method."
  },
  {
    q: "Is the CGPA to percentage multiplier always 9.5?",
    a: "No. The multiplier varies between universities, boards and academic programmes. Some institutions use a different formula, so check your marksheet or official academic regulations."
  },
  {
    q: "What is the maximum CGPA on a 10-point scale?",
    a: "On a 10-point grading scale, the maximum CGPA is generally 10.0. Some institutions use different grading scales, so select the scale that matches your academic system."
  },
  {
    q: "Can I use this converter for university applications?",
    a: "You can use it for a quick estimate, but always report grades using the conversion formula specified by the university, employer or application authority."
  },
  {
    q: "Does this calculator store my grades?",
    a: "No. Your values are processed in your browser. Recent calculations are kept only in the current page session and are not uploaded to a server."
  }
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const smallButton =
  "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

function Field({ label, value, onChange, placeholder, min, max, step = "any" }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-800">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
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

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export default function CGPAConverter() {
  const [mode, setMode] = useState("cgpa");
  const [value, setValue] = useState("8.0");
  const [multiplier, setMultiplier] = useState("9.5");
  const [scale, setScale] = useState("10");
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (value.trim() === "" || multiplier.trim() === "" || scale.trim() === "") return null;
    const inputValue = Number(value);
    const factor = Number(multiplier);
    const maxScale = Number(scale);

    if (
      !Number.isFinite(inputValue) ||
      !Number.isFinite(factor) ||
      !Number.isFinite(maxScale) ||
      factor <= 0 ||
      maxScale <= 0 ||
      (mode === "cgpa" && (inputValue < 0 || inputValue > maxScale)) ||
      (mode === "percentage" && (inputValue < 0 || inputValue > 100))
    ) return null;

    const converted = mode === "cgpa"
      ? inputValue * factor
      : inputValue / factor;

    if (!Number.isFinite(converted)) return null;

    return {
      inputValue,
      factor,
      maxScale,
      converted,
      mode,
      isWithinPercentage: mode !== "cgpa" || converted <= 100,
      isWithinCgpa: mode !== "percentage" || converted <= maxScale
    };
  }, [value, multiplier, scale, mode]);

  const outputLabel = mode === "cgpa" ? "Equivalent Percentage" : "Equivalent CGPA";
  const inputLabel = mode === "cgpa" ? "Your CGPA" : "Your Percentage";
  const outputValue = result
    ? (mode === "cgpa" ? `${result.converted.toFixed(2)}%` : `${result.converted.toFixed(2)} / ${result.maxScale}`)
    : "—";

  const generate = () => {
    if (!result) {
      setNotice("Please enter valid values within the selected grading scale.");
      return;
    }
    if ((mode === "cgpa" && !result.isWithinPercentage) || (mode === "percentage" && !result.isWithinCgpa)) {
      setNotice("The converted value is outside the expected range. Please verify your university's multiplier and grading scale.");
      return;
    }
    setHistory((items) => [
      {
        id: `${Date.now()}-${items.length}`,
        mode,
        input: result.inputValue,
        output: result.converted,
        multiplier: result.factor,
        scale: result.maxScale
      },
      ...items
    ].slice(0, 8));
    setNotice("Your grade conversion is ready.");
  };

  const resultText = () => {
    if (!result) return "";
    return [
      `${inputLabel}: ${result.inputValue}${mode === "cgpa" ? ` / ${result.maxScale}` : "%"}`,
      `${outputLabel}: ${mode === "cgpa" ? `${result.converted.toFixed(2)}%` : result.converted.toFixed(2)}`,
      `Conversion multiplier: ${result.factor}`,
      `Grading scale: ${result.maxScale}`
    ].join("\n");
  };

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(resultText());
      setCopied(true);
      setNotice("Conversion result copied.");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice("Copy was blocked by your browser. Please copy the result manually.");
    }
  };

  const downloadResult = () => {
    if (!result) return;
    const rows = [
      ["Metric", "Value"],
      [inputLabel, mode === "cgpa" ? `${result.inputValue} / ${result.maxScale}` : `${result.inputValue}%`],
      [outputLabel, mode === "cgpa" ? `${result.converted.toFixed(2)}%` : result.converted.toFixed(2)],
      ["Conversion Multiplier", result.factor],
      ["CGPA Scale", result.maxScale]
    ];
    const csv = rows.map((row) =>
      row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")
    ).join("\n");
    downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }), "calchub-cgpa-conversion.csv");
  };

  const clearForm = () => {
    setValue("");
    setMultiplier("9.5");
    setScale("10");
    setNotice("");
    setCopied(false);
  };

  const reset = () => {
    setMode("cgpa");
    setValue("8.0");
    setMultiplier("9.5");
    setScale("10");
    setNotice("");
    setCopied(false);
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setValue(nextMode === "cgpa" ? "8.0" : "76");
    setNotice("");
    setCopied(false);
  };

  const validResult = result && (
    (mode === "cgpa" && result.isWithinPercentage) ||
    (mode === "percentage" && result.isWithinCgpa)
  );

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">CGPA CONVERTER TOOL</span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">CGPA to Percentage Converter</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Convert CGPA into percentage or percentage into CGPA using your institution's conversion multiplier.</p>
              </div>

              <div className="mb-6">
                <span className="mb-3 block text-sm font-bold text-slate-800">Choose Conversion Type</span>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => changeMode("cgpa")} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${mode === "cgpa" ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}>
                    <GraduationCap size={16} /> CGPA to Percentage
                  </button>
                  <button type="button" onClick={() => changeMode("percentage")} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${mode === "percentage" ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}>
                    <TrendingUp size={16} /> Percentage to CGPA
                  </button>
                </div>
              </div>

              <div className="mb-7 space-y-4">
                <p className="text-sm font-bold text-slate-800">Enter Your Academic Details</p>
                <Field label={inputLabel} value={value} onChange={(next) => { setValue(next); setNotice(""); }} placeholder={mode === "cgpa" ? "e.g. 8.0" : "e.g. 76"} min="0" max={mode === "cgpa" ? scale : "100"} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Conversion Multiplier" value={multiplier} onChange={(next) => { setMultiplier(next); setNotice(""); }} placeholder="e.g. 9.5" min="0.01" />
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-slate-800">CGPA Grading Scale</span>
                    <select value={scale} onChange={(event) => { setScale(event.target.value); setNotice(""); }} className={inputClass}>
                      <option value="4">4 Point Scale</option>
                      <option value="5">5 Point Scale</option>
                      <option value="7">7 Point Scale</option>
                      <option value="10">10 Point Scale</option>
                      <option value="12">12 Point Scale</option>
                    </select>
                  </label>
                </div>
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <div className="flex items-start gap-3">
                    <GraduationCap className="mt-0.5 shrink-0 text-blue-600" size={20} />
                    <p className="text-sm leading-6 text-blue-800"><strong>Important:</strong> The 9.5 multiplier is only an example. Use the official formula prescribed by your university or board.</p>
                  </div>
                </div>
              </div>

              {notice && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}

              {!result && (value !== "" || multiplier !== "" || scale !== "") && (
                <div className="mb-5 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                  Enter a valid value. CGPA must be within your selected scale, percentage must be between 0 and 100, and multiplier must be greater than zero.
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={generate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg">
                  <Calculator size={19} /> Convert Grade
                </button>
                <button type="button" onClick={copyResult} disabled={!validResult} className={smallButton}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? "Copied" : "Copy Result"}
                </button>
                <button type="button" onClick={clearForm} className={smallButton}>
                  <Icons.Trash2 size={15} /> Clear Form
                </button>
                <button type="button" onClick={reset} className={`${smallButton} col-span-2`}>
                  <RefreshCw size={15} /> Reset Example
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Conversion Result</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{validResult ? "● Converted" : "● Live Preview"}</span>
                </div>
                <div className="mt-7 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white p-6 text-center">
                  <div className="flex h-28 w-28 items-center justify-center rounded-full border-[9px] border-blue-100 bg-blue-50">
                    <GraduationCap size={44} className="text-blue-600" />
                  </div>
                  <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">{outputLabel}</p>
                  <p className="mt-1 text-3xl font-extrabold tabular-nums text-slate-900">{validResult ? outputValue : "—"}</p>
                  <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
                    {validResult ? `Calculated using a multiplier of ${result.factor}.` : "Enter your grade details to see the converted result."}
                  </p>
                </div>
                <p className="mt-4 text-center text-xs leading-5 text-blue-100">Always verify the conversion rule with your institution.</p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Input Value" value={result ? (mode === "cgpa" ? `${result.inputValue} / ${result.maxScale}` : `${result.inputValue}%`) : "—"} />
                <Stat label="Converted Value" value={validResult ? outputValue : "—"} />
                <Stat label="Multiplier" value={result ? result.factor : "—"} />
                <Stat label="Grading Scale" value={result ? `${result.maxScale} Point` : "—"} />
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button type="button" onClick={downloadResult} disabled={!validResult} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                  <Download size={17} /> Download CSV
                </button>
                <button type="button" onClick={copyResult} disabled={!validResult} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50">
                  <Copy size={17} /> Copy Summary
                </button>
              </div>

              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} />
                  <p className="text-sm leading-6 text-blue-800"><strong>Academic note:</strong> This tool provides an estimate based on the multiplier you enter. Official transcripts and applications may require a different institution-specific formula.</p>
                </div>
              </div>

              <div className="mt-7">
                <p className="mb-3 text-sm font-bold text-slate-800">Conversion Formula</p>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                  {mode === "cgpa"
                    ? "Percentage = CGPA × Conversion Multiplier"
                    : "CGPA = Percentage ÷ Conversion Multiplier"}
                </div>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Recent Conversions</h2>
                <p className="mt-2 text-sm text-slate-500">{history.length ? "Your recently converted academic grades." : "Your grade conversions will appear here."}</p>
              </div>
              {history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}
            </div>
            {history.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {history.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{item.mode === "cgpa" ? "CGPA to Percentage" : "Percentage to CGPA"}</span>
                      <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${item.input} → ${item.output.toFixed(2)} (${item.mode === "cgpa" ? "%" : "CGPA"})`); setNotice("Previous conversion copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous conversion"><Copy size={15} /></button>
                    </div>
                    <p className="mt-3 text-sm font-bold text-slate-800">{item.mode === "cgpa" ? `${item.input} CGPA = ${item.output.toFixed(2)}%` : `${item.input}% = ${item.output.toFixed(2)} CGPA`}</p>
                    <p className="mt-1 text-xs text-slate-500">Multiplier: {item.multiplier} · Scale: {item.scale}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <BookOpen size={30} className="text-blue-500" />
                <h3 className="mt-3 font-bold text-slate-800">No conversions yet</h3>
                <p className="mt-1 text-sm text-slate-500">Convert a grade and it will appear here during this session.</p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About CGPA Conversion</span></h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Understand how Cumulative Grade Point Average (CGPA) and percentage relate, and convert your academic score using a multiplier that matches your institution's guidelines.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is CGPA?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">CGPA stands for Cumulative Grade Point Average. It represents a student's overall academic performance across subjects or semesters using grade points instead of direct percentage marks.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How Does CGPA Conversion Work?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Institutions publish their own conversion rules. A commonly used example is multiplying CGPA by 9.5, but this is not a universal rule. Always use the factor specified by your university or board.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Important Things to Check Before Converting</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Check Your Scale</h4><p className="mt-2 text-sm leading-6 text-slate-600">Confirm whether your grading system uses a 4, 5, 10 or another point scale.</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Use Official Factor</h4><p className="mt-2 text-sm leading-6 text-slate-600">Find the multiplier or formula in your university's academic regulations.</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Verify Rounding</h4><p className="mt-2 text-sm leading-6 text-slate-600">Follow the decimal and rounding rules required on official forms.</p></div>
                </div>
              </article>
            </div>
            <p className="mt-5 text-xs leading-5 text-slate-500">Note: CGPA conversion methods differ between institutions. This calculator is for estimation and does not replace an official grade conversion certificate.</p>
          </section>

          <RelatedTools />

          <div className="mt-12">
            <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about CGPA, percentage conversion, grading scales and multipliers." faqs={cgpaFaqs} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
