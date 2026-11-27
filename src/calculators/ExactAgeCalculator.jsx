import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import {
  ArrowUpRight, Calculator, Copy, Download, RefreshCw, Check,
  CalendarDays, ShieldCheck, Cake, Clock, BookOpen
} from "lucide-react";
import { tools } from "../data/tools";

const ageFaqs = [
  { q: "How is exact age calculated?", a: "Exact age is calculated by comparing your date of birth with a selected date. The result is shown in completed years, months and days, accounting for the different lengths of calendar months and leap years." },
  { q: "Can I calculate my age on a past date?", a: "Yes. Change the 'Calculate age on' date to any date on or after your date of birth to find how old you were on that date." },
  { q: "Does this age calculator account for leap years?", a: "Yes. It uses calendar dates, so February 29 and leap years are included when calculating your age and total days." },
  { q: "Can I calculate my age in days or weeks?", a: "Yes. The result includes your total number of days and the equivalent number of complete weeks, in addition to years, months and days." },
  { q: "How do I find my next birthday?", a: "The calculator finds the next occurrence of your birth month and day after the selected calculation date, then shows how many days remain." },
  { q: "Is my date of birth stored?", a: "No. Your dates are processed in your browser. Recent calculations are kept only in the current page session and are not uploaded to a server." }
];

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const smallButton = "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

function parseDate(value) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

function utcDayNumber(date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000;
}

function addYearsClamped(date, years) {
  const year = date.getUTCFullYear() + years;
  const month = date.getUTCMonth();
  const day = Math.min(date.getUTCDate(), new Date(Date.UTC(year, month + 1, 0)).getUTCDate());
  return new Date(Date.UTC(year, month, day));
}

function addMonthsClamped(date, months) {
  const firstOfTarget = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const day = Math.min(date.getUTCDate(), new Date(Date.UTC(firstOfTarget.getUTCFullYear(), firstOfTarget.getUTCMonth() + 1, 0)).getUTCDate());
  return new Date(Date.UTC(firstOfTarget.getUTCFullYear(), firstOfTarget.getUTCMonth(), day));
}

function calculateAge(birthDate, endDate) {
  if (!birthDate || !endDate || endDate < birthDate) return null;
  let years = endDate.getUTCFullYear() - birthDate.getUTCFullYear();
  let cursor = addYearsClamped(birthDate, years);
  if (cursor > endDate) {
    years -= 1;
    cursor = addYearsClamped(birthDate, years);
  }

  let months = 0;
  while (months < 11) {
    const next = addMonthsClamped(cursor, 1);
    if (next > endDate) break;
    cursor = next;
    months += 1;
  }

  const days = Math.round((utcDayNumber(endDate) - utcDayNumber(cursor)));
  const totalDays = Math.round(utcDayNumber(endDate) - utcDayNumber(birthDate));

  let nextBirthday = new Date(Date.UTC(endDate.getUTCFullYear(), birthDate.getUTCMonth(), birthDate.getUTCDate()));
  if (nextBirthday <= endDate) {
    nextBirthday = new Date(Date.UTC(endDate.getUTCFullYear() + 1, birthDate.getUTCMonth(), birthDate.getUTCDate()));
  }
  const daysUntilBirthday = Math.round(utcDayNumber(nextBirthday) - utcDayNumber(endDate));

  return {
    years, months, days, totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    remainingDays: totalDays % 7,
    nextBirthday,
    daysUntilBirthday
  };
}

function formatDate(date) {
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
}

function Stat({ label, value }) {
  return <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p></div>;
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

export default function ExactAgeCalculator() {
  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const [birth, setBirth] = useState("2000-01-01");
  const [asOf, setAsOf] = useState(todayString);
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const birthDate = parseDate(birth);
    const endDate = parseDate(asOf);
    if (!birthDate || !endDate || endDate < birthDate) return null;
    return { birthDate, endDate, ...calculateAge(birthDate, endDate) };
  }, [birth, asOf]);

  const generate = () => {
    if (!result) {
      setNotice("Please enter valid dates. The calculation date must be on or after your date of birth.");
      return;
    }
    setHistory((items) => [{
      id: `${Date.now()}-${items.length}`,
      birth,
      asOf,
      years: result.years,
      months: result.months,
      days: result.days,
      totalDays: result.totalDays
    }, ...items].slice(0, 8));
    setNotice("Your exact age calculation is ready.");
  };

  const resultText = () => result ? [
    `Date of birth: ${formatDate(result.birthDate)}`,
    `Age on: ${formatDate(result.endDate)}`,
    `Exact age: ${result.years} years, ${result.months} months, ${result.days} days`,
    `Total days lived: ${result.totalDays}`,
    `Total complete weeks: ${result.totalWeeks}`,
    `Next birthday: ${formatDate(result.nextBirthday)} (${result.daysUntilBirthday} days remaining)`
  ].join("\n") : "";

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(resultText());
      setCopied(true);
      setNotice("Age result copied.");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice("Copy was blocked by your browser. Please copy the result manually.");
    }
  };

  const downloadResult = () => {
    if (!result) return;
    const rows = [
      ["Metric", "Value"],
      ["Date of Birth", formatDate(result.birthDate)],
      ["Calculate Age On", formatDate(result.endDate)],
      ["Exact Age", `${result.years} years, ${result.months} months, ${result.days} days`],
      ["Total Days", result.totalDays],
      ["Complete Weeks", result.totalWeeks],
      ["Remaining Days", result.remainingDays],
      ["Next Birthday", formatDate(result.nextBirthday)],
      ["Days Until Next Birthday", result.daysUntilBirthday]
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }), "calchub-exact-age-result.csv");
  };

  const clearForm = () => { setBirth(""); setAsOf(todayString); setNotice(""); setCopied(false); };
  const reset = () => { setBirth("2000-01-01"); setAsOf(todayString); setNotice(""); setCopied(false); };

  return <>
    <Header />
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-8">
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">EXACT AGE CALCULATOR TOOL</span>
              <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Exact Age Calculator</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">Find your precise age in years, months and days. You can also calculate your age on any past or future date.</p>
            </div>

            <div className="mb-7 space-y-5">
              <p className="text-sm font-bold text-slate-800">Enter Your Date Details</p>
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-800">Date of Birth</span>
                <input type="date" value={birth} max={asOf || todayString} onChange={(e) => { setBirth(e.target.value); setNotice(""); }} className={inputClass} />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-800">Calculate Age On</span>
                <input type="date" value={asOf} min={birth || undefined} onChange={(e) => { setAsOf(e.target.value); setNotice(""); }} className={inputClass} />
                <p className="mt-1 text-xs text-slate-500">Choose today, a past date, or a future date.</p>
              </label>
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800"><strong>Tip:</strong> For your current age, keep the calculation date set to today. Change it to check your age on another date.</p>
                </div>
              </div>
            </div>

            {notice && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}
            {!result && (birth !== "" || asOf !== "") && <div className="mb-5 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">Please enter valid dates. The calculation date cannot be earlier than the date of birth.</div>}

            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={generate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"><Calculator size={19} /> Calculate Exact Age</button>
              <button type="button" onClick={copyResult} disabled={!result} className={smallButton}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy Result"}</button>
              <button type="button" onClick={clearForm} className={smallButton}><Icons.Trash2 size={15} /> Clear Form</button>
              <button type="button" onClick={reset} className={`${smallButton} col-span-2`}><RefreshCw size={15} /> Reset Example</button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">Your Exact Age</h2>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{result ? "● Calculated" : "● Live Preview"}</span>
              </div>
              <div className="mt-7 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white p-6 text-center">
                <div className="flex h-28 w-28 items-center justify-center rounded-full border-[9px] border-blue-100 bg-blue-50"><Cake size={45} className="text-blue-600" /></div>
                <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Age in Years, Months & Days</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">{result ? `${result.years}y ${result.months}m ${result.days}d` : "—"}</p>
                <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">{result ? `Calculated on ${formatDate(result.endDate)}` : "Enter your date of birth to see your exact age."}</p>
              </div>
              <p className="mt-4 text-center text-xs leading-5 text-blue-100">Calendar-accurate calculation including leap years.</p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Stat label="Total Days Lived" value={result ? result.totalDays.toLocaleString("en-IN") : "—"} />
              <Stat label="Total Complete Weeks" value={result ? result.totalWeeks.toLocaleString("en-IN") : "—"} />
              <Stat label="Remaining Days" value={result ? result.remainingDays : "—"} />
              <Stat label="Days to Next Birthday" value={result ? result.daysUntilBirthday : "—"} />
            </div>

            {result && <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <div className="flex items-start gap-3"><Clock className="mt-0.5 shrink-0 text-blue-600" size={21} /><p className="text-sm leading-6 text-blue-800"><strong>Next birthday:</strong> {formatDate(result.nextBirthday)} — {result.daysUntilBirthday === 0 ? "Your birthday is today!" : `${result.daysUntilBirthday} days remaining.`}</p></div>
            </div>}

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button type="button" onClick={downloadResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Download size={17} /> Download CSV</button>
              <button type="button" onClick={copyResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"><Copy size={17} /> Copy Summary</button>
            </div>

            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} /><p className="text-sm leading-6 text-blue-800"><strong>Privacy tip:</strong> Your date of birth is processed in your browser and is not sent to a server.</p></div>
            </div>
          </section>
        </div>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-xl font-extrabold text-slate-900">Recent Calculations</h2><p className="mt-2 text-sm text-slate-500">{history.length ? "Your recently calculated ages." : "Your age calculations will appear here."}</p></div>
            {history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}
          </div>
          {history.length ? <div className="grid gap-3 md:grid-cols-2">{history.map((item) => <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">Exact Age</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${item.years} years, ${item.months} months, ${item.days} days`); setNotice("Previous age result copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous age result"><Copy size={15} /></button></div><p className="mt-3 text-sm font-bold text-slate-800">{item.years} years, {item.months} months, {item.days} days</p><p className="mt-1 text-xs text-slate-500">DOB: {item.birth} · On: {item.asOf} · {item.totalDays.toLocaleString("en-IN")} total days</p></div>)}</div> : <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center"><CalendarDays size={30} className="text-blue-500" /><h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3><p className="mt-1 text-sm text-slate-500">Calculate your age and it will appear here during this session.</p></div>}
        </section>

        <section className="mt-12">
          <div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Exact Age</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">An exact age calculator tells you how much time has passed since your date of birth. It can help with forms, eligibility checks, milestones and personal records.</p></div>
          <div className="grid gap-6 md:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">How Is Exact Age Calculated?</h3><p className="mt-3 text-sm leading-7 text-slate-600">The calculator compares your date of birth with the selected calculation date. It first counts completed years, then completed calendar months, and finally the remaining days.</p></article>
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Why Do Leap Years Matter?</h3><p className="mt-3 text-sm leading-7 text-slate-600">A leap year has 366 days and includes February 29. Calendar-based age calculations account for this extra day instead of assuming every year has exactly 365 days.</p></article>
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2"><h3 className="text-xl font-bold text-slate-900">When Can You Use an Exact Age Calculator?</h3><div className="mt-4 grid gap-4 sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Applications</h4><p className="mt-2 text-sm leading-6 text-slate-600">Check your age for forms and eligibility dates.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Personal Milestones</h4><p className="mt-2 text-sm leading-6 text-slate-600">Find your age on a birthday or special date.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Date Planning</h4><p className="mt-2 text-sm leading-6 text-slate-600">See how many days remain until your next birthday.</p></div></div></article>
          </div>
          <p className="mt-5 text-xs leading-5 text-slate-500">Note: Age is calculated using calendar dates. For official applications, follow the date-counting rules stated by the relevant authority.</p>
        </section>

        <RelatedTools />
        <div className="mt-12"><UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about exact age, leap years, past dates and birthdays." faqs={ageFaqs} /></div>
      </div>
    </main>
    <Footer />
  </>;
}
