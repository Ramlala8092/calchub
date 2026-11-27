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
  CalendarDays,
  Baby,
  Copy,
  Download,
  RefreshCw,
  Check,
  Heart,
  Info,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { tools } from "../data/tools";

const pregnancyFaqs = [
  {
    q: "How is the pregnancy due date calculated?",
    a: "For a last menstrual period (LMP), the estimated due date is 280 days (40 weeks) from the first day of the last period. A conception date estimate uses 266 days. IVF estimates depend on embryo age and transfer date.",
  },
  {
    q: "Is the pregnancy due date exact?",
    a: "No. A due date is an estimate, not a guaranteed delivery date. Many factors affect when a baby is born, and a healthcare professional may adjust the estimate using clinical information and ultrasound measurements.",
  },
  {
    q: "What if I do not remember my last period date?",
    a: "If you are unsure of your last period date or your cycles are irregular, consult your healthcare professional. An ultrasound may help estimate the pregnancy timeline.",
  },
  {
    q: "Can I calculate my due date from conception?",
    a: "Yes. If you know the estimated conception date, this calculator adds 266 days to provide an approximate due date.",
  },
  {
    q: "Can I use this calculator for IVF pregnancy?",
    a: "Yes. Select IVF transfer and choose whether a day-3 or day-5 embryo was transferred. The result is an estimate based on the transfer date and embryo age.",
  },
  
  {
    q: "Does this calculator store my pregnancy information?",
    a: "The calculator uses the dates you enter in your browser. It does not require an account or send your information to a server through this component.",
  },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const smallButton =
  "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

const DAY_MS = 24 * 60 * 60 * 1000;

function dateAtMidnight(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function dayDifference(from, to) {
  return Math.round((dateAtMidnight(to) - dateAtMidnight(from)) / DAY_MS);
}

function formatDate(date) {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function toDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

function getDueDate(method, inputDate, embryoAge) {
  const date = new Date(`${inputDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;

  if (method === "lmp") return addDays(date, 280);
  if (method === "conception") return addDays(date, 266);
  return addDays(date, 266 - Number(embryoAge));
}

export default function PregnancyDueDateCalculator() {
  const today = dateAtMidnight(new Date());
  const [method, setMethod] = useState("lmp");
  const [inputDate, setInputDate] = useState(toDateInput(addDays(today, -56)));
  const [embryoAge, setEmbryoAge] = useState("5");
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!inputDate) return null;
    const sourceDate = new Date(`${inputDate}T00:00:00`);
    if (Number.isNaN(sourceDate.getTime()) || sourceDate > today) return null;

    const dueDate = getDueDate(method, inputDate, embryoAge);
    if (!dueDate) return null;

    const totalDays = method === "lmp"
      ? dayDifference(sourceDate, today)
      : method === "conception"
        ? dayDifference(addDays(sourceDate, 14), today)
        : dayDifference(sourceDate, today) + 14 + Number(embryoAge);

    if (totalDays < 0) return null;

    const weeks = Math.floor(totalDays / 7);
    const days = totalDays % 7;
    const daysRemaining = dayDifference(today, dueDate);
    const progress = Math.min(100, Math.max(0, (totalDays / 280) * 100));
    const trimester = weeks < 13 ? "First trimester" : weeks < 27 ? "Second trimester" : "Third trimester";

    return {
      sourceDate,
      dueDate,
      weeks,
      days,
      daysRemaining,
      progress,
      trimester,
      conceptionEstimate: method === "lmp" ? addDays(sourceDate, 14) : method === "conception" ? sourceDate : addDays(sourceDate, -Number(embryoAge)),
      firstTrimesterEnd: addDays(dueDate, -189),
      secondTrimesterEnd: addDays(dueDate, -98),
    };
  }, [method, inputDate, embryoAge, today]);

  const copyResults = async () => {
    if (!result) return;
    const summary = [
      `Estimated due date: ${formatDate(result.dueDate)}`,
      `Pregnancy progress: ${result.weeks} weeks and ${result.days} days`,
      `Trimester: ${result.trimester}`,
      `Estimated conception date: ${formatDate(result.conceptionEstimate)}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice("Copy was blocked by your browser. Please copy the results manually.");
    }
  };

  const downloadResults = () => {
    if (!result) return;
    const rows = [
      ["Pregnancy Due Date Estimate", ""],
      ["Estimated due date", formatDate(result.dueDate)],
      ["Pregnancy progress", `${result.weeks} weeks ${result.days} days`],
      ["Trimester", result.trimester],
      ["Estimated conception date", formatDate(result.conceptionEstimate)],
      ["Calculation method", method === "lmp" ? "Last menstrual period" : method === "conception" ? "Conception date" : `IVF embryo transfer (Day ${embryoAge})`],
      ["Disclaimer", "This is an estimate, not medical advice."],
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CalcHub-Pregnancy-Due-Date-Estimate.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const calculate = () => {
    if (!result) {
      setNotice("Please select a valid date that is not in the future.");
      return;
    }
    setHistory((items) => [
      {
        id: `${Date.now()}-${items.length}`,
        dueDate: result.dueDate,
        weeks: result.weeks,
        days: result.days,
        trimester: result.trimester,
      },
      ...items,
    ].slice(0, 6));
    setNotice("Your estimated due date is ready. Confirm pregnancy dating with your healthcare professional.");
  };

  const reset = () => {
    setMethod("lmp");
    setInputDate(toDateInput(addDays(today, -56)));
    setEmbryoAge("5");
    setNotice("");
  };

  const methodLabel = method === "lmp"
    ? "Last menstrual period"
    : method === "conception"
      ? "Conception date"
      : `IVF transfer (Day ${embryoAge} embryo)`;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">PREGNANCY TOOL</span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Pregnancy Due Date Calculator</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Estimate your baby’s due date, current pregnancy week and trimester using your important pregnancy dates.
                </p>
              </div>

              <div className="mb-7 space-y-5">
                <p className="text-sm font-bold text-slate-800">Choose Calculation Method</p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    { id: "lmp", label: "Last Period", icon: CalendarDays },
                    { id: "conception", label: "Conception", icon: Heart },
                    { id: "ivf", label: "IVF Transfer", icon: Baby },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = method === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => { setMethod(item.id); setNotice(""); }}
                        className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${active ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}
                      >
                        <Icon size={16} /> {item.label}
                      </button>
                    );
                  })}
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-800">
                    {method === "lmp" ? "First Day of Last Menstrual Period" : method === "conception" ? "Estimated Conception Date" : "Embryo Transfer Date"}
                    <span className="text-red-500"> *</span>
                  </span>
                  <input
                    type="date"
                    value={inputDate}
                    max={toDateInput(today)}
                    onChange={(event) => { setInputDate(event.target.value); setNotice(""); }}
                    className={inputClass}
                  />
                  <span className="mt-1.5 block text-xs text-slate-500">
                    Select the date you want to use for your pregnancy estimate.
                  </span>
                </label>

                {method === "ivf" && (
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-slate-800">Embryo Age at Transfer</span>
                    <select value={embryoAge} onChange={(event) => setEmbryoAge(event.target.value)} className={inputClass}>
                      <option value="3">Day 3 embryo</option>
                      <option value="5">Day 5 embryo (blastocyst)</option>
                    </select>
                  </label>
                )}
              </div>

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 shrink-0 text-blue-600" size={19} />
                  <p className="text-xs leading-5 text-blue-800">
                    Due date estimates depend on the date and method selected. A healthcare professional may confirm or adjust your dates using ultrasound and clinical information.
                  </p>
                </div>
              </div>

              {notice && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}

              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={calculate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg">
                  <Calculator size={19} /> Calculate Due Date
                </button>
                <button type="button" onClick={copyResults} disabled={!result} className={smallButton}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? "Copied" : "Copy Results"}
                </button>
                <button type="button" onClick={reset} className={smallButton}>
                  <RefreshCw size={15} /> Reset
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Pregnancy overview</p>
                    <h2 className="mt-2 text-xl font-bold">Your Due Date Estimate</h2>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><Baby size={24} /></div>
                </div>

                {result ? (
                  <>
                    <div className="mt-6 rounded-xl border border-white/15 bg-white/10 p-5">
                      <p className="text-sm font-medium text-blue-100">Estimated Due Date</p>
                      <p className="mt-2 text-2xl font-extrabold md:text-3xl">{formatDate(result.dueDate)}</p>
                      <p className="mt-2 text-xs leading-5 text-blue-100">Based on: {methodLabel}</p>
                      <span className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold">
                        {result.daysRemaining > 0 ? `${result.daysRemaining} days until due date` : result.daysRemaining === 0 ? "Estimated due date is today" : `${Math.abs(result.daysRemaining)} days after estimated due date`}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white/10 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-100"><CalendarDays size={16} /> Pregnancy Progress</div>
                        <p className="mt-2 text-2xl font-extrabold">{result.weeks}w {result.days}d</p>
                        <p className="mt-1 text-xs text-blue-100">Weeks and days estimate</p>
                      </div>
                      <div className="rounded-xl bg-white/10 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-100"><Heart size={16} /> Current Trimester</div>
                        <p className="mt-2 text-lg font-extrabold">{result.trimester}</p>
                        <p className="mt-1 text-xs text-blue-100">Based on estimated weeks</p>
                      </div>
                    </div>

                    <div className="mt-4 rounded-xl bg-white p-4 text-slate-800">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-bold text-slate-500">Estimated pregnancy timeline</p>
                        <p className="text-sm font-extrabold text-blue-700">{Math.round(result.progress)}%</p>
                      </div>
                      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600" style={{ width: `${result.progress}%` }} />
                      </div>
                      <p className="mt-2 text-xs leading-5 text-slate-500">Progress is calculated against a 40-week pregnancy estimate.</p>
                    </div>
                  </>
                ) : (
                  <div className="mt-6 flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white/10 px-5 text-center">
                    <Sparkles size={48} className="text-blue-100" />
                    <p className="mt-4 text-base font-bold">Your pregnancy results will appear here</p>
                    <p className="mt-2 max-w-xs text-xs leading-5 text-blue-100">Choose a calculation method and enter a date to see your estimate.</p>
                  </div>
                )}
                <p className="mt-4 text-center text-xs leading-5 text-blue-100">An estimated due date is not a prediction of the exact day of birth.</p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Calculation Method" value={method === "lmp" ? "Last period" : method === "conception" ? "Conception" : `IVF Day ${embryoAge}`} />
                <Stat label="Estimated Weeks" value={result ? `${result.weeks} weeks` : "—"} />
                <Stat label="Estimated Conception" value={result ? formatDate(result.conceptionEstimate) : "—"} />
                <Stat label="Days Remaining" value={result ? Math.max(0, result.daysRemaining).toLocaleString("en-IN") : "—"} />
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
                  <p className="text-sm leading-6 text-blue-800"><strong>Privacy &amp; health note:</strong> Your entries are calculated in your browser. This tool is for general information and does not replace antenatal care or advice from your healthcare professional.</p>
                </div>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Recent Due Date Calculations</h2>
                <p className="mt-2 text-sm text-slate-500">{history.length ? "Your recent estimates in this browser session." : "Your calculated due date summaries will appear here."}</p>
              </div>
              {history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}
            </div>
            {history.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {history.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">Due date estimate</span>
                      <button type="button" onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(`Estimated due date: ${formatDate(item.dueDate)} | Pregnancy: ${item.weeks} weeks ${item.days} days | ${item.trimester}`);
                          setNotice("Previous due date summary copied.");
                        } catch {
                          setNotice("Copy was blocked by your browser.");
                        }
                      }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous due date estimate"><Copy size={15} /></button>
                    </div>
                    <p className="mt-3 text-sm font-bold text-slate-800">Due date: {formatDate(item.dueDate)}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">Pregnancy estimate: {item.weeks} weeks, {item.days} days</p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">{item.trimester}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <CalendarDays size={30} className="text-blue-500" />
                <h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3>
                <p className="mt-1 text-sm text-slate-500">Calculate your due date and the summary will appear here.</p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Pregnancy Due Dates</span></h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">A pregnancy due date calculator gives an estimated date for the end of pregnancy. The estimate depends on the date used and should be reviewed with a qualified healthcare professional.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How Is a Due Date Estimated?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">The common LMP method adds 280 days to the first day of the last menstrual period. A conception-based estimate adds 266 days to the estimated conception date. IVF dating uses the embryo age and transfer date.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Understanding Pregnancy Weeks</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Pregnancy is commonly dated in weeks and days. The week count is an estimate based on the selected dating method, and your healthcare professional may refine it as part of antenatal care.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Helpful Pregnancy Date Tips</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Use the Correct Date</h4><p className="mt-2 text-sm leading-6 text-slate-600">Enter the first day of your last period, known conception date or IVF transfer date as applicable.</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Keep Your Records</h4><p className="mt-2 text-sm leading-6 text-slate-600">Keep track of your dates and share relevant information during antenatal appointments.</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Confirm With a Clinician</h4><p className="mt-2 text-sm leading-6 text-slate-600">A healthcare professional can review your estimated due date and advise on next steps.</p></div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about pregnancy due dates, pregnancy weeks and calculation methods." faqs={pregnancyFaqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}
