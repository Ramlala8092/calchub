import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const taxFaqs = [
  {
    q: "What is the difference between the old and new tax regimes?",
    a: "The new regime has revised slab rates and a higher standard deduction for salaried taxpayers, but allows fewer deductions and exemptions. The old regime has higher slab rates but allows eligible deductions and exemptions.",
  },
  {
    q: "Which financial year does this calculator use?",
    a: "This calculator uses the Indian tax slab structure for FY 2026-27 (Tax Year 2026-27), based on the rates notified for the year. Check official tax guidance before filing your return.",
  },
  {
    q: "What is the standard deduction for salaried individuals?",
    a: "For this estimate, the standard deduction is ₹75,000 under the new regime and ₹50,000 under the old regime. Eligibility and treatment can depend on the applicable rules.",
  },
  {
    q: "What is Section 87A rebate?",
    a: "For eligible resident individuals, Section 87A provides a rebate subject to income and tax conditions. The calculator applies the general rebate limits and marginal relief for the selected regime, excluding special-rate income.",
  },
  {
    q: "Can I claim 80C and 80D deductions in the new regime?",
    a: "Most common deductions such as Section 80C and Section 80D are generally not available under the new regime. They may be available under the old regime if you meet the relevant conditions and limits.",
  },
  {
    q: "Is the result my exact income tax liability?",
    a: "No. This is an estimate for a resident individual using normal slab income. It does not account for every special-rate income, surcharge, capital gains rule, rebate restriction or individual tax adjustment. Consult a tax professional for your exact liability.",
  },
];

const newSlabs = [
  [400000, 0],
  [800000, 5],
  [1200000, 10],
  [1600000, 15],
  [2000000, 20],
  [2400000, 25],
  [Infinity, 30],
];

const oldSlabs = {
  below60: [[250000, 0], [500000, 5], [1000000, 20], [Infinity, 30]],
  senior: [[300000, 0], [500000, 5], [1000000, 20], [Infinity, 30]],
  superSenior: [[500000, 0], [1000000, 20], [Infinity, 30]],
};

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

function slabTax(income, slabs) {
  let tax = 0;
  let lower = 0;
  for (const [upper, rate] of slabs) {
    if (income <= lower) break;
    const taxableInSlab = Math.min(income, upper) - lower;
    tax += taxableInSlab * rate / 100;
    if (income <= upper) break;
    lower = upper;
  }
  return Math.max(0, tax);
}

function applyRebate(tax, taxableIncome, regime) {
  if (regime === "new") {
    if (taxableIncome <= 1200000) return 0;
    if (taxableIncome <= 1270000) {
      const taxAtThreshold = slabTax(1200000, newSlabs);
      return Math.max(0, tax - Math.min(60000, taxAtThreshold + (taxableIncome - 1200000)) );
    }
    return Math.max(0, tax - 60000);
  }
  if (taxableIncome <= 500000) return Math.max(0, tax - Math.min(12500, tax));
  return tax;
}

function calculateRegime(grossIncome, deduction, standardDeduction, slabs, regime) {
  const taxableIncome = Math.max(0, grossIncome - deduction - standardDeduction);
  const taxBeforeRebate = slabTax(taxableIncome, slabs);
  const rebate = applyRebate(taxBeforeRebate, taxableIncome, regime);
  const taxAfterRebate = Math.max(0, taxBeforeRebate - rebate);
  const cess = taxAfterRebate * 0.04;
  return {
    taxableIncome,
    taxBeforeRebate,
    rebate,
    cess,
    totalTax: taxAfterRebate + cess,
    effectiveRate: grossIncome > 0 ? ((taxAfterRebate + cess) / grossIncome) * 100 : 0,
  };
}

function downloadCsv(result, grossIncome, oldDeduction, ageGroup) {
  const rows = [
    ["Metric", "Old Regime", "New Regime"],
    ["Gross Annual Income", formatINR(grossIncome), formatINR(grossIncome)],
    ["Deductions Entered", formatINR(oldDeduction), "Not applied"],
    ["Standard Deduction", formatINR(50000), formatINR(75000)],
    ["Taxable Income", formatINR(result.old.taxableIncome), formatINR(result.new.taxableIncome)],
    ["Tax Before Rebate", formatINR(result.old.taxBeforeRebate), formatINR(result.new.taxBeforeRebate)],
    ["Rebate", formatINR(result.old.rebate), formatINR(result.new.rebate)],
    ["Health & Education Cess (4%)", formatINR(result.old.cess), formatINR(result.new.cess)],
    ["Estimated Total Tax", formatINR(result.old.totalTax), formatINR(result.new.totalTax)],
    ["Age Group", ageGroup],
  ];
  const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-Income-Tax-Comparison.csv";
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

export default function IncomeTaxCalculator() {
  const [grossIncome, setGrossIncome] = useState("1200000");
  const [oldDeduction, setOldDeduction] = useState("150000");
  const [ageGroup, setAgeGroup] = useState("below60");
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => {
    const gross = Number(grossIncome);
    const deductions = Number(oldDeduction);
    const valid =
      grossIncome.trim() !== "" &&
      oldDeduction.trim() !== "" &&
      Number.isFinite(gross) &&
      Number.isFinite(deductions) &&
      gross >= 0 &&
      deductions >= 0 &&
      deductions <= gross &&
      Object.prototype.hasOwnProperty.call(oldSlabs, ageGroup);

    if (!valid) return { valid: false };

    const old = calculateRegime(gross, deductions, 50000, oldSlabs[ageGroup], "old");
    const newer = calculateRegime(gross, 0, 75000, newSlabs, "new");
    return {
      valid: true,
      gross,
      deductions,
      old,
      new: newer,
      saving: Math.abs(old.totalTax - newer.totalTax),
      better: old.totalTax <= newer.totalTax ? "old" : "new",
    };
  }, [grossIncome, oldDeduction, ageGroup]);

  const calculateTax = () => {
    if (result.valid) setCalculated(true);
  };

  const clearForm = () => {
    setGrossIncome("");
    setOldDeduction("0");
    setAgeGroup("below60");
    setCalculated(false);
  };

  const resetExample = () => {
    setGrossIncome("1200000");
    setOldDeduction("150000");
    setAgeGroup("below60");
    setCalculated(false);
  };

  const copySummary = async () => {
    if (!result.valid || !calculated) return;
    const summary = [
      "Income Tax Comparison — FY 2026-27",
      `Gross Annual Income: ${formatINR(result.gross)}`,
      `Old Regime Taxable Income: ${formatINR(result.old.taxableIncome)}`,
      `Old Regime Estimated Tax: ${formatINR(result.old.totalTax)}`,
      `New Regime Taxable Income: ${formatINR(result.new.taxableIncome)}`,
      `New Regime Estimated Tax: ${formatINR(result.new.totalTax)}`,
      `Lower Estimated Tax: ${result.better === "old" ? "Old Regime" : "New Regime"}`,
      `Difference: ${formatINR(result.saving)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
    } catch (error) {
      console.error("Unable to copy income tax summary:", error);
    }
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  FINANCE & TAX TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Income Tax Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Compare estimated income tax under the old and new tax
                  regimes for FY 2026-27.
                </p>
              </div>

              <div className="mb-6">
                <label htmlFor="grossIncome" className="mb-2 block text-sm font-bold text-slate-800">
                  Gross Annual Income
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input
                    id="grossIncome"
                    type="number"
                    min="0"
                    step="any"
                    value={grossIncome}
                    onChange={(e) => { setGrossIncome(e.target.value); setCalculated(false); }}
                    placeholder="Enter annual income"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">Enter your total annual salary / income before standard deduction.</p>
              </div>

              <div className="mb-6">
                <label htmlFor="oldDeduction" className="mb-2 block text-sm font-bold text-slate-800">
                  Old Regime Deductions & Exemptions
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input
                    id="oldDeduction"
                    type="number"
                    min="0"
                    step="any"
                    value={oldDeduction}
                    onChange={(e) => { setOldDeduction(e.target.value); setCalculated(false); }}
                    placeholder="Example: 150000"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Enter eligible deductions such as 80C, 80D and applicable exemptions. Do not include the standard deduction here.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[0, 50000, 100000, 150000, 200000, 250000].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => { setOldDeduction(String(value)); setCalculated(false); }}
                      className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${Number(oldDeduction) === value ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}
                    >
                      {value === 0 ? "₹0" : `₹${(value / 1000).toLocaleString("en-IN")}k`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-7">
                <label htmlFor="ageGroup" className="mb-2 block text-sm font-bold text-slate-800">
                  Age Group (for Old Regime)
                </label>
                <select
                  id="ageGroup"
                  value={ageGroup}
                  onChange={(e) => { setAgeGroup(e.target.value); setCalculated(false); }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="below60">Below 60 years</option>
                  <option value="senior">Senior Citizen (60–79 years)</option>
                  <option value="superSenior">Super Senior Citizen (80+ years)</option>
                </select>
                <p className="mt-2 text-xs text-slate-500">Age-based basic exemption limits apply to resident individuals under the old regime.</p>
              </div>

              {!result.valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Enter a valid non-negative annual income and eligible old-regime deductions that do not exceed your income.
                </div>
              )}

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> The old regime may be beneficial if
                    you claim substantial eligible deductions. The new regime
                    generally has lower slab rates and fewer deductions.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={calculateTax}
                disabled={!result.valid}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icons.Calculator size={19} />
                Compare Tax Regimes
              </button>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={clearForm}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <Icons.RotateCcw className="mr-2 inline" size={15} />
                  Clear Form
                </button>
                <button
                  type="button"
                  onClick={resetExample}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <Icons.RefreshCw className="mr-2 inline" size={15} />
                  Reset Example
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Your Tax Comparison</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {calculated ? "● Compared" : "● Ready to Compare"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Lower Estimated Tax</p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">
                  {calculated && result.valid ? formatINR(Math.min(result.old.totalTax, result.new.totalTax)) : "Compare Your Tax"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {calculated && result.valid
                    ? `${result.better === "old" ? "Old" : "New"} regime has the lower estimated tax by ${formatINR(result.saving)}.`
                    : "Enter your income and deductions to compare both tax regimes."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Old Regime Tax" value={calculated && result.valid ? formatINR(result.old.totalTax) : "—"} />
                <Stat label="New Regime Tax" value={calculated && result.valid ? formatINR(result.new.totalTax) : "—"} />
                <Stat label="Old Taxable Income" value={calculated && result.valid ? formatINR(result.old.taxableIncome) : "—"} />
                <Stat label="New Taxable Income" value={calculated && result.valid ? formatINR(result.new.taxableIncome) : "—"} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Info className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Included:</strong> Standard deduction, normal
                    slab tax, eligible 87A rebate / marginal relief estimate
                    and 4% Health & Education Cess. Surcharge and special-rate
                    income are not included.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => result.valid && calculated && downloadCsv(result, result.gross, result.deductions, ageGroup)}
                  disabled={!calculated || !result.valid}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Icons.Download size={18} />
                  Download Result (CSV)
                </button>
                <button
                  type="button"
                  onClick={copySummary}
                  disabled={!calculated || !result.valid}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Icons.Copy size={18} />
                  Copy Summary
                </button>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5">
              <h2 className="text-xl font-extrabold text-slate-900">Tax Calculation Breakdown</h2>
              <p className="mt-2 text-sm text-slate-500">
                Compare taxable income, rebate, cess and estimated tax under both regimes.
              </p>
            </div>
            {calculated && result.valid ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Details</th>
                      <th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Old Regime</th>
                      <th className="border-b border-slate-200 px-4 py-4 text-right font-bold">New Regime</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Gross Annual Income", result.gross, result.gross],
                      ["Eligible Deductions Entered", result.deductions, 0],
                      ["Standard Deduction", 50000, 75000],
                      ["Taxable Income", result.old.taxableIncome, result.new.taxableIncome],
                      ["Tax Before Rebate", result.old.taxBeforeRebate, result.new.taxBeforeRebate],
                      ["Section 87A Rebate / Relief", result.old.rebate, result.new.rebate],
                      ["Health & Education Cess (4%)", result.old.cess, result.new.cess],
                    ].map(([label, oldValue, newValue]) => (
                      <tr key={label} className="hover:bg-slate-50">
                        <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">{label}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right font-semibold text-slate-700">{formatINR(oldValue)}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right font-semibold text-slate-700">{formatINR(newValue)}</td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50">
                      <td className="px-4 py-4 font-extrabold text-slate-900">Estimated Total Tax</td>
                      <td className="px-4 py-4 text-right font-extrabold text-blue-700">{formatINR(result.old.totalTax)}</td>
                      <td className="px-4 py-4 text-right font-extrabold text-blue-700">{formatINR(result.new.totalTax)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.ReceiptText size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No tax comparison yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter your annual income and old-regime deductions, then
                  click Compare Tax Regimes to view the detailed breakdown.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Income Tax</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Understand India's old and new tax regimes, standard
                deductions, tax slabs and the factors that affect your tax estimate.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Old Tax Regime</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The old regime allows eligible deductions and exemptions
                  such as certain investments, insurance premiums and housing
                  allowances, subject to the applicable provisions and limits.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">New Tax Regime</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The new regime uses revised slab rates and generally offers
                  fewer deductions. It is the default regime, though eligible
                  taxpayers may choose the old regime subject to the rules.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Standard Deduction</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  A standard deduction reduces eligible salary income before
                  calculating taxable income. This calculator uses ₹50,000
                  for the old regime and ₹75,000 for the new regime.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Compare Before Choosing</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">List Deductions</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Add only deductions and exemptions you are eligible to claim.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Check Tax Rules</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Review the latest official rules, especially for special income and surcharge.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about income tax slabs, deductions and old versus new tax regimes."
            faqs={taxFaqs}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
