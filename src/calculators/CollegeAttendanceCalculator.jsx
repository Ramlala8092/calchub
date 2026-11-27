import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import {
  ArrowUpRight, Calculator, Copy, Download, CalendarDays, RefreshCw,
  Check, ShieldCheck, Target, TrendingUp, BookOpen
} from "lucide-react";
import { tools } from "../data/tools";

const attendanceFaqs = [
  {
    q: "How do I calculate my college attendance percentage?",
    a: "Divide the number of classes you attended by the total number of classes held, then multiply the result by 100."
  },
  {
    q: "How many classes can I miss and still maintain 75% attendance?",
    a: "Enter your attended classes, total classes held and set the target to 75%. The calculator estimates the maximum additional classes you can miss while remaining at or above that target."
  },
  {
    q: "How many classes do I need to attend to reach 75%?",
    a: "If your current attendance is below 75%, the calculator estimates the number of consecutive classes you need to attend, assuming you do not miss any more classes."
  },
  {
    q: "Can I use a target other than 75%?",
    a: "Yes. You can enter any required attendance target between 1% and 100%, according to your college or university policy."
  },
  {
    q: "Can I calculate attendance for one subject only?",
    a: "Yes. Enter the attended and total classes for that subject. You can repeat the calculation separately for each subject."
  },
  { q: "Does this calculator work for a percentage other than 75%?", a: "Yes. If your college requires a different minimum, such as 80% or 85%, enter that value as the required percentage and the calculator will show how many classes you need to attend or can safely miss." },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const smallButton =
  "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

function Field({ label, value, onChange, placeholder, type = "number", min, max, step }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-800">{label}</span>
      <input
        type={type}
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

export default function CollegeAttendanceCalculator() {
  const [attended, setAttended] = useState("60");
  const [total, setTotal] = useState("80");
  const [target, setTarget] = useState("75");
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if ([attended, total, target].some((value) => value.trim() === "")) return null;

    const attendedCount = Number(attended);
    const totalCount = Number(total);
    const targetPercent = Number(target);

    if (
      !Number.isFinite(attendedCount) ||
      !Number.isFinite(totalCount) ||
      !Number.isFinite(targetPercent) ||
      attendedCount < 0 ||
      totalCount <= 0 ||
      attendedCount > totalCount ||
      targetPercent <= 0 ||
      targetPercent > 100
    ) return null;

    const percentage = (attendedCount / totalCount) * 100;
    const meetsTarget = percentage >= targetPercent;
    const classesToAttend = meetsTarget
      ? 0
      : Math.ceil((targetPercent * totalCount - 100 * attendedCount) / (100 - targetPercent));
    const maxBunks = meetsTarget
      ? Math.max(0, Math.floor((100 * attendedCount - targetPercent * totalCount) / targetPercent))
      : 0;

    return {
      attendedCount,
      totalCount,
      targetPercent,
      percentage,
      meetsTarget,
      classesToAttend,
      maxBunks
    };
  }, [attended, total, target]);

  const generate = () => {
    if (!result) {
      setNotice("Please enter valid attendance details. Attended classes cannot exceed total classes.");
      return;
    }

    setHistory((items) => [
      {
        id: `${Date.now()}-${items.length}`,
        percentage: result.percentage,
        attended: result.attendedCount,
        total: result.totalCount,
        target: result.targetPercent,
        meetsTarget: result.meetsTarget
      },
      ...items
    ].slice(0, 8));
    setNotice("Your attendance result is ready.");
  };

  const resultText = () => {
    if (!result) return "";
    return [
      `Attendance: ${result.percentage.toFixed(2)}%`,
      `Classes attended: ${result.attendedCount}`,
      `Total classes held: ${result.totalCount}`,
      `Required attendance: ${result.targetPercent}%`,
      result.meetsTarget
        ? `Additional classes you can miss: ${result.maxBunks}`
        : `Consecutive classes to attend: ${result.classesToAttend}`
    ].join("\n");
  };

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(resultText());
      setCopied(true);
      setNotice("Attendance result copied.");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice("Copy was blocked by your browser. Please copy the result manually.");
    }
  };

  const downloadResult = () => {
    if (!result) return;
    const rows = [
      ["Metric", "Value"],
      ["Attendance Percentage", `${result.percentage.toFixed(2)}%`],
      ["Classes Attended", result.attendedCount],
      ["Total Classes Held", result.totalCount],
      ["Required Attendance", `${result.targetPercent}%`],
      [
        result.meetsTarget ? "Additional Classes You Can Miss" : "Consecutive Classes to Attend",
        result.meetsTarget ? result.maxBunks : result.classesToAttend
      ]
    ];
    const csv = rows.map((row) =>
      row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")
    ).join("\n");
    downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }), "calchub-college-attendance.csv");
  };

  const clearForm = () => {
    setAttended("");
    setTotal("");
    setTarget("75");
    setNotice("");
    setCopied(false);
  };

  const reset = () => {
    setAttended("60");
    setTotal("80");
    setTarget("75");
    setNotice("");
    setCopied(false);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">COLLEGE ATTENDANCE TOOL</span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">College Attendance Calculator</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Calculate your attendance percentage, check your 75% eligibility and find out how many classes you can miss or need to attend.</p>
              </div>

              <div className="mb-7 space-y-5">
                <p className="text-sm font-bold text-slate-800">Enter Your Attendance Details</p>
                <Field label="Classes Attended" value={attended} onChange={(value) => { setAttended(value); setNotice(""); }} placeholder="e.g. 60" min="0" max={total || undefined} />
                <Field label="Total Classes Held" value={total} onChange={(value) => { setTotal(value); setNotice(""); }} placeholder="e.g. 80" min="1" />
                <Field label="Required Attendance (%)" value={target} onChange={(value) => { setTarget(value); setNotice(""); }} placeholder="75" min="1" max="100" step="0.1" />
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <div className="flex items-start gap-3">
                    <Target className="mt-0.5 shrink-0 text-blue-600" size={20} />
                    <p className="text-sm leading-6 text-blue-800"><strong>Quick tip:</strong> 75% is a common attendance requirement, but always check your college's official rules.</p>
                  </div>
                </div>
              </div>

              {notice && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}

              {!result && (attended !== "" || total !== "" || target !== "") && (
                <div className="mb-5 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                  Enter valid numbers. Attended classes must be between 0 and total classes, and the target must be from 1% to 100%.
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={generate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg">
                  <Calculator size={19} /> Calculate Attendance
                </button>
                <button type="button" onClick={copyResult} disabled={!result} className={smallButton}>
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
                  <h2 className="text-xl font-bold">Attendance Result</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{result ? "● Calculated" : "● Live Preview"}</span>
                </div>
                <div className="mt-7 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white p-6 text-center">
                  <div className={`flex h-28 w-28 items-center justify-center rounded-full border-[9px] ${result?.meetsTarget ? "border-emerald-400" : "border-amber-400"} bg-slate-50`}>
                    <span className="text-2xl font-extrabold tabular-nums text-slate-900">{result ? `${result.percentage.toFixed(1)}%` : "--"}</span>
                  </div>
                  <p className="mt-4 text-sm font-bold text-slate-800">
                    {result ? (result.meetsTarget ? "Target attendance achieved" : "Below required attendance") : "Your attendance will appear here"}
                  </p>
                  <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
                    {result ? `Required attendance: ${result.targetPercent}%` : "Enter your classes attended and total classes to calculate your percentage."}
                  </p>
                </div>
                <p className="mt-4 text-center text-xs leading-5 text-blue-100">Use this estimate to plan your upcoming classes.</p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Classes Attended" value={result ? result.attendedCount : "—"} />
                <Stat label="Total Classes" value={result ? result.totalCount : "—"} />
                <Stat label="Required Target" value={result ? `${result.targetPercent}%` : "—"} />
                <Stat label={result?.meetsTarget ? "Can Miss Further" : "Need to Attend"} value={result ? (result.meetsTarget ? result.maxBunks : result.classesToAttend) : "—"} />
              </div>

              {result && (
                <div className={`mt-5 rounded-xl border p-4 ${result.meetsTarget ? "border-emerald-100 bg-emerald-50" : "border-amber-100 bg-amber-50"}`}>
                  <div className="flex items-start gap-3">
                    {result.meetsTarget ? <ShieldCheck className="mt-0.5 shrink-0 text-emerald-600" size={21} /> : <TrendingUp className="mt-0.5 shrink-0 text-amber-600" size={21} />}
                    <p className={`text-sm leading-6 ${result.meetsTarget ? "text-emerald-800" : "text-amber-800"}`}>
                      {result.meetsTarget
                        ? `You can miss up to ${result.maxBunks} more ${result.maxBunks === 1 ? "class" : "classes"} and still stay at or above your target, assuming no other classes are added.`
                        : `Attend the next ${result.classesToAttend} classes without missing any to reach your target.`}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button type="button" onClick={downloadResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                  <Download size={17} /> Download CSV
                </button>
                <button type="button" onClick={copyResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50">
                  <Copy size={17} /> Copy Summary
                </button>
              </div>

              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} />
                  <p className="text-sm leading-6 text-blue-800"><strong>Privacy tip:</strong> Your attendance numbers are calculated in your browser and are not sent to a server.</p>
                </div>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Recent Calculations</h2>
                <p className="mt-2 text-sm text-slate-500">{history.length ? "Your recently calculated attendance results." : "Your attendance calculations will appear here."}</p>
              </div>
              {history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}
            </div>
            {history.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {history.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{item.percentage.toFixed(2)}% Attendance</span>
                      <span className={`text-xs font-bold ${item.meetsTarget ? "text-emerald-600" : "text-amber-600"}`}>{item.meetsTarget ? "Target met" : "Below target"}</span>
                    </div>
                    <p className="mt-3 text-sm text-slate-700">{item.attended} attended out of {item.total} classes · Target {item.target}%</p>
                    <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${item.percentage.toFixed(2)}% attendance (${item.attended}/${item.total})`); setNotice("Previous attendance result copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="mt-3 rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous attendance result"><Copy size={15} /></button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <CalendarDays size={30} className="text-blue-500" />
                <h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3>
                <p className="mt-1 text-sm text-slate-500">Calculate your attendance and it will appear here during this session.</p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About College Attendance</span></h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Keep track of your class participation, understand your attendance percentage and plan how many upcoming classes you should attend to meet your college requirement.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is Attendance Percentage?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Attendance percentage tells you how many classes you attended compared with the total classes conducted. Colleges may use this percentage to determine eligibility for examinations or other academic requirements.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">College Attendance Formula</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Divide attended classes by total classes held and multiply by 100. For example, attending 60 out of 80 classes gives you 75% attendance.</p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">Attendance (%) = (Classes Attended ÷ Total Classes Held) × 100</div>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Tips to Maintain Your Attendance</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Track Every Class</h4><p className="mt-2 text-sm leading-6 text-slate-600">Update your attended and total class counts regularly.</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Know Your Target</h4><p className="mt-2 text-sm leading-6 text-slate-600">Check your institution's attendance rules and subject-wise requirements.</p></div>
                  <div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Plan Ahead</h4><p className="mt-2 text-sm leading-6 text-slate-600">Use the calculator before deciding whether you can afford to miss a class.</p></div>
                </div>
              </article>
            </div>
            <p className="mt-5 text-xs leading-5 text-slate-500">Note: Results are estimates based on the values entered. Your college may apply subject-wise attendance rules, rounding methods, condonation policies or other eligibility conditions.</p>
          </section>

          <RelatedTools />

          <div className="mt-12">
            <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about college attendance percentage, required attendance and class planning." faqs={attendanceFaqs} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
