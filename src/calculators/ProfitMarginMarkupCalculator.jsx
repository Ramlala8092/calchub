import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const profitFaqs = [
  {
    q: "What is a profit margin calculator?",
    a: "A profit margin calculator finds the profit or loss on a sale and shows profit margin and markup percentages using the cost price and selling price.",
  },
  {
    q: "How is profit margin calculated?",
    a: "Profit margin is calculated by subtracting cost price from selling price, dividing the result by selling price, and multiplying by 100.",
  },
  {
    q: "How is markup calculated?",
    a: "Markup is calculated by subtracting cost price from selling price, dividing the result by cost price, and multiplying by 100.",
  },
  {
    q: "What is the difference between margin and markup?",
    a: "Profit margin is based on the selling price, while markup is based on the cost price. For the same transaction, markup is generally a higher percentage than margin.",
  },
  {
    q: "Can I calculate a loss with this tool?",
    a: "Yes. If the selling price is lower than the cost price, the calculator displays a negative profit amount and negative margin and markup percentages where those calculations are defined.",
  },
  {
    q: "Does this calculator include tax and other expenses?",
    a: "No. Add relevant purchase, production, shipping, or other costs to your cost price before calculating. The calculator compares only the two values you enter.",
  },
];

const currencyOptions = [
  { value: "INR", label: "Indian Rupee (₹)", symbol: "₹" },
  { value: "USD", label: "US Dollar ($)", symbol: "$" },
  { value: "EUR", label: "Euro (€)", symbol: "€" },
  { value: "GBP", label: "British Pound (£)", symbol: "£" },
];

function money(value, currency) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function downloadCsv(result, currency) {
  const rows = [
    ["Metric", "Value"],
    ["Cost Price", money(result.cost, currency)],
    ["Selling Price", money(result.selling, currency)],
    ["Profit / Loss", money(result.profit, currency)],
    ["Profit Margin", result.margin === null ? "Not defined" : `${result.margin.toFixed(2)}%`],
    ["Markup", result.markup === null ? "Not defined" : `${result.markup.toFixed(2)}%`],
    ["Cost as % of Selling Price", result.costRatio === null ? "Not defined" : `${result.costRatio.toFixed(2)}%`],
  ];

  const csv = rows
    .map((row) =>
      row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-Profit-Margin-Markup.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">
        {value}
      </p>
    </div>
  );
}

export default function ProfitMarginMarkupCalculator() {
  const [costPrice, setCostPrice] = useState("500");
  const [sellingPrice, setSellingPrice] = useState("750");
  const [currency, setCurrency] = useState("INR");
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => {
    const cost = Number(costPrice);
    const selling = Number(sellingPrice);
    const valid =
      costPrice.trim() !== "" &&
      sellingPrice.trim() !== "" &&
      Number.isFinite(cost) &&
      Number.isFinite(selling) &&
      cost >= 0 &&
      selling >= 0;

    if (!valid) return { valid: false };

    const profit = selling - cost;
    return {
      valid: true,
      cost,
      selling,
      profit,
      margin: selling > 0 ? (profit / selling) * 100 : null,
      markup: cost > 0 ? (profit / cost) * 100 : null,
      costRatio: selling > 0 ? (cost / selling) * 100 : null,
    };
  }, [costPrice, sellingPrice]);

  const canCalculate = result.valid;

  const calculateProfit = () => {
    if (canCalculate) setCalculated(true);
  };

  const resetExample = () => {
    setCostPrice("500");
    setSellingPrice("750");
    setCurrency("INR");
    setCalculated(false);
  };

  const clearForm = () => {
    setCostPrice("");
    setSellingPrice("");
    setCalculated(false);
  };

  const copySummary = async () => {
    if (!result.valid || !calculated) return;
    const summary = [
      "Profit Margin & Markup Calculation",
      `Cost Price: ${money(result.cost, currency)}`,
      `Selling Price: ${money(result.selling, currency)}`,
      `Profit / Loss: ${money(result.profit, currency)}`,
      `Profit Margin: ${result.margin === null ? "Not defined" : `${result.margin.toFixed(2)}%`}`,
      `Markup: ${result.markup === null ? "Not defined" : `${result.markup.toFixed(2)}%`}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
    } catch (error) {
      console.error("Unable to copy calculation:", error);
    }
  };

  const symbol =
    currencyOptions.find((item) => item.value === currency)?.symbol || "₹";

  return (
    <>
      <Header />

      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                  BUSINESS & FINANCE TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Profit Margin & Markup Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Calculate your profit or loss, profit margin and markup
                  percentage using the cost price and selling price.
                </p>
              </div>

              <div className="mb-6">
                <label htmlFor="profitCurrency" className="mb-2 block text-sm font-bold text-slate-800">
                  Currency
                </label>
                <select
                  id="profitCurrency"
                  value={currency}
                  onChange={(e) => {
                    setCurrency(e.target.value);
                    setCalculated(false);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  {currencyOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label htmlFor="costPrice" className="mb-2 block text-sm font-bold text-slate-800">
                  Cost Price
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    {symbol}
                  </span>
                  <input
                    id="costPrice"
                    type="number"
                    min="0"
                    step="any"
                    value={costPrice}
                    onChange={(e) => {
                      setCostPrice(e.target.value);
                      setCalculated(false);
                    }}
                    placeholder="Enter cost price"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  The amount you paid to purchase or produce the item.
                </p>
              </div>

              <div className="mb-7">
                <label htmlFor="sellingPrice" className="mb-2 block text-sm font-bold text-slate-800">
                  Selling Price
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    {symbol}
                  </span>
                  <input
                    id="sellingPrice"
                    type="number"
                    min="0"
                    step="any"
                    value={sellingPrice}
                    onChange={(e) => {
                      setSellingPrice(e.target.value);
                      setCalculated(false);
                    }}
                    placeholder="Enter selling price"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  The amount at which you sell the item.
                </p>
              </div>

              {!result.valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Enter valid non-negative values for both cost price and
                  selling price to calculate the result.
                </div>
              )}

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> Profit margin is calculated on the
                    selling price, while markup is calculated on the cost
                    price. Both help you understand product pricing.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={calculateProfit}
                disabled={!canCalculate}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icons.Calculator size={19} />
                Calculate Profit & Markup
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
                  <h2 className="text-xl font-bold">Your Profit Overview</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {calculated ? "● Calculated" : "● Ready to Calculate"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Profit / Loss Amount</p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">
                  {calculated && result.valid ? money(result.profit, currency) : "Calculate Your Profit"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {calculated && result.valid
                    ? result.profit > 0
                      ? "Your selling price is higher than your cost price."
                      : result.profit < 0
                        ? "Your selling price is lower than your cost price."
                        : "Your selling price is equal to your cost price."
                    : "Enter your cost and selling price, then calculate to view your results."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat
                  label="Profit Margin"
                  value={calculated && result.valid && result.margin !== null ? `${result.margin.toFixed(2)}%` : "—"}
                />
                <Stat
                  label="Markup"
                  value={calculated && result.valid && result.markup !== null ? `${result.markup.toFixed(2)}%` : "—"}
                />
                <Stat
                  label="Cost Price"
                  value={calculated && result.valid ? money(result.cost, currency) : "—"}
                />
                <Stat
                  label="Selling Price"
                  value={calculated && result.valid ? money(result.selling, currency) : "—"}
                />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Remember:</strong> A 50% markup does not mean a
                    50% profit margin. The two percentages use different
                    bases, so always check which metric you need.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => result.valid && calculated && downloadCsv(result, currency)}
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
              <h2 className="text-xl font-extrabold text-slate-900">
                Calculation Breakdown
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Review how your profit, margin and markup are calculated.
              </p>
            </div>

            {calculated && result.valid ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Metric</th>
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Formula</th>
                      <th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Profit / Loss</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">Selling Price − Cost Price</td>
                      <td className={`border-b border-slate-100 px-4 py-4 text-right font-bold ${result.profit < 0 ? "text-red-600" : "text-emerald-600"}`}>{money(result.profit, currency)}</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Profit Margin</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">(Profit ÷ Selling Price) × 100</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{result.margin === null ? "Not defined" : `${result.margin.toFixed(2)}%`}</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Markup</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">(Profit ÷ Cost Price) × 100</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{result.markup === null ? "Not defined" : `${result.markup.toFixed(2)}%`}</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="px-4 py-4 font-semibold text-slate-800">Cost Ratio</td>
                      <td className="px-4 py-4 text-slate-600">(Cost Price ÷ Selling Price) × 100</td>
                      <td className="px-4 py-4 text-right font-bold text-slate-900">{result.costRatio === null ? "Not defined" : `${result.costRatio.toFixed(2)}%`}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.ChartNoAxesCombined size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No calculation yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter your cost price and selling price, then click Calculate
                  to see the complete breakdown here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Profit Margin & Markup</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Learn how profit margin and markup work, how they differ, and
                how to use them when setting prices or reviewing business
                performance.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is Profit Margin?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Profit margin tells you what percentage of your selling
                  revenue remains after subtracting the cost. A higher margin
                  means more of each sale is retained as profit.
                </p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">
                  Profit Margin = (Profit ÷ Selling Price) × 100
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is Markup?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Markup shows how much you add to the cost price to set the
                  selling price. It is useful when deciding how to price a
                  product above its purchase or production cost.
                </p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">
                  Markup = (Profit ÷ Cost Price) × 100
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Example: Margin vs Markup</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  If an item costs ₹500 and sells for ₹750, the profit is ₹250.
                  The margin is 33.33% because profit is compared with ₹750.
                  The markup is 50% because profit is compared with ₹500.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Tips for Better Pricing</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Include Your Costs</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Consider shipping, packaging and production costs when deciding your total cost.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Check Your Margin</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Review the margin to understand how much sales revenue remains after cost.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about profit margin, markup and product pricing."
            faqs={profitFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}
