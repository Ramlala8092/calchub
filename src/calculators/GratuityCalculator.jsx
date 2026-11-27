import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const gratuityFaqs = [
  {
    q: "What is a gratuity calculator?",
    a: "A gratuity calculator estimates the gratuity amount an employee may receive based on their last drawn eligible salary and completed years of service.",
  },
  {
    q: "How is gratuity calculated in India?",
    a: "For employees covered by the Payment of Gratuity Act and paid monthly, the commonly used formula is: (Last drawn eligible monthly salary × 15 × completed years of service) ÷ 26.",
  },
  {
    q: "Which salary components are used for gratuity?",
    a: "For the standard calculation under the Payment of Gratuity Act, the salary generally includes Basic Salary and Dearness Allowance (DA), where applicable. It does not simply use the full take-home salary.",
  },
  {
    q: "Is five years of service required to receive gratuity?",
    a: "Generally, five years of continuous service is required under the Payment of Gratuity Act, subject to legal exceptions such as death or disablement. Check the rules applicable to your employment.",
  },
  {
    q: "How are additional months of service counted?",
    a: "For the standard statutory formula, a part of a year exceeding six months is generally counted as a full year. This calculator applies that common rounding approach.",
  },
  {
    q: "Is the calculated gratuity amount guaranteed?",
    a: "No. This is an estimate using the standard formula and the values entered. Actual entitlement can depend on applicable law, employment terms, salary records and the circumstances of separation.",
  },
];

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function downloadCsv(result, basicSalary, da, years, months) {
  const rows = [
    ["Metric", "Value"],
    ["Basic Salary", formatINR(basicSalary)],
    ["Dearness Allowance", formatINR(da)],
    ["Last Drawn Eligible Salary", formatINR(result.monthlySalary)],
    ["Entered Service Period", `${years} years ${months} months`],
    ["Service Years Used", result.serviceYears],
    ["Estimated Gratuity", formatINR(result.gratuity)],
    ["Formula", "(Last drawn eligible salary × 15 × service years) ÷ 26"],
  ];

  const csv = rows
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-Gratuity-Calculation.csv";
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

export default function GratuityCalculator() {
  const [basicSalary, setBasicSalary] = useState("30000");
  const [da, setDa] = useState("5000");
  const [years, setYears] = useState("6");
  const [months, setMonths] = useState("0");
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => {
    const basic = Number(basicSalary);
    const dearness = Number(da);
    const serviceYearsInput = Number(years);
    const serviceMonthsInput = Number(months);

    const valid =
      basicSalary.trim() !== "" &&
      da.trim() !== "" &&
      years.trim() !== "" &&
      months.trim() !== "" &&
      Number.isFinite(basic) &&
      Number.isFinite(dearness) &&
      Number.isInteger(serviceYearsInput) &&
      Number.isInteger(serviceMonthsInput) &&
      basic >= 0 &&
      dearness >= 0 &&
      serviceYearsInput >= 0 &&
      serviceYearsInput <= 60 &&
      serviceMonthsInput >= 0 &&
      serviceMonthsInput <= 11;

    if (!valid) return { valid: false };

    const monthlySalary = basic + dearness;
    const serviceYears = serviceYearsInput + (serviceMonthsInput > 6 ? 1 : 0);
    const gratuity = (monthlySalary * 15 * serviceYears) / 26;
    const eligible = serviceYearsInput >= 5 || (serviceYearsInput === 4 && serviceMonthsInput > 6);

    return {
      valid: true,
      basic,
      da: dearness,
      monthlySalary,
      serviceYears,
      gratuity,
      eligible,
    };
  }, [basicSalary, da, years, months]);

  const calculateGratuity = () => {
    if (result.valid) setCalculated(true);
  };

  const clearForm = () => {
    setBasicSalary("");
    setDa("");
    setYears("");
    setMonths("0");
    setCalculated(false);
  };

  const resetExample = () => {
    setBasicSalary("30000");
    setDa("5000");
    setYears("6");
    setMonths("0");
    setCalculated(false);
  };

  const copySummary = async () => {
    if (!result.valid || !calculated) return;
    const summary = [
      "Gratuity Calculation",
      `Basic Salary: ${formatINR(result.basic)}`,
      `Dearness Allowance: ${formatINR(result.da)}`,
      `Last Drawn Eligible Salary: ${formatINR(result.monthlySalary)}`,
      `Service Period Entered: ${years} years ${months} months`,
      `Service Years Used: ${result.serviceYears}`,
      `Estimated Gratuity: ${formatINR(result.gratuity)}`,
      `General Eligibility Check: ${result.eligible ? "Meets five-year guideline" : "Below five-year guideline; exceptions may apply"}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
    } catch (error) {
      console.error("Unable to copy gratuity summary:", error);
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
                  FINANCE & SALARY TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Gratuity Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Estimate your gratuity based on your last drawn eligible
                  salary and years of service.
                </p>
              </div>

              <div className="mb-6">
                <label htmlFor="basicSalary" className="mb-2 block text-sm font-bold text-slate-800">
                  Last Drawn Basic Salary (Monthly)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input
                    id="basicSalary"
                    type="number"
                    min="0"
                    step="any"
                    value={basicSalary}
                    onChange={(e) => { setBasicSalary(e.target.value); setCalculated(false); }}
                    placeholder="Enter basic salary"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">Enter your monthly basic salary, not your full take-home pay.</p>
              </div>

              <div className="mb-6">
                <label htmlFor="daAmount" className="mb-2 block text-sm font-bold text-slate-800">
                  Dearness Allowance (DA) (Monthly)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input
                    id="daAmount"
                    type="number"
                    min="0"
                    step="any"
                    value={da}
                    onChange={(e) => { setDa(e.target.value); setCalculated(false); }}
                    placeholder="Enter DA (enter 0 if not applicable)"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">Enter 0 if DA is not part of your eligible salary.</p>
              </div>

              <div className="mb-7">
                <span className="mb-2 block text-sm font-bold text-slate-800">Completed Service Period</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="serviceYears" className="mb-2 block text-xs font-semibold text-slate-500">Years</label>
                    <input
                      id="serviceYears"
                      type="number"
                      min="0"
                      max="60"
                      step="1"
                      value={years}
                      onChange={(e) => { setYears(e.target.value); setCalculated(false); }}
                      placeholder="Years"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="serviceMonths" className="mb-2 block text-xs font-semibold text-slate-500">Additional Months</label>
                    <select
                      id="serviceMonths"
                      value={months}
                      onChange={(e) => { setMonths(e.target.value); setCalculated(false); }}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                      {Array.from({ length: 12 }, (_, index) => (
                        <option key={index} value={index}>{index} {index === 1 ? "Month" : "Months"}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">A remaining period greater than 6 months is rounded up in this estimate.</p>
              </div>

              {!result.valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Enter valid non-negative salary values, 0–60 service years,
                  and 0–11 additional months.
                </div>
              )}

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> The standard monthly-salary formula
                    generally uses Basic Salary plus Dearness Allowance (DA),
                    not the full in-hand salary.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={calculateGratuity}
                disabled={!result.valid}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icons.Calculator size={19} />
                Calculate Gratuity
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
                  <h2 className="text-xl font-bold">Your Gratuity Overview</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {calculated ? "● Calculated" : "● Ready to Calculate"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Estimated Gratuity Amount</p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">
                  {calculated && result.valid ? formatINR(result.gratuity) : "Calculate Your Gratuity"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {calculated && result.valid
                    ? `Based on ${formatINR(result.monthlySalary)} eligible monthly salary and ${result.serviceYears} service year(s) used in the formula.`
                    : "Enter your salary and service period to estimate your gratuity amount."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Eligible Monthly Salary" value={calculated && result.valid ? formatINR(result.monthlySalary) : "—"} />
                <Stat label="Service Years Used" value={calculated && result.valid ? `${result.serviceYears} years` : "—"} />
                <Stat label="Basic Salary" value={calculated && result.valid ? formatINR(result.basic) : "—"} />
                <Stat label="Dearness Allowance" value={calculated && result.valid ? formatINR(result.da) : "—"} />
              </div>

              {calculated && result.valid && (
                <div className={`mt-5 rounded-xl border p-4 ${result.eligible ? "border-emerald-100 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}>
                  <div className="flex items-start gap-3">
                    {result.eligible ? (
                      <Icons.CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600" size={20} />
                    ) : (
                      <Icons.Info className="mt-0.5 shrink-0 text-amber-600" size={20} />
                    )}
                    <p className={`text-sm leading-6 ${result.eligible ? "text-emerald-800" : "text-amber-800"}`}>
                      <strong>General service guideline:</strong>{" "}
                      {result.eligible
                        ? "Your entered service period meets the usual five-year threshold, subject to applicable rules."
                        : "Your entered service period is below the usual five-year threshold. Legal exceptions may apply."}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Formula:</strong> (Last drawn eligible monthly
                    salary × 15 × completed service years) ÷ 26.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => result.valid && calculated && downloadCsv(result, result.basic, result.da, years, months)}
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
              <h2 className="text-xl font-extrabold text-slate-900">Gratuity Calculation Breakdown</h2>
              <p className="mt-2 text-sm text-slate-500">
                Review the salary and service values used in your estimate.
              </p>
            </div>

            {calculated && result.valid ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Metric</th>
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Calculation</th>
                      <th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Basic Salary</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">Monthly amount entered</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatINR(result.basic)}</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Dearness Allowance</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">Monthly amount entered</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatINR(result.da)}</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Eligible Monthly Salary</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">Basic Salary + DA</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatINR(result.monthlySalary)}</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Service Years Used</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">{years} years + {months} months (rounded as applicable)</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{result.serviceYears}</td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="px-4 py-4 font-extrabold text-slate-900">Estimated Gratuity</td>
                      <td className="px-4 py-4 text-slate-700">(Salary × 15 × Years) ÷ 26</td>
                      <td className="px-4 py-4 text-right font-extrabold text-blue-700">{formatINR(result.gratuity)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.Award size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No gratuity calculation yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter your monthly salary and service period, then click
                  Calculate Gratuity to see the breakdown here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Gratuity</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Understand how gratuity is estimated, which salary components
                are considered, and how your length of service affects the amount.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is Gratuity?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Gratuity is a lump-sum employment benefit that may be payable
                  by an employer to an eligible employee when employment ends,
                  subject to the applicable law and employment conditions.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Gratuity Formula</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  For the commonly used monthly-rated employee calculation
                  under the Payment of Gratuity Act, eligible salary and
                  completed years of service are used in this formula.
                </p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">
                  Gratuity = (Salary × 15 × Years of Service) ÷ 26
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Which Salary Is Considered?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The standard calculation generally uses last drawn Basic
                  Salary plus Dearness Allowance, where applicable. Gross
                  salary or take-home salary may include components that are
                  not part of the statutory calculation.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Important Things to Check</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Service Period</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Check your continuous service period and how a partial year is treated.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Applicable Rules</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Confirm eligibility, limits and terms with your employer or a qualified adviser.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about gratuity, salary components and service period calculations."
            faqs={gratuityFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}
