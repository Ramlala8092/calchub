import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const interestFaqs = [
  {
    q: "What is the difference between simple and compound interest?",
    a: "Simple interest is calculated only on the original principal. Compound interest is calculated on the principal plus previously accumulated interest, so it can grow faster over time.",
  },
  {
    q: "What is the simple interest formula?",
    a: "The simple interest formula is SI = (P × R × T) ÷ 100, where P is principal, R is the annual interest rate in percent and T is time in years.",
  },
  {
    q: "What is the compound interest formula?",
    a: "For annual compounding, the amount is A = P × (1 + R/100)^T. Compound interest is the final amount minus the original principal.",
  },
  {
    q: "How does compounding frequency affect interest?",
    a: "More frequent compounding can produce a higher final amount when the nominal annual rate and investment period are the same. This calculator supports annual, half-yearly, quarterly and monthly compounding.",
  },
  {
    q: "Can I calculate interest for months or days?",
    a: "Yes. Choose Months or Days as the time unit. The calculator converts the entered period into years for the interest calculation. For compound interest, the selected compounding frequency is applied over the resulting period.",
  },
  {
    q: "Is this calculator suitable for bank deposits or loans?",
    a: "It is useful for a basic estimate and comparison. Actual bank deposits and loans may use different day-count conventions, payment schedules, fees, tax rules or product-specific terms.",
  },
];

function formatINR(value, currency) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function getPeriodInYears(time, unit) {
  if (unit === "months") return time / 12;
  if (unit === "days") return time / 365;
  return time;
}

function calculateCompound(principal, rate, years, frequency) {
  if (principal === 0) return { amount: 0, interest: 0 };
  if (rate === 0 || years === 0) return { amount: principal, interest: 0 };
  const amount = principal * Math.pow(1 + rate / (100 * frequency), frequency * years);
  return { amount, interest: amount - principal };
}

function downloadCsv(result, values) {
  const rows = [
    ["Metric", "Simple Interest", "Compound Interest"],
    ["Principal", formatINR(values.principal, values.currency), formatINR(values.principal, values.currency)],
    ["Annual Interest Rate", `${values.rate}%`, `${values.rate}%`],
    ["Time Period", `${values.time} ${values.timeUnit}`, `${values.time} ${values.timeUnit}`],
    ["Compounding Frequency", "Not applicable", values.frequencyLabel],
    ["Interest Earned", formatINR(result.simpleInterest, values.currency), formatINR(result.compoundInterest, values.currency)],
    ["Final Amount", formatINR(result.simpleAmount, values.currency), formatINR(result.compoundAmount, values.currency)],
  ];
  const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-Simple-Compound-Interest.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

export default function SimpleCompoundInterestCalculator() {
  const [principal, setPrincipal] = useState("100000");
  const [rate, setRate] = useState("8");
  const [time, setTime] = useState("5");
  const [timeUnit, setTimeUnit] = useState("years");
  const [frequency, setFrequency] = useState("1");
  const [currency, setCurrency] = useState("INR");
  const [calculated, setCalculated] = useState(false);

  const frequencyOptions = [
    { value: "1", label: "Annually" },
    { value: "2", label: "Half-yearly" },
    { value: "4", label: "Quarterly" },
    { value: "12", label: "Monthly" },
  ];
  const frequencyLabel = frequencyOptions.find((item) => item.value === frequency)?.label || "Annually";

  const result = useMemo(() => {
    const p = Number(principal);
    const r = Number(rate);
    const t = Number(time);
    const f = Number(frequency);
    const valid =
      principal.trim() !== "" &&
      rate.trim() !== "" &&
      time.trim() !== "" &&
      Number.isFinite(p) &&
      Number.isFinite(r) &&
      Number.isFinite(t) &&
      p >= 0 &&
      r >= 0 &&
      r <= 100 &&
      t >= 0 &&
      t <= 1200 &&
      [1, 2, 4, 12].includes(f) &&
      ["years", "months", "days"].includes(timeUnit);

    if (!valid) return { valid: false };
    const years = getPeriodInYears(t, timeUnit);
    const simpleInterest = (p * r * years) / 100;
    const simpleAmount = p + simpleInterest;
    const compound = calculateCompound(p, r, years, f);
    return {
      valid: true,
      principal: p,
      years,
      simpleInterest,
      simpleAmount,
      compoundInterest: compound.interest,
      compoundAmount: compound.amount,
      difference: compound.amount - simpleAmount,
    };
  }, [principal, rate, time, timeUnit, frequency]);

  const calculateInterest = () => {
    if (result.valid) setCalculated(true);
  };

  const clearForm = () => {
    setPrincipal("");
    setRate("");
    setTime("");
    setTimeUnit("years");
    setFrequency("1");
    setCalculated(false);
  };

  const resetExample = () => {
    setPrincipal("100000");
    setRate("8");
    setTime("5");
    setTimeUnit("years");
    setFrequency("1");
    setCurrency("INR");
    setCalculated(false);
  };

  const copySummary = async () => {
    if (!result.valid || !calculated) return;
    const summary = [
      "Simple & Compound Interest Comparison",
      `Principal: ${formatINR(result.principal, currency)}`,
      `Annual Interest Rate: ${rate}%`,
      `Time Period: ${time} ${timeUnit}`,
      `Compounding Frequency: ${frequencyLabel}`,
      `Simple Interest: ${formatINR(result.simpleInterest, currency)}`,
      `Simple Interest Final Amount: ${formatINR(result.simpleAmount, currency)}`,
      `Compound Interest: ${formatINR(result.compoundInterest, currency)}`,
      `Compound Interest Final Amount: ${formatINR(result.compoundAmount, currency)}`,
      `Additional Compound Return: ${formatINR(result.difference, currency)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
    } catch (error) {
      console.error("Unable to copy interest summary:", error);
    }
  };

  const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">FINANCE & INVESTMENT TOOL</span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Simple & Compound Interest Calculator</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Compare simple and compound interest to understand how your money can grow over time.</p>
              </div>

              <div className="mb-6">
                <label htmlFor="principal" className="mb-2 block text-sm font-bold text-slate-800">Principal Amount</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">{currency === "INR" ? "₹" : currency === "USD" ? "$" : currency === "EUR" ? "€" : "£"}</span>
                  <input id="principal" type="number" min="0" step="any" value={principal} onChange={(e) => { setPrincipal(e.target.value); setCalculated(false); }} placeholder="Enter principal amount" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="interestRate" className="mb-2 block text-sm font-bold text-slate-800">Annual Interest Rate (%)</label>
                <input id="interestRate" type="number" min="0" max="100" step="any" value={rate} onChange={(e) => { setRate(e.target.value); setCalculated(false); }} placeholder="Example: 8" className={inputClass} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {[4, 6, 8, 10, 12].map((value) => (
                    <button key={value} type="button" onClick={() => { setRate(String(value)); setCalculated(false); }} className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${Number(rate) === value ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}>{value}%</button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="timePeriod" className="mb-2 block text-sm font-bold text-slate-800">Time Period</label>
                <div className="grid grid-cols-[1fr_140px] gap-3">
                  <input id="timePeriod" type="number" min="0" step="any" value={time} onChange={(e) => { setTime(e.target.value); setCalculated(false); }} placeholder="Enter duration" className={inputClass} />
                  <select value={timeUnit} onChange={(e) => { setTimeUnit(e.target.value); setCalculated(false); }} className={inputClass} aria-label="Time unit">
                    <option value="years">Years</option>
                    <option value="months">Months</option>
                    <option value="days">Days</option>
                  </select>
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="frequency" className="mb-2 block text-sm font-bold text-slate-800">Compound Interest Frequency</label>
                <select id="frequency" value={frequency} onChange={(e) => { setFrequency(e.target.value); setCalculated(false); }} className={inputClass}>
                  {frequencyOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <p className="mt-2 text-xs text-slate-500">Choose how often compound interest is added to the balance.</p>
              </div>

              <div className="mb-7">
                <label htmlFor="currency" className="mb-2 block text-sm font-bold text-slate-800">Currency</label>
                <select id="currency" value={currency} onChange={(e) => { setCurrency(e.target.value); setCalculated(false); }} className={inputClass}>
                  <option value="INR">Indian Rupee (₹)</option>
                  <option value="USD">US Dollar ($)</option>
                  <option value="EUR">Euro (€)</option>
                  <option value="GBP">British Pound (£)</option>
                </select>
              </div>

              {!result.valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Enter a non-negative principal, an annual rate from 0% to 100%, and a valid time period.
                </div>
              )}

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800"><strong>Tip:</strong> Compound interest earns interest on previously earned interest. The compounding frequency can affect the final amount.</p>
                </div>
              </div>

              <button type="button" onClick={calculateInterest} disabled={!result.valid} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50">
                <Icons.Calculator size={19} />Calculate Interest
              </button>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button type="button" onClick={clearForm} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"><Icons.RotateCcw className="mr-2 inline" size={15} />Clear Form</button>
                <button type="button" onClick={resetExample} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"><Icons.RefreshCw className="mr-2 inline" size={15} />Reset Example</button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Your Interest Comparison</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{calculated ? "● Calculated" : "● Ready to Calculate"}</span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Compound Interest Final Amount</p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">{calculated && result.valid ? formatINR(result.compoundAmount, currency) : "Compare Interest Growth"}</p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {calculated && result.valid ? `Compound interest earns ${formatINR(result.difference, currency)} more than simple interest in this example.` : "Enter your principal, rate and duration to compare both interest methods."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Simple Interest" value={calculated && result.valid ? formatINR(result.simpleInterest, currency) : "—"} />
                <Stat label="Compound Interest" value={calculated && result.valid ? formatINR(result.compoundInterest, currency) : "—"} />
                <Stat label="Simple Final Amount" value={calculated && result.valid ? formatINR(result.simpleAmount, currency) : "—"} />
                <Stat label="Compound Final Amount" value={calculated && result.valid ? formatINR(result.compoundAmount, currency) : "—"} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Info className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800"><strong>Comparison:</strong> Simple interest stays constant on the original principal. Compound interest grows as interest is added to the balance at each compounding interval.</p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => result.valid && calculated && downloadCsv(result, { principal: result.principal, rate, time, timeUnit, currency, frequencyLabel })} disabled={!calculated || !result.valid} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Icons.Download size={18} />Download Result (CSV)</button>
                <button type="button" onClick={copySummary} disabled={!calculated || !result.valid} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"><Icons.Copy size={18} />Copy Summary</button>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5">
              <h2 className="text-xl font-extrabold text-slate-900">Interest Calculation Breakdown</h2>
              <p className="mt-2 text-sm text-slate-500">Review the interest earned and final amount using both methods.</p>
            </div>
            {calculated && result.valid ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead><tr className="bg-slate-50 text-slate-600"><th className="border-b border-slate-200 px-4 py-4 font-bold">Details</th><th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Simple Interest</th><th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Compound Interest</th></tr></thead>
                  <tbody>
                    {[
                      ["Principal Amount", result.principal, result.principal],
                      ["Interest Earned", result.simpleInterest, result.compoundInterest],
                      ["Final Amount", result.simpleAmount, result.compoundAmount],
                    ].map(([label, simple, compound]) => (
                      <tr key={label} className="hover:bg-slate-50">
                        <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">{label}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right font-semibold text-slate-700">{formatINR(simple, currency)}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right font-semibold text-slate-700">{formatINR(compound, currency)}</td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50"><td className="px-4 py-4 font-extrabold text-slate-900">Additional Compound Return</td><td className="px-4 py-4 text-right font-bold text-slate-700">—</td><td className="px-4 py-4 text-right font-extrabold text-blue-700">{formatINR(result.difference, currency)}</td></tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><Icons.ChartNoAxesCombined size={27} /></span>
                <h3 className="mt-4 font-bold text-slate-800">No interest calculation yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">Enter your principal, interest rate and time period, then click Calculate Interest to view the comparison.</p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Simple & Compound Interest</span></h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Learn how simple and compound interest work, their formulas and how compounding frequency can influence returns.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is Simple Interest?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Simple interest is calculated only on the original principal for the entire period. The interest earned per year remains the same when the principal and rate do not change.</p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">SI = (Principal × Rate × Time) ÷ 100</div>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is Compound Interest?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Compound interest is calculated on the principal and accumulated interest. The balance can grow faster as interest is added at each compounding interval.</p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">A = P × (1 + R / n)<sup>n × t</sup></div>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Simple vs Compound Interest</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Simple interest can be easier to estimate for straightforward borrowing or lending. Compound interest is commonly used to describe the growth of savings and investments where returns are reinvested.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Why Compounding Frequency Matters</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4"><h4 className="font-bold text-slate-900">More Frequent</h4><p className="mt-2 text-sm leading-6 text-slate-600">Interest is added to the balance more often.</p></div>
                  <div className="rounded-xl bg-slate-50 p-4"><h4 className="font-bold text-slate-900">Compare Options</h4><p className="mt-2 text-sm leading-6 text-slate-600">Use the same rate and duration to compare frequencies.</p></div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about simple interest, compound interest and compounding frequency." faqs={interestFaqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}
