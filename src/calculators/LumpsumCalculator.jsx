import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const currencies = [
  { code: "INR", name: "Indian Rupee", locale: "en-IN" },
  { code: "USD", name: "US Dollar", locale: "en-US" },
  { code: "GBP", name: "British Pound", locale: "en-GB" },
  { code: "EUR", name: "Euro", locale: "de-DE" },
  { code: "CAD", name: "Canadian Dollar", locale: "en-CA" },
  { code: "AUD", name: "Australian Dollar", locale: "en-AU" },
  { code: "AED", name: "UAE Dirham", locale: "en-AE" },
  { code: "SGD", name: "Singapore Dollar", locale: "en-SG" },
  { code: "JPY", name: "Japanese Yen", locale: "ja-JP" },
  { code: "CHF", name: "Swiss Franc", locale: "de-CH" },
];

const lumpsumFaqs = [
  {
    q: "What is a Lumpsum Calculator?",
    a: "A Lumpsum Calculator estimates the future value of a one-time investment using an assumed annual rate of return and an investment period.",
  },
  {
    q: "How is the future value of a lumpsum investment calculated?",
    a: "The calculator applies compound growth to the initial investment. It raises one plus the annual return rate to the number of years and multiplies the result by the amount invested.",
  },
  {
    q: "What is the difference between SIP and lumpsum investing?",
    a: "A lumpsum investment puts the full amount into an investment at one time. A SIP invests smaller amounts at regular intervals, such as monthly. Each approach has different cash-flow and market-timing considerations.",
  },
  {
    q: "Are lumpsum investment returns guaranteed?",
    a: "No. The return rate entered is only an assumption for this estimate. Market-linked investments can rise or fall, and the actual value may be higher or lower than the calculated amount.",
  },
  {
    q: "Does a longer investment period increase the estimated value?",
    a: "With a positive assumed return, a longer period allows more time for compounding and increases the projected value. However, actual investment performance is uncertain and losses are possible.",
  },
  {
    q: "Can I use this calculator for different currencies?",
    a: "Yes. Select one of the supported currencies to display your initial investment and estimated future value in that currency. Currency selection changes the display format, not the investment calculation.",
  },
];

function formatMoney(value, currency) {
  const selected =
    currencies.find((item) => item.code === currency) || currencies[0];

  return new Intl.NumberFormat(selected.locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function makePdf(lines) {
  const escapePdfText = (value) =>
    String(value)
      .replace(/[^\x20-\x7E]/g, "?")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");

  const wrappedLines = lines.flatMap((line) => {
    if (line.length <= 88) return [line];
    const words = line.split(" ");
    const rows = [];
    let current = "";
    words.forEach((word) => {
      if ((current + " " + word).trim().length > 88) {
        if (current) rows.push(current);
        current = word;
      } else {
        current = (current + " " + word).trim();
      }
    });
    if (current) rows.push(current);
    return rows;
  });

  const linesPerPage = 48;
  const pageLines = [];
  for (let i = 0; i < wrappedLines.length; i += linesPerPage) {
    pageLines.push(wrappedLines.slice(i, i + linesPerPage));
  }

  const objects = [];
  const pageIds = pageLines.map((_, index) => 4 + index * 2);
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageIds
    .map((id) => `${id} 0 R`)
    .join(" ")}] /Count ${pageIds.length} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";

  pageLines.forEach((page, index) => {
    const pageId = 4 + index * 2;
    const contentId = pageId + 1;
    const commands = ["BT", "/F1 10 Tf", "50 790 Td", "14 TL"];
    page.forEach((line, lineIndex) => {
      if (lineIndex === 0 && index === 0) commands.push("/F1 16 Tf");
      commands.push(`(${escapePdfText(line)}) Tj`, "T*");
      if (lineIndex === 0 && index === 0) commands.push("/F1 10 Tf");
    });
    commands.push("ET");
    const stream = commands.join("\n");
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`;
    objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  });

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let id = 1; id < objects.length; id++) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id++) {
    pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

export default function LumpsumCalculator() {
  const [amountInput, setAmountInput] = useState("500000");
  const [rateInput, setRateInput] = useState("12");
  const [yearsInput, setYearsInput] = useState("10");
  const [currency, setCurrency] = useState("INR");

  const principal = Number(amountInput);
  const annualRate = Number(rateInput);
  const years = Number(yearsInput);

  const validAmount =
    amountInput.trim() !== "" &&
    Number.isFinite(principal) &&
    principal > 0;
  const validRate =
    rateInput.trim() !== "" &&
    Number.isFinite(annualRate) &&
    annualRate >= 0 &&
    annualRate <= 100;
  const validYears =
    yearsInput.trim() !== "" &&
    Number.isInteger(years) &&
    years >= 1 &&
    years <= 50;
  const isValid = validAmount && validRate && validYears;

  const result = useMemo(() => {
    if (!validAmount || !validRate || !validYears) {
      return { invested: 0, returns: 0, futureValue: 0, yearly: [] };
    }

    const yearly = [];
    const annualGrowth = 1 + annualRate / 100;

    for (let year = 1; year <= years; year++) {
      const value = principal * Math.pow(annualGrowth, year);
      yearly.push({
        year,
        invested: principal,
        returns: value - principal,
        value,
      });
    }

    const futureValue = principal * Math.pow(annualGrowth, years);
    return {
      invested: principal,
      futureValue,
      returns: Math.max(0, futureValue - principal),
      yearly,
    };
  }, [principal, annualRate, years, validAmount, validRate, validYears]);

  const investedPercent =
    isValid && result.futureValue > 0
      ? (result.invested / result.futureValue) * 100
      : 0;
  const returnsPercent = 100 - investedPercent;

  const downloadPdfReport = () => {
    if (!isValid) return;

    const number = (value) =>
      Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

    const reportLines = [
      "CALCHUB - LUMPSUM INVESTMENT REPORT",
      "Generated: " + new Date().toLocaleString(),
      "",
      "INVESTMENT DETAILS",
      "Initial investment: " + currency + " " + number(principal),
      "Expected annual return: " + annualRate + "%",
      "Investment period: " + years + " years",
      "Compounding: Annual",
      "",
      "ESTIMATED INVESTMENT SUMMARY",
      "Total invested: " + currency + " " + number(result.invested),
      "Estimated returns: " + currency + " " + number(result.returns),
      "Estimated future value: " + currency + " " + number(result.futureValue),
      "Invested share: " + investedPercent.toFixed(2) + "%",
      "Returns share: " + returnsPercent.toFixed(2) + "%",
      "",
      "YEARLY INVESTMENT GROWTH",
      "Year | Initial investment | Estimated returns | Estimated value",
      ...result.yearly.map(
        (row) =>
          `Year ${row.year} | ${currency} ${number(row.invested)} | ${currency} ${number(row.returns)} | ${currency} ${number(row.value)}`
      ),
      "",
      "Important: This report is an illustration using the assumed annual return entered and annual compounding. Investment returns are not guaranteed. Actual results may differ.",
    ];

    const blob = makePdf(reportLines);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CalcHub-Lumpsum-Investment-Report.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <Header />

      <style>{`
        .lumpsum-info-section {
          background: transparent;
          border: none;
          border-radius: 0;
          padding: 40px 32px;
        }

        @media (max-width: 768px) {
          .lumpsum-info-section {
            padding: 28px 18px;
          }
        }
      `}</style>

      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pt-8 pb-12">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                  INVESTMENT TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Lumpsum Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Estimate how a one-time investment may grow over your chosen
                  investment period through compounding.
                </p>
              </div>

              <div className="mb-7">
                <label
                  htmlFor="lumpsumCurrency"
                  className="mb-2 block text-sm font-bold text-slate-800"
                >
                  Select Currency
                </label>
                <select
                  id="lumpsumCurrency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  {currencies.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.name} ({item.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-7">
                <label
                  htmlFor="initialInvestment"
                  className="mb-2 block text-sm font-bold text-slate-800"
                >
                  Initial Investment ({currency})
                </label>
                <input
                  id="initialInvestment"
                  type="text"
                  inputMode="decimal"
                  placeholder="Enter one-time investment amount"
                  value={amountInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d*\.?\d*$/.test(value)) setAmountInput(value);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-lg font-bold text-blue-700 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Enter the amount you want to invest once.
                </p>
              </div>

              <div className="mb-7">
                <label
                  htmlFor="lumpsumReturn"
                  className="mb-2 block text-sm font-bold text-slate-800"
                >
                  Expected Annual Return (%)
                </label>
                <div className="relative">
                  <input
                    id="lumpsumReturn"
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    placeholder="Example: 12"
                    value={rateInput}
                    onChange={(e) => setRateInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 pr-12 text-lg font-bold text-blue-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">
                    %
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Enter an assumed annual rate between 0% and 100%.
                </p>
              </div>

              <div className="mb-7">
                <label
                  htmlFor="lumpsumPeriod"
                  className="mb-2 block text-sm font-bold text-slate-800"
                >
                  Investment Period (Years)
                </label>
                <input
                  id="lumpsumPeriod"
                  type="number"
                  min="1"
                  max="50"
                  step="1"
                  placeholder="Enter investment period"
                  value={yearsInput}
                  onChange={(e) => setYearsInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-lg font-bold text-blue-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Enter a whole number between 1 and 50 years.
                </p>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm leading-6 text-blue-800">
                  <strong>Note:</strong> This calculator uses annual
                  compounding and an assumed constant rate of return. Actual
                  investment returns can vary and are not guaranteed.
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Your Lumpsum Summary</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    ● Live Estimate
                  </span>
                </div>
                <p className="mt-8 text-sm text-blue-100">
                  Estimated Future Value
                </p>
                <p className="mt-2 break-all text-3xl font-extrabold tabular-nums md:text-4xl">
                  {isValid ? formatMoney(result.futureValue, currency) : "—"}
                </p>
              </div>

              {!isValid && (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  Please enter a positive initial investment, an expected
                  annual return between 0 and 100%, and a period between 1 and
                  50 years.
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat
                  label="Initial Investment"
                  value={isValid ? formatMoney(result.invested, currency) : "—"}
                />
                <Stat
                  label="Estimated Returns"
                  value={isValid ? formatMoney(result.returns, currency) : "—"}
                  green
                />
                <Stat
                  label="Expected Annual Return"
                  value={isValid ? `${annualRate}%` : "—"}
                />
                <Stat
                  label="Investment Period"
                  value={isValid ? `${years} Years` : "—"}
                />
              </div>

              <div className="mt-8">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-800">
                    Invested Amount vs Returns
                  </h3>
                  <span className="text-xs text-slate-500">
                    Estimated Future Value
                  </span>
                </div>

                <div className="flex h-4 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="bg-blue-600 transition-all duration-300"
                    style={{
                      width: `${isValid ? investedPercent : 0}%`,
                    }}
                  />
                  <div
                    className="bg-emerald-500 transition-all duration-300"
                    style={{
                      width: `${isValid ? returnsPercent : 0}%`,
                    }}
                  />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-sm font-semibold text-blue-600">
                      ● Invested
                    </p>
                    <p className="mt-1 break-all text-sm font-bold text-slate-800">
                      {isValid ? formatMoney(result.invested, currency) : "—"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {isValid ? `${investedPercent.toFixed(2)}%` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-600">
                      ● Returns
                    </p>
                    <p className="mt-1 break-all text-sm font-bold text-slate-800">
                      {isValid ? formatMoney(result.returns, currency) : "—"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {isValid ? `${returnsPercent.toFixed(2)}%` : ""}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={downloadPdfReport}
                  disabled={!isValid}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  <Icons.Download size={19} />
                  Download PDF Report
                </button>
              </div>
            </section>
          </div>

          <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5">
              <h2 className="text-xl font-extrabold text-slate-900">
                Yearly Investment Growth Breakdown
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                View how your one-time investment and estimated returns may
                grow at the end of each year.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-4 py-4">Year</th>
                    <th className="px-4 py-4 text-right">Initial Investment</th>
                    <th className="px-4 py-4 text-right">Estimated Returns</th>
                    <th className="px-4 py-4 text-right">Estimated Value</th>
                  </tr>
                </thead>
                <tbody>
                  {isValid &&
                    result.yearly.map((row) => (
                      <tr
                        key={row.year}
                        className="border-b border-slate-100 transition hover:bg-blue-50/50"
                      >
                        <td className="px-4 py-4 font-semibold text-slate-800">
                          Year {row.year}
                        </td>
                        <td className="px-4 py-4 text-right tabular-nums">
                          {formatMoney(row.invested, currency)}
                        </td>
                        <td className="px-4 py-4 text-right tabular-nums text-emerald-600">
                          {formatMoney(row.returns, currency)}
                        </td>
                        <td className="px-4 py-4 text-right font-semibold tabular-nums">
                          {formatMoney(row.value, currency)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {!isValid && (
                <p className="py-8 text-center text-sm text-slate-500">
                  Enter valid investment details to view the growth breakdown.
                </p>
              )}
            </div>
          </section>

          <section className="lumpsum-info-section mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900 md:text-3xl">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Lumpsum</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Learn how one-time investing works, how compound growth is
                estimated and which factors can influence the future value of
                your investment.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
                <h3 className="mt-1 text-xl font-bold text-slate-900">
                  How Does a Lumpsum Investment Work?
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">
                  A lumpsum investment means investing a single amount at one
                  time instead of spreading contributions across regular
                  instalments. The investment value may grow or decline
                  depending on the performance of the chosen asset. When
                  returns are reinvested, compounding can increase the value
                  over time. Market performance is not predictable.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
                <h3 className="text-xl font-bold text-slate-900">
                  How Is Lumpsum Future Value Calculated?
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The estimated future value is calculated by multiplying the
                  initial investment by one plus the annual return rate,
                  raised to the number of years. This calculator assumes the
                  same annual return for each year and annual compounding.
                </p>
                <div className="mt-5 overflow-x-auto rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="whitespace-nowrap text-center text-sm font-extrabold text-blue-800">
                    FV = P × (1 + r)ⁿ
                  </p>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p>
                    <strong>FV:</strong> Estimated future value
                  </p>
                  <p>
                    <strong>P:</strong> Initial investment amount
                  </p>
                  <p>
                    <strong>r:</strong> Annual rate of return (decimal)
                  </p>
                  <p>
                    <strong>n:</strong> Investment period in years
                  </p>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">
                  Factors That Affect Your Lumpsum Returns
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The projected value depends on the initial amount, assumed
                  annual return and investment duration. A larger initial
                  investment increases the amount exposed to potential growth.
                  A higher assumed rate produces a higher illustration, while
                  a longer period gives compounding more time to work. Actual
                  returns can vary and may be negative.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">
                      Initial Investment
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      The amount invested at the beginning. It forms the base
                      on which potential returns are calculated.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">
                      Expected Return
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      The assumed annual growth rate used in the estimate.
                      Actual investment performance can differ.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">
                      Investment Period
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      The length of time the investment remains invested.
                      More time may allow compounding to have a greater effect.
                    </p>
                  </div>
                </div>
              </article>
            </div>

            <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-5">
              <h3 className="font-bold text-amber-900">
                Important Information
              </h3>
              <p className="mt-2 text-sm leading-7 text-amber-800">
                This calculator provides an illustration based on a constant
                assumed annual return and annual compounding. It does not
                predict or guarantee investment performance. Market-linked
                investments can lose value. Review investment risks and seek
                qualified advice where appropriate.
              </p>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about lumpsum investing, compounding, and estimated returns."
            faqs={lumpsumFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}

function Stat({ label, value, green }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p
        className={`mt-2 break-words text-lg font-extrabold tabular-nums ${
          green ? "text-emerald-600" : "text-slate-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
