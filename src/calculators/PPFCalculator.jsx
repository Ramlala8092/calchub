import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const ppfFaqs = [
  {
    q: "What is a PPF calculator?",
    a: "A PPF calculator estimates the maturity value of a Public Provident Fund account using your monthly contribution, annual interest rate and investment period.",
  },
  {
    q: "What is the current PPF interest rate?",
    a: "The default rate in this calculator is 7.1% per year, the rate announced for the October–December 2026 quarter. The Government reviews small-savings rates periodically, so check the latest notification before investing.",
  },
  {
    q: "What is the minimum and maximum PPF investment?",
    a: "A PPF account generally requires at least ₹500 in a financial year. The maximum deposit permitted for an individual account is ₹1.5 lakh per financial year. This calculator checks the annualized value of your monthly contribution against that limit.",
  },
  {
    q: "What is the maturity period of PPF?",
    a: "The standard PPF account matures after 15 years, calculated from the end of the financial year in which the account was opened. After maturity, eligible extensions are generally available in blocks of five years.",
  },
  {
    q: "How is PPF interest calculated?",
    a: "PPF interest is calculated monthly on the lowest balance between the close of the fifth day and the end of the month, and is credited to the account annually. This calculator assumes each monthly deposit is made on or before the fifth day.",
  },
  {
    q: "Are PPF returns tax-free?",
    a: "PPF is commonly described as an exempt-exempt-exempt (EEE) investment under applicable tax rules. Tax treatment can depend on the law and the taxpayer's circumstances, so confirm current rules before making a tax decision.",
  },
];

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function calculatePPF(monthlyContribution, annualRate, years) {
  const monthlyRate = annualRate / 1200;
  let balance = 0;
  let totalInvested = 0;
  let totalInterest = 0;
  const yearlyBreakdown = [];

  for (let year = 1; year <= years; year += 1) {
    const openingBalance = balance;
    let interestForYear = 0;

    for (let month = 1; month <= 12; month += 1) {
      // Assumes each monthly contribution is deposited on or before the 5th.
      balance += monthlyContribution;
      totalInvested += monthlyContribution;
      const monthlyInterest = balance * monthlyRate;
      interestForYear += monthlyInterest;
    }

    balance += interestForYear;
    totalInterest += interestForYear;
    yearlyBreakdown.push({
      year,
      openingBalance,
      contribution: monthlyContribution * 12,
      interest: interestForYear,
      closingBalance: balance,
    });
  }

  return { maturityValue: balance, totalInvested, totalInterest, yearlyBreakdown };
}

function downloadCsv(result, monthlyContribution, annualRate, years) {
  const rows = [
    ["Metric", "Value"],
    ["Monthly Contribution", formatINR(monthlyContribution)],
    ["Annual Investment", formatINR(monthlyContribution * 12)],
    ["Annual Interest Rate", `${annualRate}%`],
    ["Investment Period", `${years} years`],
    ["Total Investment", formatINR(result.totalInvested)],
    ["Estimated Interest Earned", formatINR(result.totalInterest)],
    ["Estimated Maturity Value", formatINR(result.maturityValue)],
  ];
  const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-PPF-Calculation.csv";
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

export default function PPFCalculator() {
  const [monthlyContribution, setMonthlyContribution] = useState("5000");
  const [interestRate, setInterestRate] = useState("7.1");
  const [years, setYears] = useState("15");
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => {
    const contribution = Number(monthlyContribution);
    const rate = Number(interestRate);
    const period = Number(years);
    const annualInvestment = contribution * 12;
    const valid =
      monthlyContribution.trim() !== "" &&
      interestRate.trim() !== "" &&
      years.trim() !== "" &&
      Number.isFinite(contribution) &&
      Number.isFinite(rate) &&
      Number.isInteger(period) &&
      contribution >= 0 &&
      contribution <= 12500 &&
      rate >= 0 &&
      rate <= 15 &&
      period >= 15 &&
      period <= 50 &&
      period % 5 === 0 &&
      annualInvestment <= 150000;

    if (!valid) return { valid: false, annualInvestment };
    return {
      valid: true,
      annualInvestment,
      ...calculatePPF(contribution, rate, period),
    };
  }, [monthlyContribution, interestRate, years]);

  const calculate = () => {
    if (result.valid) setCalculated(true);
  };

  const clearForm = () => {
    setMonthlyContribution("");
    setInterestRate("7.1");
    setYears("15");
    setCalculated(false);
  };

  const resetExample = () => {
    setMonthlyContribution("5000");
    setInterestRate("7.1");
    setYears("15");
    setCalculated(false);
  };

  const copySummary = async () => {
    if (!result.valid || !calculated) return;
    const summary = [
      "PPF Calculation",
      `Monthly Contribution: ${formatINR(Number(monthlyContribution))}`,
      `Annual Investment: ${formatINR(result.annualInvestment)}`,
      `Annual Interest Rate: ${interestRate}%`,
      `Investment Period: ${years} years`,
      `Total Investment: ${formatINR(result.totalInvested)}`,
      `Estimated Interest: ${formatINR(result.totalInterest)}`,
      `Estimated Maturity Value: ${formatINR(result.maturityValue)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
    } catch (error) {
      console.error("Unable to copy PPF summary:", error);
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
                {/* <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">FINANCE & INVESTMENT TOOL</span> */}
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">PPF Calculator</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Estimate your Public Provident Fund maturity amount and long-term investment returns.</p>
              </div>

              <div className="mb-6">
                <label htmlFor="monthlyContribution" className="mb-2 block text-sm font-bold text-slate-800">Monthly Investment</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input id="monthlyContribution" type="number" min="0" max="12500" step="any" value={monthlyContribution} onChange={(e) => { setMonthlyContribution(e.target.value); setCalculated(false); }} placeholder="Enter monthly investment" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                </div>
                <p className="mt-2 text-xs text-slate-500">Maximum monthly amount in this calculator: ₹12,500 (₹1.5 lakh per financial year).</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[500, 1000, 2000, 5000, 10000, 12500].map((amount) => (
                    <button key={amount} type="button" onClick={() => { setMonthlyContribution(String(amount)); setCalculated(false); }} className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${Number(monthlyContribution) === amount ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}>{formatINR(amount).replace(".00", "")}</button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="ppfRate" className="mb-2 block text-sm font-bold text-slate-800">Annual Interest Rate (%)</label>
                <input id="ppfRate" type="number" min="0" max="15" step="any" value={interestRate} onChange={(e) => { setInterestRate(e.target.value); setCalculated(false); }} placeholder="Example: 7.1" className={inputClass} />
                <p className="mt-2 text-xs text-slate-500">Default rate: 7.1% per annum for October–December 2026. You can edit it if the rate changes.</p>
              </div>

              <div className="mb-7">
                <label htmlFor="ppfYears" className="mb-2 block text-sm font-bold text-slate-800">Investment Period</label>
                <select id="ppfYears" value={years} onChange={(e) => { setYears(e.target.value); setCalculated(false); }} className={inputClass}>
                  {[15, 20, 25, 30, 35, 40, 45, 50].map((value) => <option key={value} value={value}>{value} Years</option>)}
                </select>
                <p className="mt-2 text-xs text-slate-500">PPF has a 15-year initial term. Further eligible extensions are generally in 5-year blocks.</p>
              </div>

              {!result.valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Enter a monthly contribution from ₹0 to ₹12,500, a rate from 0% to 15%, and a period of 15–50 years in 5-year blocks.
                </div>
              )}

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800"><strong>Tip:</strong> PPF interest is calculated monthly on the eligible lowest balance and credited annually. This estimate assumes each monthly deposit is made on or before the 5th.</p>
                </div>
              </div>

              <button type="button" onClick={calculate} disabled={!result.valid} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50">
                <Icons.Calculator size={19} />Calculate PPF Returns
              </button>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button type="button" onClick={clearForm} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"><Icons.RotateCcw className="mr-2 inline" size={15} />Clear Form</button>
                <button type="button" onClick={resetExample} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"><Icons.RefreshCw className="mr-2 inline" size={15} />Reset Example</button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Your PPF Overview</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{calculated ? "● Calculated" : "● Ready to Calculate"}</span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Estimated Maturity Value</p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">{calculated && result.valid ? formatINR(result.maturityValue) : "Calculate Your PPF Returns"}</p>
                <p className="mt-3 text-sm leading-6 text-blue-100">{calculated && result.valid ? `After ${years} years, your estimated PPF balance may grow to ${formatINR(result.maturityValue)}.` : "Enter your monthly contribution, interest rate and period to estimate your PPF maturity value."}</p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Total Investment" value={calculated && result.valid ? formatINR(result.totalInvested) : "—"} />
                <Stat label="Interest Earned" value={calculated && result.valid ? formatINR(result.totalInterest) : "—"} />
                <Stat label="Monthly Investment" value={calculated && result.valid ? formatINR(Number(monthlyContribution)) : "—"} />
                <Stat label="Annual Investment" value={calculated && result.valid ? formatINR(result.annualInvestment) : "—"} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Info className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800"><strong>PPF contribution limit:</strong> The annual investment entered here must not exceed ₹1,50,000. The actual PPF interest rate is subject to quarterly Government review.</p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => result.valid && calculated && downloadCsv(result, Number(monthlyContribution), Number(interestRate), Number(years))} disabled={!calculated || !result.valid} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Icons.Download size={18} />Download Result (CSV)</button>
                <button type="button" onClick={copySummary} disabled={!calculated || !result.valid} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"><Icons.Copy size={18} />Copy Summary</button>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5"><h2 className="text-xl font-extrabold text-slate-900">Year-wise PPF Growth</h2><p className="mt-2 text-sm text-slate-500">See how your contributions and interest may build your PPF balance each year.</p></div>
            {calculated && result.valid ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] border-collapse text-left text-sm">
                  <thead><tr className="bg-slate-50 text-slate-600"><th className="border-b border-slate-200 px-4 py-4 font-bold">Year</th><th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Opening Balance</th><th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Contribution</th><th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Interest</th><th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Closing Balance</th></tr></thead>
                  <tbody>
                    {result.yearlyBreakdown.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-50">
                        <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">{row.year}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right text-slate-600">{formatINR(row.openingBalance)}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right text-slate-600">{formatINR(row.contribution)}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right text-emerald-600">{formatINR(row.interest)}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatINR(row.closingBalance)}</td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50"><td colSpan="2" className="px-4 py-4 font-extrabold text-slate-900">Total at Maturity</td><td className="px-4 py-4 text-right font-bold text-slate-700">{formatINR(result.totalInvested)}</td><td className="px-4 py-4 text-right font-bold text-emerald-700">{formatINR(result.totalInterest)}</td><td className="px-4 py-4 text-right font-extrabold text-blue-700">{formatINR(result.maturityValue)}</td></tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><Icons.PiggyBank size={27} /></span>
                <h3 className="mt-4 font-bold text-slate-800">No PPF calculation yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">Enter your monthly contribution and investment period, then click Calculate PPF Returns to view the year-wise growth.</p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About PPF</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Understand the Public Provident Fund, its interest calculation, contribution limits and long-term maturity benefits.</p></div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">What Is Public Provident Fund?</h3><p className="mt-3 text-sm leading-7 text-slate-600">PPF is a Government-backed long-term savings scheme designed to encourage disciplined savings. It has a 15-year initial maturity period and offers interest at a rate notified by the Government.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">How PPF Interest Works</h3><p className="mt-3 text-sm leading-7 text-slate-600">Interest is calculated monthly on the lowest balance between the fifth day and the last day of each month, then credited annually. Depositing by the fifth can help the contribution qualify for that month's interest calculation.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">PPF Investment Limits</h3><p className="mt-3 text-sm leading-7 text-slate-600">An individual can generally deposit a minimum of ₹500 and a maximum of ₹1.5 lakh in a financial year in a PPF account. This calculator limits monthly contributions to ₹12,500 to stay within the annual ceiling.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Plan Your PPF Contributions</h3><div className="mt-4 grid gap-4 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><h4 className="font-bold text-slate-900">Be Consistent</h4><p className="mt-2 text-sm leading-6 text-slate-600">Regular deposits can help build a disciplined long-term savings habit.</p></div><div className="rounded-xl bg-slate-50 p-4"><h4 className="font-bold text-slate-900">Review the Rate</h4><p className="mt-2 text-sm leading-6 text-slate-600">Check the latest Government-notified rate when planning your returns.</p></div></div></article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about PPF investment, interest rates, maturity and contributions." faqs={ppfFaqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}
