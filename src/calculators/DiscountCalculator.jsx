import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const discountFaqs = [
  {
    q: "What is a discount calculator?",
    a: "A discount calculator helps you find the amount saved and the final sale price after applying a discount to the original price.",
  },
  {
    q: "How do I calculate a percentage discount?",
    a: "Multiply the original price by the discount percentage and divide by 100. Subtract the discount amount from the original price to get the sale price.",
  },
  {
    q: "Can I calculate two discounts one after another?",
    a: "Yes. Enter the first and second discount percentages. The second discount is applied to the price remaining after the first discount, not to the original price.",
  },
  {
    q: "Are two discounts added together?",
    a: "No. Stacked discounts are applied sequentially. For example, 20% off followed by 10% off gives a total effective discount of 28%, not 30%.",
  },
  {
    q: "Does the calculator include sales tax?",
    a: "No. This calculator shows the discounted price before tax. Any applicable tax can be calculated separately.",
  },
  {
    q: "Can I use this calculator for any currency?",
    a: "Yes. Select a supported currency from the currency list and enter the original price in that currency.",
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

function downloadCsv(result, currency) {
  const rows = [
    ["Metric", "Value"],
    ["Original Price", formatMoney(result.original, currency)],
    ["First Discount", `${result.firstDiscount}%`],
    ["Second Discount", result.secondDiscount > 0 ? `${result.secondDiscount}%` : "Not applied"],
    ["Total Discount", `${result.totalDiscount.toFixed(2)}%`],
    ["Discount Amount", formatMoney(result.savings, currency)],
    ["Final Sale Price", formatMoney(result.finalPrice, currency)],
  ];

  const csv = rows
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-Discount-Calculation.csv";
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

export default function DiscountCalculator() {
  const [originalPrice, setOriginalPrice] = useState("2000");
  const [firstDiscount, setFirstDiscount] = useState("20");
  const [secondDiscount, setSecondDiscount] = useState("10");
  const [useSecondDiscount, setUseSecondDiscount] = useState(true);
  const [currency, setCurrency] = useState("INR");
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => {
    const original = Number(originalPrice);
    const first = Number(firstDiscount);
    const second = useSecondDiscount ? Number(secondDiscount) : 0;

    const valid =
      originalPrice.trim() !== "" &&
      firstDiscount.trim() !== "" &&
      Number.isFinite(original) &&
      Number.isFinite(first) &&
      Number.isFinite(second) &&
      original >= 0 &&
      first >= 0 &&
      first <= 100 &&
      second >= 0 &&
      second <= 100 &&
      (!useSecondDiscount || secondDiscount.trim() !== "");

    if (!valid) return { valid: false };

    const afterFirst = original * (1 - first / 100);
    const finalPrice = afterFirst * (1 - second / 100);
    const savings = original - finalPrice;
    const totalDiscount = original > 0 ? (savings / original) * 100 : 0;

    return {
      valid: true,
      original,
      firstDiscount: first,
      secondDiscount: second,
      afterFirst,
      finalPrice,
      savings,
      totalDiscount,
    };
  }, [originalPrice, firstDiscount, secondDiscount, useSecondDiscount]);

  const calculate = () => {
    if (result.valid) setCalculated(true);
  };

  const clearForm = () => {
    setOriginalPrice("");
    setFirstDiscount("");
    setSecondDiscount("");
    setUseSecondDiscount(false);
    setCalculated(false);
  };

  const resetExample = () => {
    setOriginalPrice("2000");
    setFirstDiscount("20");
    setSecondDiscount("10");
    setUseSecondDiscount(true);
    setCurrency("INR");
    setCalculated(false);
  };

  const copySummary = async () => {
    if (!result.valid || !calculated) return;
    const summary = [
      "Discount Calculation",
      `Original Price: ${formatMoney(result.original, currency)}`,
      `First Discount: ${result.firstDiscount}%`,
      `Second Discount: ${result.secondDiscount > 0 ? `${result.secondDiscount}%` : "Not applied"}`,
      `Total Discount: ${result.totalDiscount.toFixed(2)}%`,
      `You Save: ${formatMoney(result.savings, currency)}`,
      `Final Sale Price: ${formatMoney(result.finalPrice, currency)}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
    } catch (error) {
      console.error("Unable to copy discount summary:", error);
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
                  BUSINESS & SHOPPING TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Discount Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Calculate your sale price, savings and stacked discounts
                  before you shop or set product prices.
                </p>
              </div>

              <div className="mb-6">
                <label htmlFor="discountCurrency" className="mb-2 block text-sm font-bold text-slate-800">
                  Currency
                </label>
                <select
                  id="discountCurrency"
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
                <label htmlFor="originalPrice" className="mb-2 block text-sm font-bold text-slate-800">
                  Original Price
                </label>
                <input
                  id="originalPrice"
                  type="number"
                  min="0"
                  step="any"
                  value={originalPrice}
                  onChange={(e) => {
                    setOriginalPrice(e.target.value);
                    setCalculated(false);
                  }}
                  placeholder="Enter original price"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">The price before applying any discount.</p>
              </div>

              <div className="mb-6">
                <label htmlFor="firstDiscount" className="mb-2 block text-sm font-bold text-slate-800">
                  Discount Percentage (%)
                </label>
                <input
                  id="firstDiscount"
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={firstDiscount}
                  onChange={(e) => {
                    setFirstDiscount(e.target.value);
                    setCalculated(false);
                  }}
                  placeholder="Example: 20"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {[5, 10, 15, 20, 25, 30, 50].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        setFirstDiscount(String(value));
                        setCalculated(false);
                      }}
                      className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${Number(firstDiscount) === value ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}
                    >
                      {value}% off
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-7 rounded-xl border border-slate-200 p-4">
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={useSecondDiscount}
                    onChange={(e) => {
                      setUseSecondDiscount(e.target.checked);
                      setCalculated(false);
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-bold text-slate-800">Apply a second discount</span>
                </label>
                {useSecondDiscount && (
                  <div className="mt-4">
                    <label htmlFor="secondDiscount" className="mb-2 block text-sm font-bold text-slate-800">
                      Additional Discount (%)
                    </label>
                    <input
                      id="secondDiscount"
                      type="number"
                      min="0"
                      max="100"
                      step="any"
                      value={secondDiscount}
                      onChange={(e) => {
                        setSecondDiscount(e.target.value);
                        setCalculated(false);
                      }}
                      placeholder="Example: 10"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                    <p className="mt-2 text-xs text-slate-500">
                      Applied after the first discount, on the reduced price.
                    </p>
                  </div>
                )}
              </div>

              {!result.valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Enter a valid original price and discount values between
                  0% and 100%.
                </div>
              )}

              <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> Stacked discounts are applied one
                    after another. A 20% discount followed by 10% is an
                    effective discount of 28%, not 30%.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={calculate}
                disabled={!result.valid}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icons.Calculator size={19} />
                Calculate Discount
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
                  <h2 className="text-xl font-bold">Your Discount Overview</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {calculated ? "● Calculated" : "● Ready to Calculate"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Final Sale Price</p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">
                  {calculated && result.valid ? formatMoney(result.finalPrice, currency) : "Calculate Your Sale Price"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {calculated && result.valid
                    ? `You save ${formatMoney(result.savings, currency)} on this purchase.`
                    : "Enter your price and discount details to see your savings."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat
                  label="You Save"
                  value={calculated && result.valid ? formatMoney(result.savings, currency) : "—"}
                />
                <Stat
                  label="Total Discount"
                  value={calculated && result.valid ? `${result.totalDiscount.toFixed(2)}%` : "—"}
                />
                <Stat
                  label="Original Price"
                  value={calculated && result.valid ? formatMoney(result.original, currency) : "—"}
                />
                <Stat
                  label="After First Discount"
                  value={calculated && result.valid ? formatMoney(result.afterFirst, currency) : "—"}
                />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Shopping tip:</strong> Compare the final sale
                    price, not just the advertised discount percentage, to
                    decide which offer gives you better value.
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
              <h2 className="text-xl font-extrabold text-slate-900">Discount Breakdown</h2>
              <p className="mt-2 text-sm text-slate-500">
                See how each discount changes the original price.
              </p>
            </div>

            {calculated && result.valid ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Step</th>
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Calculation</th>
                      <th className="border-b border-slate-200 px-4 py-4 text-right font-bold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Original Price</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">Starting amount</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-slate-900">{formatMoney(result.original, currency)}</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">First Discount</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-slate-600">{result.firstDiscount}% of original price</td>
                      <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-emerald-600">−{formatMoney(result.original - result.afterFirst, currency)}</td>
                    </tr>
                    {useSecondDiscount && (
                      <tr className="hover:bg-slate-50">
                        <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">Second Discount</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-slate-600">{result.secondDiscount}% of reduced price</td>
                        <td className="border-b border-slate-100 px-4 py-4 text-right font-bold text-emerald-600">−{formatMoney(result.afterFirst - result.finalPrice, currency)}</td>
                      </tr>
                    )}
                    <tr className="bg-blue-50">
                      <td className="px-4 py-4 font-extrabold text-slate-900">Final Sale Price</td>
                      <td className="px-4 py-4 font-semibold text-slate-700">Original price − total savings</td>
                      <td className="px-4 py-4 text-right font-extrabold text-blue-700">{formatMoney(result.finalPrice, currency)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.Tags size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No discount calculated yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter the original price and discount percentage, then click
                  Calculate Discount to see the breakdown here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Discounts</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Understand percentage discounts, sale prices and stacked
                offers so you can compare deals and make informed purchases.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How Is a Discount Calculated?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  A discount is the amount deducted from the original price.
                  Multiply the original price by the discount rate to find the
                  savings, then subtract those savings from the original price.
                </p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">
                  Discount = Original Price × (Discount % ÷ 100)
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How to Find the Sale Price</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Subtract the discount amount from the original price. For
                  example, a 20% discount on ₹2,000 saves ₹400, making the sale
                  price ₹1,600.
                </p>
                <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm font-bold text-blue-800">
                  Sale Price = Original Price − Discount Amount
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Understanding Stacked Discounts</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  When a store offers two discounts, the second discount is
                  usually applied to the already reduced price. For example,
                  20% off followed by 10% off results in a 28% total discount.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Tips for Comparing Offers</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Compare Final Prices</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">A bigger advertised discount does not always mean the lowest final price.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <h4 className="font-bold text-slate-900">Check the Conditions</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Review minimum spend, product exclusions and offer terms before buying.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about discount percentages, sale prices and stacked offers."
            faqs={discountFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}
