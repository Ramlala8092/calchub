import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const inflationFaqs = [
  {
    q: "What is an inflation calculator?",
    a: "An inflation calculator estimates how the price of goods or services may change over time as prices rise. It helps you understand the future cost of an amount using an assumed annual inflation rate.",
  },
  {
    q: "How is future value calculated with inflation?",
    a: "Future value is calculated by multiplying the current amount by one plus the annual inflation rate, raised to the number of years. This assumes the same rate compounds annually.",
  },
  {
    q: "What does purchasing power mean?",
    a: "Purchasing power describes how much goods and services a fixed amount of money can buy. As prices rise, the purchasing power of the same amount of money generally falls.",
  },
  {
    q: "Is the inflation rate guaranteed to stay the same?",
    a: "No. Actual inflation changes over time and can vary by product, service, location and period. This calculator uses the annual rate you enter as a constant assumption.",
  },
  {
    q: "Can I use a negative inflation rate?",
    a: "Yes. A negative rate represents deflation, where the general price level falls. Enter a rate above -100% to calculate a meaningful future price.",
  },
  {
    q: "Is this calculator a prediction of future prices?",
    a: "No. It is an estimate based on your chosen rate and time period, not a forecast or financial recommendation. Actual future prices may be different.",
  },
];

const currencies = [
  { value: "INR", label: "Indian Rupee (₹)" },
  { value: "USD", label: "US Dollar ($)" },
  { value: "EUR", label: "Euro (€)" },
  { value: "GBP", label: "British Pound (£)" },
];

function formatMoney(value, currency) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function downloadCsv(result, currency, years, rate) {
  const rows = [
    ["Metric", "Value"],
    ["Current Amount", formatMoney(result.currentAmount, currency)],
    ["Annual Inflation Rate", `${rate}%`],
    ["Time Period", `${years} years`],
    ["Estimated Future Cost", formatMoney(result.futureCost, currency)],
    ["Total Price Increase", formatMoney(result.increase, currency)],
    ["Purchasing Power of Current Amount", formatMoney(result.purchasingPower, currency)],
  ];

  const csv = rows
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-Inflation-Calculation.csv";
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

export default function InflationCalculator() {
  const [currentAmount, setCurrentAmount] = useState("10000");
  const [inflationRate, setInflationRate] = useState("6");
  const [years, setYears] = useState("10");
  const [currency, setCurrency] = useState("INR");
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => {
    const amount = Number(currentAmount);
    const rate = Number(inflationRate);
    const period = Number(years);
    const valid =
      currentAmount.trim() !== "" &&
      inflationRate.trim() !== "" &&
      years.trim() !== "" &&
      Number.isFinite(amount) &&
      Number.isFinite(rate) &&
      Number.isFinite(period) &&
      amount >= 0 &&
      rate > -100 &&
      rate <= 100 &&
      period >= 0 &&
      period <= 100;

    if (!valid) return { valid: false };

    const futureCost = amount * Math.pow(1 + rate / 100, period);
    const increase = futureCost - amount;
    const purchasingPower = futureCost > 0 ? amount / Math.pow(1 + rate / 100, period) : amount;

    return {
      valid: true,
      currentAmount: amount,
      futureCost,
      increase,
      purchasingPower,
    };
  }, [currentAmount, inflationRate, years]);

  const calculateInflation = () => {
    if (result.valid) setCalculated(true);
  };

  const clearForm = () => {
    setCurrentAmount("");
    setInflationRate("");
    setYears("");
    setCalculated(false);
  };

  const resetExample = () => {
    setCurrentAmount("10000");
    setInflationRate("6");
    setYears("10");
    setCurrency("INR");
    setCalculated(false);
  };

  const copySummary = async () => {
    if (!result.valid || !calculated) return;
    const summary = [
      "Inflation Calculation",
      `Current Amount: ${formatMoney(result.currentAmount, currency)}`,
      `Annual Inflation Rate: ${inflationRate}%`,
      `Time Period: ${years} years`,
      `Estimated Future Cost: ${formatMoney(result.futureCost, currency)}`,
      `Total Price Increase: ${formatMoney(result.increase, currency)}`,
      `Purchasing Power of Current Amount: ${formatMoney(result.purchasingPower, currency)}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
    } catch (error) {
      console.error("Unable to copy inflation summary:", error);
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
                  FINANCE & PLANNING TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Inflation Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Estimate how inflation may change the future cost of money
                  and understand the impact on purchasing power.
                </p>
              </div>

              <div className="mb-6">
                <label htmlFor="inflationCurrency" className="mb-2 block text-sm font-bold text-slate-800">
                  Currency
                </label>
                <select
                  id="inflationCurrency"
                  value={currency}
                  onChange={(e) => {
                    setCurrency(e.target.value);
                    setCalculated(false);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  {currencies.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label htmlFor="currentAmount" className="mb-2 block text-sm font-bold text-slate-800">
                  Current Amount
                </label>
                <input
                  id="currentAmount"
                  type="number"
                  min="0"
                  step="any"
                  value={currentAmount}
                  onChange={(e) => {
                    setCurrentAmount(e.target.value);
                    setCalculated(false);
                  }}
                  placeholder="Enter current amount"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  The amount you want to compare with its future value.
                </p>
              </div>

              <div className="mb-6">
                <label htmlFor="inflationRate" className="mb-2 block text-sm font-bold text-slate-800">
                  Annual Inflation Rate (%)
                </label>
                <input
                  id="inflationRate"
                  type="number"
                  min="-99.99"
                  max="100"
                  step="any"
                  value={inflationRate}
                  onChange={(e) => {
                    setInflationRate(e.target.value);
                    setCalculated(false);
                  }}
                  placeholder="Example: 6"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {[2, 3, 4, 5, 6, 7, 8, 10].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        setInflationRate(String(rate));
                        setCalculated(false);
                      }}
                      className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${Number(inflationRate) === rate ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}
                    >
                      {rate}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-7">
                <label htmlFor="inflationYears" className="mb-2 block text-sm font-bold text-slate-800">
                  Time Period (Years)
                </label>
                <input
                  id="inflationYears"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={years}
                  onChange={(e) => {
                    setYears(e.target.value);
                    setCalculated(false);
                  }}
                  placeholder="Example: 10"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Enter the number of years into the future.
                </p>
              </div>

              {!result.valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Enter a non-negative amount, an inflation rate above -100%
                  and up to 100%, and a time period from 0 to 100 years.
                </div>
              )}

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> Inflation compounds over time. Even
                    a small annual increase can make a noticeable difference
                    to prices over many years.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={calculateInflation}
                disabled={!result.valid}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icons.Calculator size={19} />
                Calculate Inflation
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
                  <h2 className="text-xl font-bold">Your Inflation Overview</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {calculated ? "● Calculated" : "● Ready to Calculate"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Estimated Future Cost</p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">
                  {calculated && result.valid ? formatMoney(result.futureCost, currency) : "Estimate Future Cost"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {calculated && result.valid
                    ? `An item costing ${formatMoney(result.currentAmount, currency)} today may cost ${formatMoney(result.futureCost, currency)} after ${years} years at ${inflationRate}% annual inflation.`
                    : "Enter an amount, annual inflation rate and time period to estimate future prices."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat
                  label="Current Amount"
                  value={calculated && result.valid ? formatMoney(result.currentAmount, currency) : "—"}
                />
                <Stat
                  label="Total Price Increase"
                  value={calculated && result.valid ? formatMoney(result.increase, currency) : "—"}
                />
                <Stat
                  label="Inflation Rate"
                  value={calculated && result.valid ? `${inflationRate}% / year` : "—"}
                />
                <Stat
                  label="Time Period"
                  value={calculated && result.valid ? `${years} years` : "—"}
                />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Purchasing power:</strong> With positive inflation,
                    the same fixed amount of money generally buys fewer goods
                    and services over time.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => result.valid && calculated && downloadCsv(result, currency, years, inflationRate)}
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
              <h2 className="text-xl font-extrabold text-slate-900">Inflation Calculation Breakdown</h2>
              <p className="mt-2 text-sm text-slate-500">
                See how the estimated future price changes over your selected period.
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
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Current Amount</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">Starting price today</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatMoney(result.currentAmount, currency)}</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Estimated Future Cost</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">Current Amount × (1 + Rate)<sup>Years</sup></td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatMoney(result.futureCost, currency)}</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Total Price Increase</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">Future Cost − Current Amount</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-emerald-600">{formatMoney(result.increase, currency)}</td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="px-4 py-4 font-extrabold text-slate-900">Purchasing Power Equivalent</td>
                      <td className="px-4 py-4 text-slate-700">Current Amount ÷ (1 + Rate)<sup>Years</sup></td>
                      <td className="px-4 py-4 text-right font-extrabold text-blue-700">{formatMoney(result.purchasingPower, currency)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.ChartNoAxesCombined size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No inflation calculation yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter your current amount, inflation rate and time period,
                  then click Calculate Inflation to see the breakdown here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Inflation</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Learn how inflation affects prices, savings and purchasing
                power, and how to estimate the future cost of everyday items.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is Inflation?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Inflation is a general rise in the prices of goods and
                  services over time. When prices increase, each unit of
                  currency usually buys fewer goods and services than before.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Inflation Formula</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  This calculator assumes a constant annual inflation rate
                  compounded once per year to estimate a future price.
                </p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">
                  Future Cost = Current Amount × (1 + Inflation Rate)<sup>Years</sup>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How Inflation Affects Purchasing Power</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  If prices rise while your money stays the same, that money
                  can buy less over time. This is why long-term budgets often
                  need to account for changing costs.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Plan for Changing Prices</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Review Your Budget</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Revisit future expenses and adjust estimates as prices change.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Use Realistic Assumptions</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Try different rates to see how sensitive your estimate is to inflation.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about inflation, future prices and purchasing power."
            faqs={inflationFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}
