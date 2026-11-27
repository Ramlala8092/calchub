import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const salaryFaqs = [
  {
    q: "What is an in-hand salary calculator?",
    a: "An in-hand salary calculator estimates the amount credited to your bank account after subtracting employee-side deductions such as PF, professional tax and TDS from gross monthly earnings.",
  },
  {
    q: "What is the difference between CTC, gross salary and in-hand salary?",
    a: "CTC is the employer's total annual cost, which may include employer PF, gratuity and benefits. Gross salary is earnings before employee deductions. In-hand salary is the estimated take-home amount after deductions.",
  },
  {
    q: "How is employee PF calculated?",
    a: "For this estimate, employee PF is calculated as the selected percentage of monthly basic salary. The actual contribution and wage ceiling treatment can depend on EPF rules and your employer's payroll policy.",
  },
  {
    q: "What is professional tax?",
    a: "Professional tax is a state-level tax on employment where applicable. Its rate and exemptions vary by state. Enter the monthly amount applicable to your salary or select zero if it does not apply.",
  },
  {
    q: "Does this calculator calculate exact income tax (TDS)?",
    a: "No. You can enter an estimated monthly TDS amount manually. Actual TDS depends on your annual taxable income, tax regime, declarations, deductions and payroll calculations.",
  },
  {
    q: "Why can my actual salary credit be different?",
    a: "Actual payroll can include variable pay, reimbursements, unpaid leave, bonuses, arrears, insurance deductions, loan recoveries and other employer-specific components that are not included in this simple estimate.",
  },
];

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function downloadCsv(result, values) {
  const rows = [
    ["Metric", "Monthly Amount"],
    ["Basic Salary", formatINR(values.basic)],
    ["HRA", formatINR(values.hra)],
    ["Other Allowances", formatINR(values.allowances)],
    ["Gross Monthly Salary", formatINR(result.gross)],
    ["Employee PF", formatINR(result.pf)],
    ["Professional Tax", formatINR(values.professionalTax)],
    ["TDS", formatINR(values.tds)],
    ["Other Deductions", formatINR(values.otherDeductions)],
    ["Total Deductions", formatINR(result.deductions)],
    ["Estimated In-Hand Salary", formatINR(result.inHand)],
    ["Estimated Annual In-Hand", formatINR(result.inHand * 12)],
  ];
  const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-In-Hand-Salary-Calculation.csv";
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

export default function InHandSalaryCalculator() {
  const [basic, setBasic] = useState("25000");
  const [hra, setHra] = useState("10000");
  const [allowances, setAllowances] = useState("15000");
  const [pfRate, setPfRate] = useState("12");
  const [professionalTax, setProfessionalTax] = useState("200");
  const [tds, setTds] = useState("0");
  const [otherDeductions, setOtherDeductions] = useState("0");
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => {
    const values = {
      basic: Number(basic),
      hra: Number(hra),
      allowances: Number(allowances),
      pfRate: Number(pfRate),
      professionalTax: Number(professionalTax),
      tds: Number(tds),
      otherDeductions: Number(otherDeductions),
    };
    const fieldsFilled = [basic, hra, allowances, pfRate, professionalTax, tds, otherDeductions].every((value) => value.trim() !== "");
    const valid = fieldsFilled &&
      Object.values(values).every(Number.isFinite) &&
      values.basic >= 0 && values.hra >= 0 && values.allowances >= 0 &&
      values.pfRate >= 0 && values.pfRate <= 100 &&
      values.professionalTax >= 0 && values.tds >= 0 && values.otherDeductions >= 0;

    if (!valid) return { valid: false, values };

    const gross = values.basic + values.hra + values.allowances;
    const pf = values.basic * values.pfRate / 100;
    const deductions = pf + values.professionalTax + values.tds + values.otherDeductions;
    const inHand = gross - deductions;
    return { valid: true, values, gross, pf, deductions, inHand };
  }, [basic, hra, allowances, pfRate, professionalTax, tds, otherDeductions]);

  const calculateSalary = () => {
    if (result.valid) setCalculated(true);
  };

  const clearForm = () => {
    setBasic("");
    setHra("");
    setAllowances("");
    setPfRate("12");
    setProfessionalTax("0");
    setTds("0");
    setOtherDeductions("0");
    setCalculated(false);
  };

  const resetExample = () => {
    setBasic("25000");
    setHra("10000");
    setAllowances("15000");
    setPfRate("12");
    setProfessionalTax("200");
    setTds("0");
    setOtherDeductions("0");
    setCalculated(false);
  };

  const copySummary = async () => {
    if (!result.valid || !calculated) return;
    const summary = [
      "In-Hand Salary Estimate",
      `Gross Monthly Salary: ${formatINR(result.gross)}`,
      `Employee PF: ${formatINR(result.pf)}`,
      `Professional Tax: ${formatINR(result.values.professionalTax)}`,
      `TDS: ${formatINR(result.values.tds)}`,
      `Other Deductions: ${formatINR(result.values.otherDeductions)}`,
      `Total Deductions: ${formatINR(result.deductions)}`,
      `Estimated Monthly In-Hand: ${formatINR(result.inHand)}`,
      `Estimated Annual In-Hand: ${formatINR(result.inHand * 12)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
    } catch (error) {
      console.error("Unable to copy salary summary:", error);
    }
  };

  const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
  const moneyInputClass = "w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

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
                  In-Hand Salary Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Estimate your monthly take-home salary after common
                  employee deductions.
                </p>
              </div>

              <div className="mb-6">
                <label htmlFor="basicSalary" className="mb-2 block text-sm font-bold text-slate-800">Basic Salary (Monthly)</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input id="basicSalary" type="number" min="0" step="any" value={basic} onChange={(e) => { setBasic(e.target.value); setCalculated(false); }} placeholder="Enter basic salary" className={moneyInputClass} />
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="hra" className="mb-2 block text-sm font-bold text-slate-800">House Rent Allowance (HRA)</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input id="hra" type="number" min="0" step="any" value={hra} onChange={(e) => { setHra(e.target.value); setCalculated(false); }} placeholder="Enter monthly HRA" className={moneyInputClass} />
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="allowances" className="mb-2 block text-sm font-bold text-slate-800">Other Allowances</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input id="allowances" type="number" min="0" step="any" value={allowances} onChange={(e) => { setAllowances(e.target.value); setCalculated(false); }} placeholder="Enter other monthly allowances" className={moneyInputClass} />
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="pfRate" className="mb-2 block text-sm font-bold text-slate-800">Employee PF Contribution (%)</label>
                <input id="pfRate" type="number" min="0" max="100" step="any" value={pfRate} onChange={(e) => { setPfRate(e.target.value); setCalculated(false); }} placeholder="Example: 12" className={inputClass} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {[0, 10, 12].map((rate) => (
                    <button key={rate} type="button" onClick={() => { setPfRate(String(rate)); setCalculated(false); }} className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${Number(pfRate) === rate ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}>
                      {rate}% PF
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-slate-500">Estimated on basic salary. Actual PF treatment may follow applicable EPF rules and payroll policy.</p>
              </div>

              <div className="mb-6">
                <label htmlFor="professionalTax" className="mb-2 block text-sm font-bold text-slate-800">Professional Tax (Monthly)</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input id="professionalTax" type="number" min="0" step="any" value={professionalTax} onChange={(e) => { setProfessionalTax(e.target.value); setCalculated(false); }} placeholder="Enter professional tax" className={moneyInputClass} />
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="tds" className="mb-2 block text-sm font-bold text-slate-800">Monthly TDS / Income Tax</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input id="tds" type="number" min="0" step="any" value={tds} onChange={(e) => { setTds(e.target.value); setCalculated(false); }} placeholder="Enter monthly TDS" className={moneyInputClass} />
                </div>
                <p className="mt-2 text-xs text-slate-500">Enter your estimated monthly TDS from your salary slip, or 0 if not applicable.</p>
              </div>

              <div className="mb-7">
                <label htmlFor="otherDeductions" className="mb-2 block text-sm font-bold text-slate-800">Other Monthly Deductions</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input id="otherDeductions" type="number" min="0" step="any" value={otherDeductions} onChange={(e) => { setOtherDeductions(e.target.value); setCalculated(false); }} placeholder="Enter other deductions" className={moneyInputClass} />
                </div>
              </div>

              {!result.valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Enter valid non-negative salary and deduction amounts. PF percentage must be between 0% and 100%.
                </div>
              )}
              {result.valid && result.inHand < 0 && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Your entered deductions are higher than gross salary. Check the values before using this estimate.
                </div>
              )}

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> Use your salary slip for exact
                    deduction amounts. TDS and professional tax can vary
                    depending on your tax declarations and state.
                  </p>
                </div>
              </div>

              <button type="button" onClick={calculateSalary} disabled={!result.valid || result.inHand < 0} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50">
                <Icons.Calculator size={19} />
                Calculate In-Hand Salary
              </button>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button type="button" onClick={clearForm} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600">
                  <Icons.RotateCcw className="mr-2 inline" size={15} />Clear Form
                </button>
                <button type="button" onClick={resetExample} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600">
                  <Icons.RefreshCw className="mr-2 inline" size={15} />Reset Example
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Your Salary Overview</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{calculated ? "● Calculated" : "● Ready to Calculate"}</span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Estimated Monthly In-Hand Salary</p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">
                  {calculated && result.valid ? formatINR(result.inHand) : "Calculate Your Take-Home"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {calculated && result.valid
                    ? `Estimated annual take-home: ${formatINR(result.inHand * 12)}.`
                    : "Enter your salary components and deductions to estimate your bank credit."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Gross Monthly Salary" value={calculated && result.valid ? formatINR(result.gross) : "—"} />
                <Stat label="Total Deductions" value={calculated && result.valid ? formatINR(result.deductions) : "—"} />
                <Stat label="Employee PF" value={calculated && result.valid ? formatINR(result.pf) : "—"} />
                <Stat label="Annual In-Hand" value={calculated && result.valid ? formatINR(result.inHand * 12) : "—"} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Info className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Note:</strong> This estimate includes only the
                    salary and deduction fields entered here. Employer PF,
                    gratuity, insurance, variable pay and other CTC components
                    are not automatically added.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => result.valid && calculated && downloadCsv(result, result.values)} disabled={!calculated || !result.valid} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                  <Icons.Download size={18} />Download Result (CSV)
                </button>
                <button type="button" onClick={copySummary} disabled={!calculated || !result.valid} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50">
                  <Icons.Copy size={18} />Copy Summary
                </button>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5">
              <h2 className="text-xl font-extrabold text-slate-900">Monthly Salary Breakdown</h2>
              <p className="mt-2 text-sm text-slate-500">See how your gross salary is reduced by employee deductions.</p>
            </div>
            {calculated && result.valid ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Component</th>
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Type</th>
                      <th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Monthly Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Basic Salary", "Earning", result.values.basic],
                      ["HRA", "Earning", result.values.hra],
                      ["Other Allowances", "Earning", result.values.allowances],
                      ["Gross Salary", "Total Earnings", result.gross],
                      ["Employee PF", "Deduction", result.pf],
                      ["Professional Tax", "Deduction", result.values.professionalTax],
                      ["TDS / Income Tax", "Deduction", result.values.tds],
                      ["Other Deductions", "Deduction", result.values.otherDeductions],
                    ].map(([label, type, value]) => (
                      <tr key={label} className="hover:bg-slate-50">
                        <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">{label}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-slate-600">{type}</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatINR(value)}</td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50">
                      <td className="px-4 py-4 font-extrabold text-slate-900">Estimated In-Hand Salary</td>
                      <td className="px-4 py-4 font-semibold text-slate-700">Take-home</td>
                      <td className="px-4 py-4 text-right font-extrabold text-blue-700">{formatINR(result.inHand)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><Icons.Wallet size={27} /></span>
                <h3 className="mt-4 font-bold text-slate-800">No salary calculation yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">Enter your monthly salary components and deductions, then click Calculate In-Hand Salary to see the breakdown here.</p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About In-Hand Salary</span></h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Understand gross salary, employee deductions and the factors that determine your monthly take-home pay.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is In-Hand Salary?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">In-hand salary is the amount an employee receives after applicable deductions are subtracted from gross earnings. It is often called take-home salary or net salary.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">In-Hand Salary Formula</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Start with gross monthly earnings, calculate employee PF and add other applicable payroll deductions.</p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">In-Hand = Gross Salary − Total Employee Deductions</div>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Common Salary Deductions</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">Common deductions may include employee provident fund, professional tax, TDS, insurance premiums and other payroll recoveries. Not every deduction applies to every employee.</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How to Check Your Take-Home Pay</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Review Salary Slip</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Compare earnings and deductions with the figures entered in this calculator.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Check Payroll Policy</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Confirm PF, tax and benefit deductions with your HR or payroll team.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about gross salary, employee PF, TDS and take-home pay."
            faqs={salaryFaqs}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
