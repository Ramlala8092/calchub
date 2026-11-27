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

const swpFaqs = [
  {
    q: "What is an SWP Calculator?",
    a: "An SWP Calculator estimates how a mutual fund or investment corpus may change when you withdraw a fixed amount at regular intervals, usually every month, while the remaining balance earns an assumed return.",
  },
  {
    q: "How is the remaining SWP balance calculated?",
    a: "For this estimate, the assumed monthly return is applied to the balance at the start of each month, and the monthly withdrawal is then deducted. The process repeats for each month in the selected period, or until the balance is exhausted.",
  },
  {
    q: "Can I withdraw a fixed amount every month?",
    a: "Yes. Enter the monthly withdrawal amount you want to estimate. The calculator shows the projected withdrawals and the remaining balance, if any, based on the assumed return.",
  },
  {
    q: "Are SWP returns or withdrawals guaranteed?",
    a: "No. SWP is a withdrawal facility, not a guarantee of returns or capital protection. Actual investment values can fluctuate, and market losses or fees may affect how long the corpus lasts.",
  },
  {
    q: "What happens if my monthly withdrawal is too high?",
    a: "If withdrawals are large compared with the corpus and investment growth, the balance may be exhausted before the selected period ends. The calculator indicates when the estimated corpus runs out.",
  },
  {
    q: "What is the difference between SIP and SWP?",
    a: "A SIP generally invests a fixed amount regularly, while an SWP withdraws a fixed amount regularly from an existing investment. SIP is used to build an investment, while SWP is commonly used to draw money from a corpus.",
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

export default function SwpCalculator() {
  const [corpusInput, setCorpusInput] = useState("2500000");
  const [withdrawalInput, setWithdrawalInput] = useState("20000");
  const [rateInput, setRateInput] = useState("8");
  const [yearsInput, setYearsInput] = useState("10");
  const [currency, setCurrency] = useState("INR");

  const corpus = Number(corpusInput);
  const monthlyWithdrawal = Number(withdrawalInput);
  const annualRate = Number(rateInput);
  const years = Number(yearsInput);

  const validCorpus =
    corpusInput.trim() !== "" && Number.isFinite(corpus) && corpus > 0;
  const validWithdrawal =
    withdrawalInput.trim() !== "" &&
    Number.isFinite(monthlyWithdrawal) &&
    monthlyWithdrawal > 0;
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
  const isValid = validCorpus && validWithdrawal && validRate && validYears;

  const result = useMemo(() => {
    if (!validCorpus || !validWithdrawal || !validRate || !validYears) {
      return {
        initialCorpus: 0,
        totalWithdrawn: 0,
        remainingCorpus: 0,
        exhausted: false,
        exhaustionMonth: null,
        yearly: [],
        actualMonths: 0,
      };
    }

    const totalMonths = years * 12;
    const monthlyRate = annualRate / 1200;
    let balance = corpus;
    let totalWithdrawn = 0;
    let actualMonths = 0;
    let exhaustionMonth = null;
    const yearly = [];

    for (let year = 1; year <= years; year++) {
      let yearWithdrawn = 0;
      let monthsInYear = 0;

      for (let month = 1; month <= 12; month++) {
        const monthNumber = (year - 1) * 12 + month;
        if (monthNumber > totalMonths || balance <= 0) break;

        balance *= 1 + monthlyRate;
        const withdrawal = Math.min(monthlyWithdrawal, balance);
        balance -= withdrawal;
        totalWithdrawn += withdrawal;
        yearWithdrawn += withdrawal;
        actualMonths += 1;
        monthsInYear += 1;

        if (balance <= 0.000001) {
          balance = 0;
          exhaustionMonth = monthNumber;
          break;
        }
      }

      yearly.push({
        year,
        withdrawn: totalWithdrawn,
        yearWithdrawn,
        balance,
        monthsInYear,
      });

      if (balance <= 0) break;
    }

    return {
      initialCorpus: corpus,
      totalWithdrawn,
      remainingCorpus: balance,
      exhausted: balance <= 0 && actualMonths < totalMonths,
      exhaustionMonth,
      yearly,
      actualMonths,
    };
  }, [corpus, monthlyWithdrawal, annualRate, years, validCorpus, validWithdrawal, validRate, validYears]);

  const withdrawalPercent =
    isValid && result.initialCorpus > 0
      ? Math.min(100, (result.totalWithdrawn / result.initialCorpus) * 100)
      : 0;
  const remainingPercent =
    isValid && result.initialCorpus > 0
      ? Math.min(100, (result.remainingCorpus / result.initialCorpus) * 100)
      : 0;

  const downloadPdfReport = () => {
    if (!isValid) return;

    const number = (value) =>
      Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

    const reportLines = [
      "CALCHUB - SYSTEMATIC WITHDRAWAL PLAN REPORT",
      "Generated: " + new Date().toLocaleString(),
      "",
      "WITHDRAWAL DETAILS",
      "Initial investment corpus: " + currency + " " + number(corpus),
      "Monthly withdrawal: " + currency + " " + number(monthlyWithdrawal),
      "Expected annual return: " + annualRate + "%",
      "Withdrawal period: " + years + " years",
      "Withdrawal timing: Monthly, after estimated monthly growth",
      "",
      "ESTIMATED SWP SUMMARY",
      "Initial corpus: " + currency + " " + number(result.initialCorpus),
      "Total withdrawn: " + currency + " " + number(result.totalWithdrawn),
      "Estimated remaining corpus: " + currency + " " + number(result.remainingCorpus),
      "Months funded: " + result.actualMonths,
      result.exhaustionMonth
        ? "Estimated corpus exhaustion: Month " + result.exhaustionMonth
        : "Estimated corpus exhaustion: Not reached in selected period",
      "",
      "YEARLY WITHDRAWAL AND BALANCE",
      "Year | Withdrawn in year | Cumulative withdrawn | Closing balance",
      ...result.yearly.map(
        (row) =>
          `Year ${row.year} | ${currency} ${number(row.yearWithdrawn)} | ${currency} ${number(row.withdrawn)} | ${currency} ${number(row.balance)}`
      ),
      "",
      "Important: This is an illustration based on a constant assumed annual return converted to a monthly rate. Actual investment returns fluctuate. Taxes, fees, exit loads and timing effects are not included. SWP withdrawals and capital are not guaranteed.",
    ];

    const blob = makePdf(reportLines);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CalcHub-SWP-Withdrawal-Report.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <Header />

      <style>{`
        .swp-info-section {
          background: transparent;
          border: none;
          border-radius: 0;
          padding: 40px 32px;
        }

        @media (max-width: 768px) {
          .swp-info-section {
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
                  SWP Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Estimate how long your investment corpus may last when you
                  withdraw a fixed amount regularly.
                </p>
              </div>

              <div className="mb-7">
                <label htmlFor="swpCurrency" className="mb-2 block text-sm font-bold text-slate-800">
                  Select Currency
                </label>
                <select
                  id="swpCurrency"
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
                <label htmlFor="swpCorpus" className="mb-2 block text-sm font-bold text-slate-800">
                  Initial Investment Corpus ({currency})
                </label>
                <input
                  id="swpCorpus"
                  type="text"
                  inputMode="decimal"
                  placeholder="Enter initial investment"
                  value={corpusInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d*\.?\d*$/.test(value)) setCorpusInput(value);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-lg font-bold text-blue-700 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  The total amount available before starting withdrawals.
                </p>
              </div>

              <div className="mb-7">
                <label htmlFor="swpWithdrawal" className="mb-2 block text-sm font-bold text-slate-800">
                  Monthly Withdrawal ({currency})
                </label>
                <input
                  id="swpWithdrawal"
                  type="text"
                  inputMode="decimal"
                  placeholder="Enter monthly withdrawal"
                  value={withdrawalInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d*\.?\d*$/.test(value)) setWithdrawalInput(value);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-lg font-bold text-blue-700 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  The amount you plan to withdraw every month.
                </p>
              </div>

              <div className="mb-7">
                <label htmlFor="swpReturn" className="mb-2 block text-sm font-bold text-slate-800">
                  Expected Annual Return (%)
                </label>
                <div className="relative">
                  <input
                    id="swpReturn"
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={rateInput}
                    onChange={(e) => setRateInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 pr-12 text-lg font-bold text-blue-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">%</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Enter an assumed annual rate between 0% and 100%.
                </p>
              </div>

              <div className="mb-7">
                <label htmlFor="swpPeriod" className="mb-2 block text-sm font-bold text-slate-800">
                  Withdrawal Period (Years)
                </label>
                <input
                  id="swpPeriod"
                  type="number"
                  min="1"
                  max="50"
                  step="1"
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
                  <strong>Note:</strong> This estimate applies the assumed
                  monthly return first and then deducts each monthly
                  withdrawal. Actual market returns can vary significantly.
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Your SWP Summary</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    ● Live Estimate
                  </span>
                </div>
                <p className="mt-8 text-sm text-blue-100">Estimated Remaining Corpus</p>
                <p className="mt-2 break-all text-3xl font-extrabold tabular-nums md:text-4xl">
                  {isValid ? formatMoney(result.remainingCorpus, currency) : "—"}
                </p>
              </div>

              {!isValid && (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  Enter a positive corpus and monthly withdrawal, an expected
                  annual return between 0 and 100%, and a period between 1 and
                  50 years.
                </div>
              )}

              {isValid && result.exhausted && (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  <strong>Corpus exhausted:</strong> Based on these assumptions,
                  the investment corpus is estimated to run out in month{" "}
                  {result.exhaustionMonth}. Withdrawals cannot continue for the
                  full selected period.
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Initial Corpus" value={isValid ? formatMoney(result.initialCorpus, currency) : "—"} />
                <Stat label="Total Withdrawn" value={isValid ? formatMoney(result.totalWithdrawn, currency) : "—"} green />
                <Stat label="Monthly Withdrawal" value={isValid ? formatMoney(monthlyWithdrawal, currency) : "—"} />
                <Stat label="Months Funded" value={isValid ? `${result.actualMonths} Months` : "—"} />
              </div>

              <div className="mt-8">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-800">Withdrawn vs Remaining</h3>
                  <span className="text-xs text-slate-500">Compared with initial corpus</span>
                </div>
                <div className="flex h-4 overflow-hidden rounded-full bg-slate-100">
                  <div className="bg-blue-600 transition-all duration-300" style={{ width: `${isValid ? withdrawalPercent : 0}%` }} />
                  <div className="bg-emerald-500 transition-all duration-300" style={{ width: `${isValid ? remainingPercent : 0}%` }} />
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-sm font-semibold text-blue-600">● Total Withdrawn</p>
                    <p className="mt-1 break-all text-sm font-bold text-slate-800">{isValid ? formatMoney(result.totalWithdrawn, currency) : "—"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-600">● Remaining Corpus</p>
                    <p className="mt-1 break-all text-sm font-bold text-slate-800">{isValid ? formatMoney(result.remainingCorpus, currency) : "—"}</p>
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
              <h2 className="text-xl font-extrabold text-slate-900">Yearly SWP Withdrawal Breakdown</h2>
              <p className="mt-2 text-sm text-slate-500">
                Review yearly withdrawals and the projected corpus balance at each year end.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-4 py-4">Year</th>
                    <th className="px-4 py-4 text-right">Withdrawn This Year</th>
                    <th className="px-4 py-4 text-right">Total Withdrawn</th>
                    <th className="px-4 py-4 text-right">Closing Corpus</th>
                  </tr>
                </thead>
                <tbody>
                  {isValid && result.yearly.map((row) => (
                    <tr key={row.year} className="border-b border-slate-100 transition hover:bg-blue-50/50">
                      <td className="px-4 py-4 font-semibold text-slate-800">Year {row.year}</td>
                      <td className="px-4 py-4 text-right tabular-nums">{formatMoney(row.yearWithdrawn, currency)}</td>
                      <td className="px-4 py-4 text-right tabular-nums">{formatMoney(row.withdrawn, currency)}</td>
                      <td className="px-4 py-4 text-right font-semibold tabular-nums">{formatMoney(row.balance, currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!isValid && <p className="py-8 text-center text-sm text-slate-500">Enter valid SWP details to view the breakdown.</p>}
            </div>
          </section>

          <section className="swp-info-section mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900 md:text-3xl">
                Everything You Need to Know <span className="text-blue-600">About SWP</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Learn how a Systematic Withdrawal Plan works, how regular withdrawals affect an investment corpus, and which factors influence how long your money may last.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
                <h3 className="mt-1 text-xl font-bold text-slate-900">How Does an SWP Work?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">
                  A Systematic Withdrawal Plan allows an investor to withdraw a chosen amount from an investment at regular intervals. The remaining balance stays invested and may continue to earn returns or experience losses. Each withdrawal reduces the corpus, while investment performance changes its value over time.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
                <h3 className="text-xl font-bold text-slate-900">How Is an SWP Estimate Calculated?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  This calculator converts the assumed annual return into a monthly rate. It applies one month of estimated growth to the current balance and then deducts the scheduled withdrawal. This sequence repeats monthly until the selected period ends or the corpus is exhausted.
                </p>
                <div className="mt-5 overflow-x-auto rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="whitespace-nowrap text-center text-sm font-extrabold text-blue-800">
                    Closing Balance = (Opening Balance × (1 + r)) − Withdrawal
                  </p>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p><strong>r:</strong> Assumed monthly rate of return</p>
                  <p><strong>Withdrawal:</strong> Fixed monthly amount, limited to the available balance</p>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Factors That Affect Your SWP Corpus</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The estimated remaining corpus depends on your starting amount, withdrawal size, assumed return and withdrawal duration. Larger or more frequent withdrawals can deplete the corpus faster. Investment losses, fees, taxes and the sequence of market returns can also affect the actual outcome.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Initial Corpus</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">The starting investment available to support future withdrawals.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Withdrawal Amount</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">The amount taken out at each interval. Higher withdrawals use up the corpus faster.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Investment Returns</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Actual returns fluctuate and may be positive or negative, affecting the remaining balance.</p>
                  </div>
                </div>
              </article>
            </div>

            <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-5">
              <h3 className="font-bold text-amber-900">Important Information</h3>
              <p className="mt-2 text-sm leading-7 text-amber-800">
                This calculator is an educational illustration using a constant assumed monthly return. Actual investment returns are market-linked and may vary. Taxes, fees, exit loads and changes in market value are not included. The calculator does not guarantee that the corpus will last for the selected period.
              </p>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about SWP withdrawals, investment corpus, and estimated returns."
            faqs={swpFaqs}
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
      <p className={`mt-2 break-words text-lg font-extrabold tabular-nums ${green ? "text-emerald-600" : "text-slate-900"}`}>
        {value}
      </p>
    </div>
  );
}
