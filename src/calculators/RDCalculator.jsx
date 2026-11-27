import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const rdFaqs = [
  {
    q: "What is a Recurring Deposit (RD)?",
    a: "A Recurring Deposit is a savings product where you deposit a fixed amount at regular intervals, usually every month, for a chosen tenure. Interest is earned on the deposits according to the bank or post office scheme rules.",
  },
  {
    q: "How is RD interest calculated?",
    a: "Many bank RDs use quarterly compounding. This calculator estimates returns by applying an equivalent monthly growth rate derived from the entered annual rate and quarterly compounding, assuming each instalment is deposited at the beginning of its month.",
  },
  {
    q: "What interest rate should I enter?",
    a: "RD rates vary by bank, post office scheme, tenure and customer category. Enter the rate offered by your bank or financial institution. The default 6.5% is only an editable example, not a live rate quote.",
  },
  {
    q: "Can I change my monthly RD instalment?",
    a: "A regular RD generally requires a fixed instalment amount throughout its tenure. Rules for missed instalments, penalties and premature closure vary by provider. Check your RD account terms.",
  },
  {
    q: "What happens if I miss an RD instalment?",
    a: "A provider may charge a penalty or apply specific rules for delayed or missed instalments. The exact treatment depends on the bank or post office scheme, and is not included in this estimate.",
  },
  {
    q: "Is RD interest taxable?",
    a: "RD interest is generally taxable according to the applicable income-tax rules. Tax deduction at source may also apply when the relevant conditions and thresholds are met. This calculator shows pre-tax returns.",
  },
];

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

// Estimates quarterly-compounded RD growth using monthly deposits made
// at the beginning of each month and an equivalent monthly rate.
function calculateRD(monthlyDeposit, annualRate, months) {
  const monthlyRate = Math.pow(1 + annualRate / 400, 1 / 3) - 1;
  let balance = 0;
  let totalInvested = 0;
  const yearlyBreakdown = [];

  for (let month = 1; month <= months; month += 1) {
    balance += monthlyDeposit;
    totalInvested += monthlyDeposit;
    balance *= 1 + monthlyRate;

    if (month % 12 === 0 || month === months) {
      yearlyBreakdown.push({
        year: Math.ceil(month / 12),
        monthsCompleted: month,
        invested: totalInvested,
        interest: balance - totalInvested,
        closingBalance: balance,
      });
    }
  }

  return {
    maturityValue: balance,
    totalInvested,
    totalInterest: balance - totalInvested,
    yearlyBreakdown,
  };
}

function downloadCsv(result, monthlyDeposit, annualRate, months) {
  const rows = [
    ["Metric", "Value"],
    ["Monthly RD Instalment", formatINR(monthlyDeposit)],
    ["Annual Interest Rate", `${annualRate}%`],
    ["Investment Tenure", `${months} months`],
    ["Total Instalments", months],
    ["Total Investment", formatINR(result.totalInvested)],
    ["Estimated Interest Earned", formatINR(result.totalInterest)],
    ["Estimated Maturity Value", formatINR(result.maturityValue)],
  ];
  const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-RD-Calculation.csv";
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

export default function RDCalculator() {
  const [monthlyDeposit, setMonthlyDeposit] = useState("5000");
  const [interestRate, setInterestRate] = useState("6.5");
  const [tenure, setTenure] = useState("5");
  const [tenureUnit, setTenureUnit] = useState("years");
  const [calculated, setCalculated] = useState(false);

  const months = Number(tenure) * (tenureUnit === "years" ? 12 : 1);

  const result = useMemo(() => {
    const deposit = Number(monthlyDeposit);
    const rate = Number(interestRate);
    const period = Number(tenure);
    const monthCount = period * (tenureUnit === "years" ? 12 : 1);
    const valid =
      monthlyDeposit.trim() !== "" &&
      interestRate.trim() !== "" &&
      tenure.trim() !== "" &&
      Number.isFinite(deposit) &&
      Number.isFinite(rate) &&
      Number.isInteger(period) &&
      deposit >= 0 &&
      rate >= 0 &&
      rate <= 20 &&
      period >= 6 &&
      period <= (tenureUnit === "years" ? 10 : 120) &&
      monthCount >= 6 &&
      monthCount <= 120 &&
      ["years", "months"].includes(tenureUnit);

    if (!valid) return { valid: false };
    return {
      valid: true,
      ...calculateRD(deposit, rate, monthCount),
    };
  }, [monthlyDeposit, interestRate, tenure, tenureUnit]);

  const calculate = () => {
    if (result.valid) setCalculated(true);
  };

  const clearForm = () => {
    setMonthlyDeposit("");
    setInterestRate("6.5");
    setTenure("5");
    setTenureUnit("years");
    setCalculated(false);
  };

  const resetExample = () => {
    setMonthlyDeposit("5000");
    setInterestRate("6.5");
    setTenure("5");
    setTenureUnit("years");
    setCalculated(false);
  };

  const copySummary = async () => {
    if (!result.valid || !calculated) return;
    const summary = [
      "RD Calculator Estimate",
      `Monthly Instalment: ${formatINR(Number(monthlyDeposit))}`,
      `Annual Interest Rate: ${interestRate}%`,
      `Tenure: ${tenure} ${tenureUnit}`,
      `Total Investment: ${formatINR(result.totalInvested)}`,
      `Estimated Interest: ${formatINR(result.totalInterest)}`,
      `Estimated Maturity Value: ${formatINR(result.maturityValue)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
    } catch (error) {
      console.error("Unable to copy RD summary:", error);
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
                {/* <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">FINANCE & SAVINGS TOOL</span> */}
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">RD Calculator</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Estimate your Recurring Deposit maturity amount, total investment and interest earned.</p>
              </div>

              <div className="mb-6">
                <label htmlFor="monthlyDeposit" className="mb-2 block text-sm font-bold text-slate-800">Monthly Deposit Amount</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input id="monthlyDeposit" type="number" min="0" step="any" value={monthlyDeposit} onChange={(e) => { setMonthlyDeposit(e.target.value); setCalculated(false); }} placeholder="Enter monthly deposit" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[500, 1000, 2000, 5000, 10000].map((amount) => (
                    <button key={amount} type="button" onClick={() => { setMonthlyDeposit(String(amount)); setCalculated(false); }} className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${Number(monthlyDeposit) === amount ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}>{formatINR(amount).replace(".00", "")}</button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="rdRate" className="mb-2 block text-sm font-bold text-slate-800">Annual Interest Rate (%)</label>
                <input id="rdRate" type="number" min="0" max="20" step="any" value={interestRate} onChange={(e) => { setInterestRate(e.target.value); setCalculated(false); }} placeholder="Example: 6.5" className={inputClass} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {[5.5, 6, 6.5, 7, 7.5, 8].map((rate) => (
                    <button key={rate} type="button" onClick={() => { setInterestRate(String(rate)); setCalculated(false); }} className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${Number(interestRate) === rate ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}>{rate}%</button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-slate-500">Enter the RD rate offered by your bank or post office. The default 6.5% is an example only.</p>
              </div>

              <div className="mb-7">
                <label htmlFor="rdTenure" className="mb-2 block text-sm font-bold text-slate-800">Investment Tenure</label>
                <div className="grid grid-cols-[1fr_140px] gap-3">
                  <input id="rdTenure" type="number" min="6" max={tenureUnit === "years" ? 10 : 120} step="1" value={tenure} onChange={(e) => { setTenure(e.target.value); setCalculated(false); }} placeholder="Enter tenure" className={inputClass} />
                  <select value={tenureUnit} onChange={(e) => { setTenureUnit(e.target.value); setCalculated(false); }} className={inputClass} aria-label="Tenure unit">
                    <option value="years">Years</option>
                    <option value="months">Months</option>
                  </select>
                </div>
                <p className="mt-2 text-xs text-slate-500">Choose a tenure from 6 months up to 10 years.</p>
              </div>

              {!result.valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Enter a non-negative monthly deposit, an annual rate from 0% to 20%, and a whole-number tenure between 6 and 120 months.
                </div>
              )}

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800"><strong>Tip:</strong> RD interest rates and missed-instalment rules vary by provider. Enter the rate and terms quoted for your own RD account.</p>
                </div>
              </div>

              <button type="button" onClick={calculate} disabled={!result.valid} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50">
                <Icons.Calculator size={19} />Calculate RD Returns
              </button>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button type="button" onClick={clearForm} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"><Icons.RotateCcw className="mr-2 inline" size={15} />Clear Form</button>
                <button type="button" onClick={resetExample} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"><Icons.RefreshCw className="mr-2 inline" size={15} />Reset Example</button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Your RD Overview</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{calculated ? "● Calculated" : "● Ready to Calculate"}</span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Estimated Maturity Value</p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">{calculated && result.valid ? formatINR(result.maturityValue) : "Calculate Your RD Returns"}</p>
                <p className="mt-3 text-sm leading-6 text-blue-100">{calculated && result.valid ? `Your estimated RD balance after ${months} monthly instalments.` : "Enter your monthly deposit, interest rate and tenure to estimate your RD maturity amount."}</p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Total Investment" value={calculated && result.valid ? formatINR(result.totalInvested) : "—"} />
                <Stat label="Interest Earned" value={calculated && result.valid ? formatINR(result.totalInterest) : "—"} />
                <Stat label="Monthly Instalment" value={calculated && result.valid ? formatINR(Number(monthlyDeposit)) : "—"} />
                <Stat label="Total Instalments" value={calculated && result.valid ? String(months) : "—"} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Info className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800"><strong>Calculation note:</strong> This estimate assumes monthly instalments are deposited at the beginning of each month and uses an equivalent monthly rate for quarterly compounding. Actual bank calculations may differ slightly.</p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => result.valid && calculated && downloadCsv(result, Number(monthlyDeposit), Number(interestRate), months)} disabled={!calculated || !result.valid} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Icons.Download size={18} />Download Result (CSV)</button>
                <button type="button" onClick={copySummary} disabled={!calculated || !result.valid} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"><Icons.Copy size={18} />Copy Summary</button>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5"><h2 className="text-xl font-extrabold text-slate-900">Year-wise RD Growth</h2><p className="mt-2 text-sm text-slate-500">Track your total deposits, estimated interest and closing balance over the RD tenure.</p></div>
            {calculated && result.valid ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead><tr className="bg-slate-50 text-slate-600"><th className="border-b border-slate-200 px-4 py-4 font-bold">Year</th><th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Months Completed</th><th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Total Deposited</th><th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Interest Earned</th><th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Closing Balance</th></tr></thead>
                  <tbody>
                    {result.yearlyBreakdown.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-50">
                        <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">{row.year}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right text-slate-600">{row.monthsCompleted}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right text-slate-600">{formatINR(row.invested)}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right text-emerald-600">{formatINR(row.interest)}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatINR(row.closingBalance)}</td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50"><td colSpan="2" className="px-4 py-4 font-extrabold text-slate-900">At Maturity</td><td className="px-4 py-4 text-right font-bold text-slate-700">{formatINR(result.totalInvested)}</td><td className="px-4 py-4 text-right font-bold text-emerald-700">{formatINR(result.totalInterest)}</td><td className="px-4 py-4 text-right font-extrabold text-blue-700">{formatINR(result.maturityValue)}</td></tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><Icons.CalendarDays size={27} /></span>
                <h3 className="mt-4 font-bold text-slate-800">No RD calculation yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">Enter your monthly instalment and tenure, then click Calculate RD Returns to view the year-wise growth.</p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Recurring Deposits</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Learn how recurring deposits work, how interest is estimated and what to consider before choosing an RD account.</p></div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">What Is a Recurring Deposit?</h3><p className="mt-3 text-sm leading-7 text-slate-600">A recurring deposit helps you save a fixed amount every month for a selected period. It can be useful for building a savings habit while earning interest on instalments over time.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">How RD Maturity Is Estimated</h3><p className="mt-3 text-sm leading-7 text-slate-600">The maturity value combines all monthly instalments and the interest earned on them. Many providers compound RD interest quarterly, but exact methods and deposit timing can vary.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">RD Tenure and Instalments</h3><p className="mt-3 text-sm leading-7 text-slate-600">RD tenures and minimum instalments depend on the provider. Choose an instalment amount that fits your monthly budget and review the account's rules for late payments or early closure.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Before Opening an RD</h3><div className="mt-4 grid gap-4 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><h4 className="font-bold text-slate-900">Compare Rates</h4><p className="mt-2 text-sm leading-6 text-slate-600">Check the rate for your selected tenure and customer category.</p></div><div className="rounded-xl bg-slate-50 p-4"><h4 className="font-bold text-slate-900">Check Conditions</h4><p className="mt-2 text-sm leading-6 text-slate-600">Review penalties, premature closure rules and tax treatment.</p></div></div></article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about RD interest, monthly instalments, tenure and maturity value." faqs={rdFaqs} />
        </div>
      </main>
      <Footer />
    </>
  );
}
