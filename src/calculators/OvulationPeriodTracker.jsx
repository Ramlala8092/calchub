import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import {
  ArrowUpRight,
  CalendarDays,
  Calculator,
  Copy,
  RefreshCw,
  Check,
  Heart,
  Flower2,
  Info,
  Sparkles,
} from "lucide-react";
import { tools } from "../data/tools";

const ovulationFaqs = [
  {
    q: "How does the ovulation calculator work?",
    a: "It estimates your next period from the first day of your last period and average cycle length. Ovulation is estimated at around 14 days before the next expected period.",
  },
  {
    q: "What is the fertile window?",
    a: "The fertile window is commonly estimated as the five days before ovulation and the day of ovulation. This tool includes the following day as an additional approximate date.",
  },
  {
    q: "Can this calculator tell me the exact day I will ovulate?",
    a: "No. Ovulation can shift from cycle to cycle. This calculator provides a calendar-based estimate and cannot confirm when ovulation actually occurs.",
  },
  {
    q: "Can I use this calculator to avoid pregnancy?",
    a: "No. Calendar-based predictions are not reliable contraception. Use a reliable contraceptive method and speak with a qualified healthcare professional for personal advice.",
  },
  
  {
    q: "What is the average menstrual cycle length?",
    a: "Cycle length varies from person to person. This calculator accepts 21 to 45 days to provide an estimate, but it does not determine whether a cycle is medically normal.",
  },
 
  {
    q: "Is my information saved?",
    a: "No account or server submission is required. Your entries are used in the calculator in your browser and are not sent to a server by this tool.",
  },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const smallButton =
  "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

const DAY_MS = 24 * 60 * 60 * 1000;

function dateAtLocalMidnight(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function dayDifference(from, to) {
  return Math.round((dateAtLocalMidnight(to) - dateAtLocalMidnight(from)) / DAY_MS);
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

export default function OvulationCalculator() {
  const today = dateAtLocalMidnight(new Date());
  const [lastPeriodDate, setLastPeriodDate] = useState(toDateInput(addDays(today, -10)));
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!lastPeriodDate) return null;

    const start = new Date(`${lastPeriodDate}T00:00:00`);
    if (Number.isNaN(start.getTime())) return null;
    if (start > today || cycleLength < 21 || cycleLength > 45 || periodLength < 2 || periodLength > 10) {
      return null;
    }

    const nextPeriod = addDays(start, cycleLength);
    const nextPeriodEnd = addDays(nextPeriod, periodLength - 1);
    const ovulation = addDays(nextPeriod, -14);
    const fertileStart = addDays(ovulation, -5);
    const fertileEnd = addDays(ovulation, 1);
    const cycleDay = dayDifference(start, today) + 1;
    const daysUntilPeriod = dayDifference(today, nextPeriod);
    const daysUntilOvulation = dayDifference(today, ovulation);

    let phase = "Follicular phase estimate";
    if (cycleDay <= periodLength) phase = "Menstrual phase estimate";
    else if (today >= fertileStart && today <= fertileEnd) phase = "Fertile window estimate";
    else if (today > fertileEnd && today < nextPeriod) phase = "Luteal phase estimate";

    return {
      start,
      nextPeriod,
      nextPeriodEnd,
      ovulation,
      fertileStart,
      fertileEnd,
      cycleDay,
      daysUntilPeriod,
      daysUntilOvulation,
      phase,
    };
  }, [lastPeriodDate, cycleLength, periodLength, today]);

  const copyResults = async () => {
    if (!result) return;
    const text = [
      `Last period started: ${formatDate(result.start)}`,
      `Next period estimate: ${formatDate(result.nextPeriod)} - ${formatDate(result.nextPeriodEnd)}`,
      `Ovulation estimate: ${formatDate(result.ovulation)}`,
      `Estimated fertile window: ${formatDate(result.fertileStart)} - ${formatDate(result.fertileEnd)}`,
      `Average cycle length: ${cycleLength} days`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice("Copy was blocked by your browser. Please copy the dates manually.");
    }
  };

  const calculate = () => {
    if (!result) {
      setNotice("Please enter a valid last period date and cycle details.");
      return;
    }
    setHistory((items) => [
      {
        id: `${Date.now()}-${items.length}`,
        nextPeriod: result.nextPeriod,
        ovulation: result.ovulation,
        fertileStart: result.fertileStart,
        fertileEnd: result.fertileEnd,
      },
      ...items,
    ].slice(0, 6));
    setNotice("Your cycle estimates are ready. Remember, these dates are approximate.");
  };

  const reset = () => {
    setLastPeriodDate(toDateInput(addDays(today, -10)));
    setCycleLength(28);
    setPeriodLength(5);
    setNotice("");
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                  WOMEN'S HEALTH TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Ovulation &amp; Period Tracker
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Estimate your next period, likely ovulation day and fertile window using your cycle details.
                </p>
              </div>

              <div className="mb-7 space-y-5">
                <p className="text-sm font-bold text-slate-800">Enter Your Cycle Information</p>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-800">
                    First Day of Your Last Period <span className="text-red-500">*</span>
                  </span>
                  <input
                    type="date"
                    value={lastPeriodDate}
                    max={toDateInput(today)}
                    onChange={(event) => {
                      setLastPeriodDate(event.target.value);
                      setNotice("");
                    }}
                    className={inputClass}
                  />
                  <span className="mt-1.5 block text-xs text-slate-500">
                    Select the date your most recent period started.
                  </span>
                </label>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor="cycle-length" className="text-sm font-bold text-slate-800">
                      Average Menstrual Cycle Length
                    </label>
                    <span className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-extrabold text-blue-700">
                      {cycleLength} days
                    </span>
                  </div>
                  <input
                    id="cycle-length"
                    type="range"
                    min="21"
                    max="45"
                    value={cycleLength}
                    onChange={(event) => {
                      setCycleLength(Number(event.target.value));
                      setNotice("");
                    }}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>21 days</span><span>45 days</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Count from the first day of one period to the first day of the next.
                  </p>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor="period-length" className="text-sm font-bold text-slate-800">
                      Period Duration
                    </label>
                    <span className="rounded-lg bg-pink-50 px-3 py-1 text-sm font-extrabold text-pink-700">
                      {periodLength} days
                    </span>
                  </div>
                  <input
                    id="period-length"
                    type="range"
                    min="2"
                    max="10"
                    value={periodLength}
                    onChange={(event) => {
                      setPeriodLength(Number(event.target.value));
                      setNotice("");
                    }}
                    className="w-full accent-pink-600"
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>2 days</span><span>10 days</span>
                  </div>
                </div>
              </div>

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 shrink-0 text-blue-600" size={19} />
                  <p className="text-xs leading-5 text-blue-800">
                    For a better estimate, use your average cycle length from several recent cycles. If your cycle varies, the dates may be less accurate.
                  </p>
                </div>
              </div>

              {notice && (
                <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">
                  {notice}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={calculate}
                  className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
                >
                  <CalendarDays size={19} /> Calculate My Cycle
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
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Your cycle overview</p>
                    <h2 className="mt-2 text-xl font-bold">Ovulation &amp; Period Results</h2>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                    <Heart size={23} />
                  </div>
                </div>

                {result ? (
                  <>
                    <div className="mt-6 rounded-xl border border-white/15 bg-white/10 p-5">
                      <p className="text-sm font-medium text-blue-100">Next Period Expected</p>
                      <p className="mt-2 text-2xl font-extrabold md:text-3xl">{formatDate(result.nextPeriod)}</p>
                      <p className="mt-2 text-xs leading-5 text-blue-100">
                        Estimated period: {formatDate(result.nextPeriod)} – {formatDate(result.nextPeriodEnd)}
                      </p>
                      <span className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold">
                        {result.daysUntilPeriod > 0
                          ? `${result.daysUntilPeriod} days remaining`
                          : result.daysUntilPeriod === 0
                            ? "Expected today"
                            : `${Math.abs(result.daysUntilPeriod)} days past estimate`}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white/10 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-100">
                          <Flower2 size={16} /> Ovulation Estimate
                        </div>
                        <p className="mt-2 text-base font-extrabold">{formatDate(result.ovulation)}</p>
                        <p className="mt-1 text-xs text-blue-100">
                          {result.daysUntilOvulation > 0
                            ? `In ${result.daysUntilOvulation} days`
                            : result.daysUntilOvulation === 0
                              ? "Estimated today"
                              : `${Math.abs(result.daysUntilOvulation)} days ago`}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white/10 p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-100">
                          <CalendarDays size={16} /> Current Cycle Day
                        </div>
                        <p className="mt-2 text-2xl font-extrabold">{result.cycleDay}</p>
                        <p className="mt-1 text-xs text-blue-100">{result.phase}</p>
                      </div>
                    </div>

                    <div className="mt-4 rounded-xl bg-white p-4 text-slate-800">
                      <p className="text-xs font-bold text-slate-500">Estimated Fertile Window</p>
                      <p className="mt-2 text-lg font-extrabold text-pink-600">
                        {formatDate(result.fertileStart)} – {formatDate(result.fertileEnd)}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Approximate dates only; this does not confirm ovulation.
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="mt-6 flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white/10 px-5 text-center">
                    <Sparkles size={48} className="text-blue-100" />
                    <p className="mt-4 text-base font-bold">Your cycle results will appear here</p>
                    <p className="mt-2 max-w-xs text-xs leading-5 text-blue-100">
                      Enter your last period date and cycle details to calculate estimated dates.
                    </p>
                  </div>
                )}
                <p className="mt-4 text-center text-xs leading-5 text-blue-100">
                  These dates are estimates and can change from cycle to cycle.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Cycle Length" value={`${cycleLength} days`} />
                <Stat label="Period Duration" value={`${periodLength} days`} />
                <Stat label="Estimated Ovulation" value={result ? formatDate(result.ovulation) : "—"} />
                <Stat label="Cycle Day" value={result ? result.cycleDay : "—"} />
              </div>

              <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-4">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 shrink-0 text-amber-600" size={20} />
                  <p className="text-sm leading-6 text-amber-800">
                    <strong>Health notice:</strong> This tool is for general information only. Do not use calendar predictions to prevent pregnancy or make medical decisions.
                  </p>
                </div>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Recent Cycle Calculations</h2>
                <p className="mt-2 text-sm text-slate-500">
                  {history.length ? "Your recent estimates in this browser session." : "Your calculated cycle summaries will appear here."}
                </p>
              </div>
              {history.length > 0 && (
                <button type="button" onClick={() => setHistory([])} className={smallButton}>
                  <Icons.Trash2 size={15} /> Clear History
                </button>
              )}
            </div>
            {history.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {history.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">Cycle estimate</span>
                      <button
                        type="button"
                        onClick={async () => {
                          const text = `Next period: ${formatDate(item.nextPeriod)} | Ovulation: ${formatDate(item.ovulation)} | Fertile window: ${formatDate(item.fertileStart)} - ${formatDate(item.fertileEnd)}`;
                          try {
                            await navigator.clipboard.writeText(text);
                            setNotice("Previous cycle summary copied.");
                          } catch {
                            setNotice("Copy was blocked by your browser.");
                          }
                        }}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300"
                        aria-label="Copy previous cycle estimate"
                      >
                        <Copy size={15} />
                      </button>
                    </div>
                    <p className="mt-3 text-sm font-bold text-slate-800">Next period: {formatDate(item.nextPeriod)}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">Ovulation: {formatDate(item.ovulation)}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">Fertile window: {formatDate(item.fertileStart)} – {formatDate(item.fertileEnd)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <CalendarDays size={30} className="text-blue-500" />
                <h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3>
                <p className="mt-1 text-sm text-slate-500">Calculate your cycle and the summary will appear here.</p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Understand Your <span className="text-blue-600">Menstrual Cycle</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                A menstrual cycle is counted from the first day of one period to the first day of the next. Cycle length and ovulation timing can vary, so these calculations are best treated as general estimates.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How Is Ovulation Estimated?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  This calculator estimates ovulation around 14 days before your next expected period. The actual day can be earlier or later, even when cycles usually seem regular.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is the Fertile Window?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The fertile window is commonly described as the five days before ovulation and the day of ovulation. This calculator includes one additional day as an approximate guide.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Helpful Cycle Tracking Tips</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Track Period Dates</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Record the first day of each period to understand your cycle pattern.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Notice Changes</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Cycle timing can change with stress, illness, travel and other factors.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Seek Medical Advice</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Discuss repeated irregularity, unusual pain or heavy bleeding with a healthcare professional.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about ovulation dates, period tracking and fertile window estimates."
            faqs={ovulationFaqs}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
