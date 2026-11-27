import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const gstFaqs = [
  {
    q: "What is a GST calculator?",
    a: "A GST calculator helps you calculate the Goods and Services Tax amount on a price, find the final price including GST, or extract the GST portion from a GST-inclusive price.",
  },
  {
    q: "How do I add GST to a price?",
    a: "Multiply the original price by the GST rate and divide by 100 to find the tax amount. Add that amount to the original price to get the total price including GST.",
  },
  {
    q: "How do I remove GST from an inclusive price?",
    a: "Divide the GST-inclusive amount by 1 plus the GST rate expressed as a decimal. Subtract the resulting base price from the inclusive amount to find the GST component.",
  },
  {
    q: "What are CGST and SGST?",
    a: "For a taxable supply within the same state or union territory, GST is generally split equally into Central GST (CGST) and State GST (SGST), subject to applicable rules.",
  },
  {
    q: "When is IGST charged?",
    a: "Integrated GST (IGST) generally applies to inter-state supplies and certain other supplies under India's GST framework. The full applicable GST rate is shown as IGST in this calculator when inter-state is selected.",
  },
  {
    q: "Which GST rate should I select?",
    a: "GST rates depend on the goods or services and applicable tax rules. Common rate options are provided for convenience, but verify the correct rate for your specific item or service.",
  },
];

const gstRates = [0, 0.25, 3, 5, 12, 18, 28];

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function downloadCsv(result, mode, supplyType, rate) {
  const rows = [
    ["Metric", "Value"],
    ["Calculation Mode", mode === "add" ? "Add GST" : "Remove GST"],
    ["Supply Type", supplyType === "intra" ? "Intra-state (CGST + SGST)" : "Inter-state (IGST)"],
    ["GST Rate", `${rate}%`],
    ["Base Amount", formatINR(result.base)],
    ["CGST", formatINR(result.cgst)],
    ["SGST", formatINR(result.sgst)],
    ["IGST", formatINR(result.igst)],
    ["Total GST", formatINR(result.gst)],
    ["Final Amount", formatINR(result.total)],
  ];

  const csv = rows
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-GST-Calculation.csv";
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

export default function GSTCalculator() {
  const [amount, setAmount] = useState("10000");
  const [gstRate, setGstRate] = useState("18");
  const [customRate, setCustomRate] = useState("");
  const [useCustomRate, setUseCustomRate] = useState(false);
  const [mode, setMode] = useState("add");
  const [supplyType, setSupplyType] = useState("intra");
  const [calculated, setCalculated] = useState(false);

  const activeRate = useCustomRate ? Number(customRate) : Number(gstRate);

  const result = useMemo(() => {
    const enteredAmount = Number(amount);
    const rate = useCustomRate ? Number(customRate) : Number(gstRate);
    const valid =
      amount.trim() !== "" &&
      Number.isFinite(enteredAmount) &&
      enteredAmount >= 0 &&
      (useCustomRate ? customRate.trim() !== "" : true) &&
      Number.isFinite(rate) &&
      rate >= 0 &&
      rate <= 100;

    if (!valid) return { valid: false };

    const base = mode === "add"
      ? enteredAmount
      : enteredAmount / (1 + rate / 100);
    const total = mode === "add"
      ? enteredAmount * (1 + rate / 100)
      : enteredAmount;
    const gst = total - base;
    const cgst = supplyType === "intra" ? gst / 2 : 0;
    const sgst = supplyType === "intra" ? gst / 2 : 0;
    const igst = supplyType === "inter" ? gst : 0;

    return { valid: true, enteredAmount, rate, base, total, gst, cgst, sgst, igst };
  }, [amount, gstRate, customRate, useCustomRate, mode, supplyType]);

  const calculateGST = () => {
    if (result.valid) setCalculated(true);
  };

  const clearForm = () => {
    setAmount("");
    setGstRate("18");
    setCustomRate("");
    setUseCustomRate(false);
    setCalculated(false);
  };

  const resetExample = () => {
    setAmount("10000");
    setGstRate("18");
    setCustomRate("");
    setUseCustomRate(false);
    setMode("add");
    setSupplyType("intra");
    setCalculated(false);
  };

  const copySummary = async () => {
    if (!result.valid || !calculated) return;
    const summary = [
      "GST Calculation",
      `Mode: ${mode === "add" ? "Add GST" : "Remove GST"}`,
      `Supply Type: ${supplyType === "intra" ? "Intra-state (CGST + SGST)" : "Inter-state (IGST)"}`,
      `GST Rate: ${result.rate}%`,
      `Base Amount: ${formatINR(result.base)}`,
      `CGST: ${formatINR(result.cgst)}`,
      `SGST: ${formatINR(result.sgst)}`,
      `IGST: ${formatINR(result.igst)}`,
      `Total GST: ${formatINR(result.gst)}`,
      `Final Amount: ${formatINR(result.total)}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
    } catch (error) {
      console.error("Unable to copy GST summary:", error);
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
                  BUSINESS & TAX TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  GST Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Add or remove GST from an amount and view the CGST, SGST or
                  IGST breakdown instantly.
                </p>
              </div>

              <div className="mb-6">
                <span className="mb-2 block text-sm font-bold text-slate-800">Calculation Type</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { setMode("add"); setCalculated(false); }}
                    className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${mode === "add" ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}
                  >
                    Add GST
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode("remove"); setCalculated(false); }}
                    className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${mode === "remove" ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}
                  >
                    Remove GST
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="gstAmount" className="mb-2 block text-sm font-bold text-slate-800">
                  {mode === "add" ? "Amount Before GST" : "Amount Including GST"}
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input
                    id="gstAmount"
                    type="number"
                    min="0"
                    step="any"
                    value={amount}
                    onChange={(e) => { setAmount(e.target.value); setCalculated(false); }}
                    placeholder="Enter amount"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="mb-6">
                <span className="mb-2 block text-sm font-bold text-slate-800">GST Rate</span>
                <div className="grid grid-cols-4 gap-2">
                  {gstRates.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => { setGstRate(String(rate)); setUseCustomRate(false); setCalculated(false); }}
                      className={`rounded-lg border px-2 py-3 text-sm font-bold transition ${!useCustomRate && Number(gstRate) === rate ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}
                    >
                      {rate}%
                    </button>
                  ))}
                </div>
                <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={useCustomRate}
                    onChange={(e) => { setUseCustomRate(e.target.checked); setCalculated(false); }}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Enter custom GST rate
                </label>
                {useCustomRate && (
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={customRate}
                    onChange={(e) => { setCustomRate(e.target.value); setCalculated(false); }}
                    placeholder="Custom GST rate (%)"
                    className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                )}
              </div>

              <div className="mb-7">
                <span className="mb-2 block text-sm font-bold text-slate-800">Type of Supply</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { setSupplyType("intra"); setCalculated(false); }}
                    className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${supplyType === "intra" ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}
                  >
                    Intra-state
                    <span className={`mt-1 block text-xs font-medium ${supplyType === "intra" ? "text-blue-100" : "text-slate-400"}`}>CGST + SGST</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSupplyType("inter"); setCalculated(false); }}
                    className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${supplyType === "inter" ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}
                  >
                    Inter-state
                    <span className={`mt-1 block text-xs font-medium ${supplyType === "inter" ? "text-blue-100" : "text-slate-400"}`}>IGST</span>
                  </button>
                </div>
              </div>

              {!result.valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Enter a valid non-negative amount and a GST rate between 0% and 100%.
                </div>
              )}

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> For an intra-state supply, the GST
                    amount is split equally into CGST and SGST. For an
                    inter-state supply, it is shown as IGST.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={calculateGST}
                disabled={!result.valid}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icons.Calculator size={19} />
                Calculate GST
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
                  <h2 className="text-xl font-bold">Your GST Overview</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {calculated ? "● Calculated" : "● Ready to Calculate"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">
                  {mode === "add" ? "Total Amount Including GST" : "Base Amount Before GST"}
                </p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">
                  {calculated && result.valid ? formatINR(mode === "add" ? result.total : result.base) : "Calculate Your GST"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {calculated && result.valid
                    ? `GST amount: ${formatINR(result.gst)} at ${result.rate}%.`
                    : "Enter an amount, select the GST rate and calculate to view the breakdown."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Base Amount" value={calculated && result.valid ? formatINR(result.base) : "—"} />
                <Stat label="Total GST" value={calculated && result.valid ? formatINR(result.gst) : "—"} />
                <Stat label="CGST" value={calculated && result.valid ? formatINR(result.cgst) : "—"} />
                <Stat label="SGST" value={calculated && result.valid ? formatINR(result.sgst) : "—"} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>GST note:</strong> This is an estimate based on
                    the rate and supply type you select. Confirm the correct
                    GST rate and tax treatment for your transaction.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => result.valid && calculated && downloadCsv(result, mode, supplyType, activeRate)}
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
              <h2 className="text-xl font-extrabold text-slate-900">GST Calculation Breakdown</h2>
              <p className="mt-2 text-sm text-slate-500">
                Review the taxable value and applicable GST components.
              </p>
            </div>

            {calculated && result.valid ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Component</th>
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Rate</th>
                      <th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Taxable / Base Amount</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">—</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatINR(result.base)}</td>
                    </tr>
                    {supplyType === "intra" ? (
                      <>
                        <tr className="hover:bg-slate-50">
                          <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">CGST</td>
                          <td className="border-b border-slate-100 px-4 py-4 text-slate-600">{(result.rate / 2).toFixed(2)}%</td>
                          <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatINR(result.cgst)}</td>
                        </tr>
                        <tr className="hover:bg-slate-50">
                          <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">SGST</td>
                          <td className="border-b border-slate-100 px-4 py-4 text-slate-600">{(result.rate / 2).toFixed(2)}%</td>
                          <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatINR(result.sgst)}</td>
                        </tr>
                      </>
                    ) : (
                      <tr className="hover:bg-slate-50">
                        <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">IGST</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-slate-600">{result.rate.toFixed(2)}%</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatINR(result.igst)}</td>
                      </tr>
                    )}
                    <tr className="bg-blue-50">
                      <td className="px-4 py-4 font-extrabold text-slate-900">Total {mode === "add" ? "Amount" : "Inclusive Amount"}</td>
                      <td className="px-4 py-4 font-semibold text-slate-700">{result.rate}% GST</td>
                      <td className="px-4 py-4 text-right font-extrabold text-blue-700">{formatINR(result.total)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.ReceiptText size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No GST calculation yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter an amount, choose the GST rate and supply type, then
                  click Calculate GST to see the breakdown here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About GST</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Understand how GST is added to prices, how to extract tax from
                an inclusive amount, and how CGST, SGST and IGST are displayed.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is GST?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Goods and Services Tax (GST) is an indirect tax applied to
                  the supply of goods and services in India. The applicable
                  rate depends on the classification and rules for the supply.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How to Add GST</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Calculate the tax on the base amount and add it to the base
                  amount. For example, 18% GST on ₹10,000 is ₹1,800, making
                  the total ₹11,800.
                </p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">
                  Total = Base Amount × (1 + GST Rate ÷ 100)
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How to Remove GST</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  When a price already includes GST, divide it by 1 plus the
                  GST rate expressed as a decimal to find the taxable base.
                </p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">
                  Base = Inclusive Amount ÷ (1 + GST Rate ÷ 100)
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">CGST, SGST and IGST</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">CGST</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Central GST component for applicable intra-state supplies.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">SGST</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">State GST component for applicable intra-state supplies.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">IGST</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Integrated GST generally used for inter-state supplies.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about GST, tax rates and GST calculations."
            faqs={gstFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}
