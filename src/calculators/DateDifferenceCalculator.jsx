import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator, Copy, Download, RefreshCw, Check, CalendarDays, Clock3 } from "lucide-react";
import { tools } from "../data/tools";

const dateFaqs = [
  { q: "How is the date difference calculated?", a: "The calculator finds the number of calendar days between the two dates. It also displays the difference in weeks and days, months and days, and years, months and days." },
  { q: "Is the end date included in the total?", a: "By default, the difference is the elapsed time between the dates and does not count the starting date as a full extra day. Turn on Include end date to add one day to the day count." },
  { q: "Can I calculate dates in different years?", a: "Yes. Enter any valid start and end dates, including dates in different months or years. The calculator accounts for leap years." },
  { q: "What is the difference between calendar days and business days?", a: "Calendar days include every day of the week. Business days usually exclude Saturdays and Sundays; public holidays may also need to be excluded separately." },
  { q: "Can I use this tool to count days until an event?", a: "Yes. Enter today's date as the start date and the event date as the end date to see the number of days between them." },
  { q: "Is the end date included in the count?", a: "By default the difference counts the days between the two dates, so the end date is not counted as an extra day. If you need an inclusive count, add one day to the result." },
];

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const smallButton = "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

function toUtcDate(value) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
}

function formatDate(date) {
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

function calendarBreakdown(start, end) {
  let years = end.getUTCFullYear() - start.getUTCFullYear();
  let months = end.getUTCMonth() - start.getUTCMonth();
  let days = end.getUTCDate() - start.getUTCDate();

  if (days < 0) {
    months -= 1;
    const daysInPreviousMonth = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 0)).getUTCDate();
    days += daysInPreviousMonth;
  }
  if (months < 0) { years -= 1; months += 12; }
  return { years, months, days };
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

export default function DateDifferenceCalculator() {
  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const [startDate, setStartDate] = useState(todayString);
  const [endDate, setEndDate] = useState(todayString);
  const [includeEnd, setIncludeEnd] = useState(false);
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const start = toUtcDate(startDate);
    const end = toUtcDate(endDate);
    if (!start || !end) return null;
    const isReverse = end < start;
    const first = isReverse ? end : start;
    const last = isReverse ? start : end;
    const rawDays = Math.round((last.getTime() - first.getTime()) / 86400000);
    const totalDays = rawDays + (includeEnd ? 1 : 0);
    const breakdown = calendarBreakdown(first, last);
    return {
      totalDays,
      weeks: Math.floor(totalDays / 7),
      remainingDays: totalDays % 7,
      ...breakdown,
      isReverse,
      startLabel: formatDate(start),
      endLabel: formatDate(end),
      totalHours: totalDays * 24,
      totalMinutes: totalDays * 1440
    };
  }, [startDate, endDate, includeEnd]);

  const resultText = result
    ? `Date Difference Calculator\nStart date: ${result.startLabel}\nEnd date: ${result.endLabel}\nTotal days: ${result.totalDays}\nWeeks and days: ${result.weeks} weeks, ${result.remainingDays} days\nCalendar breakdown: ${result.years} years, ${result.months} months, ${result.days} days\nEnd date included: ${includeEnd ? "Yes" : "No"}`
    : "";

  const calculate = () => {
    if (!result) { setNotice("Please enter two valid dates."); return; }
    setHistory((items) => [{ id: `${Date.now()}-${items.length}`, start: result.startLabel, end: result.endLabel, days: result.totalDays, weeks: result.weeks, remainingDays: result.remainingDays }, ...items].slice(0, 8));
    setNotice(result.isReverse ? "Dates were entered in reverse order. The difference is shown as a positive duration." : "Date difference calculated successfully.");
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
      `Start date,${result.startLabel}`,
      `End date,${result.endLabel}`,
      `Total days,${result.totalDays}`,
      `Weeks,${result.weeks}`,
      `Remaining days,${result.remainingDays}`,
      `Calendar difference,${result.years} years ${result.months} months ${result.days} days`,
      `End date included,${includeEnd ? "Yes" : "No"}`
    ].join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "calchub-date-difference-results.csv");
  };

  const resetForm = () => { setStartDate(todayString); setEndDate(todayString); setIncludeEnd(false); setHistory([]); setNotice(""); };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">DATE & TIME TOOL</span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Date Difference Calculator</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Calculate the number of days, weeks, months and years between two dates quickly and accurately.</p>
              </div>

              <div className="space-y-5">
                <label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">Start Date</span><div className="relative"><CalendarDays className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="date" value={startDate} onChange={(event) => { setStartDate(event.target.value); setNotice(""); }} className={`${inputClass} pl-11`} /></div></label>
                <label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">End Date</span><div className="relative"><CalendarDays className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="date" value={endDate} onChange={(event) => { setEndDate(event.target.value); setNotice(""); }} className={`${inputClass} pl-11`} /></div></label>
              </div>

              <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700"><input type="checkbox" checked={includeEnd} onChange={(event) => setIncludeEnd(event.target.checked)} className="h-4 w-4 accent-blue-600" /> Include end date in total day count</label>

              <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><Icons.Info className="mt-0.5 shrink-0 text-blue-600" size={19} /><p className="text-xs leading-5 text-blue-800">The calculator counts elapsed calendar days. Enable the checkbox if you want to count both the start and end dates as included days.</p></div></div>

              {notice && <div role="status" className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button type="button" onClick={calculate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"><Calculator size={19} /> Calculate Date Difference</button>
                <button type="button" onClick={copyResults} disabled={!result} className={smallButton}>{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy Results"}</button>
                <button type="button" onClick={resetForm} className={smallButton}><RefreshCw size={15} /> Reset Form</button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold text-blue-100">Total Date Difference</p><h2 className="mt-2 text-4xl font-extrabold tabular-nums">{result ? result.totalDays.toLocaleString("en-IN") : "—"} <span className="text-base font-bold text-blue-100">days</span></h2><p className="mt-2 text-xs text-blue-100">{result ? `${result.startLabel} to ${result.endLabel}` : "Select your start and end dates"}</p></div><div className="rounded-2xl bg-white/15 p-4"><Clock3 size={34} /></div></div>
                <div className="mt-7 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white/10 p-4"><p className="text-xs font-semibold text-blue-100">Weeks</p><p className="mt-2 text-2xl font-extrabold tabular-nums">{result ? result.weeks : "—"}</p><p className="text-xs text-blue-100">full weeks</p></div><div className="rounded-xl bg-white/10 p-4"><p className="text-xs font-semibold text-blue-100">Remaining Days</p><p className="mt-2 text-2xl font-extrabold tabular-nums">{result ? result.remainingDays : "—"}</p><p className="text-xs text-blue-100">additional days</p></div></div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3"><Stat label="Years" value={result ? result.years : "—"} /><Stat label="Months" value={result ? result.months : "—"} /><Stat label="Extra Days" value={result ? result.days : "—"} /><Stat label="Total Hours" value={result ? result.totalHours.toLocaleString("en-IN") : "—"} /></div>

              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><CalendarDays className="mt-0.5 shrink-0 text-blue-600" size={21} /><div><p className="font-bold text-blue-900">Calendar breakdown</p><p className="mt-1 text-sm leading-6 text-blue-800">{result ? `${result.years} years, ${result.months} months and ${result.days} days between the selected dates.` : "Your year, month and day breakdown will appear here."}</p></div></div></div>

              <div className="mt-6"><button type="button" onClick={downloadResults} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Download size={17} /> Download Results (CSV)</button></div>
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="mb-2 text-sm font-bold text-slate-800">Calculation Details</p><p className="text-xs leading-6 text-slate-600">Dates are compared using UTC calendar dates to avoid daylight-saving and local-time shifts. Leap years are automatically accounted for.</p></div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold text-slate-900">Recent Calculations</h2><p className="mt-2 text-sm text-slate-500">{history.length ? "Your recent date difference results in this session." : "Your calculated date ranges will appear here."}</p></div>{history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}</div>
            {history.length ? <div className="grid gap-3 md:grid-cols-2">{history.map((item) => <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{item.days.toLocaleString("en-IN")} days</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${item.start} to ${item.end}: ${item.days} days (${item.weeks} weeks, ${item.remainingDays} days)`); setNotice("Previous date calculation copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous date calculation"><Copy size={15} /></button></div><p className="mt-3 text-sm font-bold text-slate-800">{item.start} → {item.end}</p><p className="mt-1 text-xs text-slate-500">{item.weeks} weeks, {item.remainingDays} days</p></div>)}</div> : <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center"><CalendarDays size={30} className="text-blue-500" /><h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3><p className="mt-1 text-sm text-slate-500">Calculate a date range and it will appear here during this session.</p></div>}
          </section>

          <section className="mt-12">
            <div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Date Differences</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Find out how date differences work, how leap years affect day counts and when to use calendar days or business days.</p></div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">What Is a Date Difference?</h3><p className="mt-3 text-sm leading-7 text-slate-600">A date difference is the amount of calendar time between two dates. It can be expressed as total days, weeks and days, or a calendar breakdown of years, months and days.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Calendar Days vs Business Days</h3><p className="mt-3 text-sm leading-7 text-slate-600">Calendar days include all seven days of the week. Business-day counts usually exclude weekends and may also exclude public holidays depending on the rules being used.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2"><h3 className="text-xl font-bold text-slate-900">When Can You Use This Calculator?</h3><div className="mt-4 grid gap-4 sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Event Countdown</h4><p className="mt-2 text-sm leading-6 text-slate-600">Find how many days remain until a birthday, holiday, exam or special event.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Project Planning</h4><p className="mt-2 text-sm leading-6 text-slate-600">Measure the calendar duration between project milestones and deadlines.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Personal Dates</h4><p className="mt-2 text-sm leading-6 text-slate-600">Calculate the time between important personal or historical dates.</p></div></div></article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about calculating the number of days, weeks, months and years between dates." faqs={dateFaqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}
