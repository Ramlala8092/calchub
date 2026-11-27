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

const compoundingOptions = [
  { value: "1", label: "Annually" },
  { value: "2", label: "Half-yearly" },
  { value: "4", label: "Quarterly" },
  { value: "12", label: "Monthly" },
];

const fdFaqs = [
  {
    q: "What is an FD Calculator?",
    a: "An FD Calculator estimates the maturity amount and interest earned on a fixed deposit using the deposit amount, interest rate, investment period, and compounding frequency.",
  },
  {
    q: "How is fixed deposit interest calculated?",
    a: "For a cumulative fixed deposit, compound interest is commonly estimated using the principal, annual interest rate, compounding frequency, and tenure. The exact method and payout terms depend on the bank or financial institution.",
  },
  {
    q: "What is compounding frequency in an FD?",
    a: "Compounding frequency is how often interest is added to the deposit balance. This calculator lets you estimate annual, half-yearly, quarterly, or monthly compounding.",
  },
  {
    q: "Is the maturity amount guaranteed by this calculator?",
    a: "No. This is an estimate based on the rate and compounding frequency you enter. The actual maturity amount depends on the bank's terms, applicable taxes, deposit rules, and any changes or special conditions.",
  },
  {
    q: "Can I calculate FD interest for different currencies?",
    a: "Yes. Select a supported currency to display the deposit amount, estimated interest, and maturity value in that currency. Currency selection changes the display format, not the calculation.",
  },
  {
    q: "What is the difference between cumulative and non-cumulative FD?",
    a: "In a cumulative FD, interest is reinvested and paid with the principal at maturity. In a non-cumulative FD, interest is paid out periodically, such as monthly, quarterly, or annually. This calculator estimates a cumulative FD.",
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
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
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

export default function FdCalculator() {
  const [amountInput, setAmountInput] = useState("500000");
  const [rateInput, setRateInput] = useState("7");
  const [yearsInput, setYearsInput] = useState("5");
  const [frequency, setFrequency] = useState("4");
  const [currency, setCurrency] = useState("INR");

  const principal = Number(amountInput);
  const annualRate = Number(rateInput);
  const years = Number(yearsInput);
  const compoundsPerYear = Number(frequency);

  const validAmount =
    amountInput.trim() !== "" && Number.isFinite(principal) && principal > 0;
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
    if (!isValid) {
      return { invested: 0, maturity: 0, interest: 0, yearly: [] };
    }

    const ratePerPeriod = annualRate / 100 / compoundsPerYear;
    const periodsPerYear = compoundsPerYear;
    const yearly = [];

    for (let year = 1; year <= years; year++) {
      const periods = periodsPerYear * year;
      const maturity = principal * Math.pow(1 + ratePerPeriod, periods);
      yearly.push({
        year,
        invested: principal,
        interest: maturity - principal,
        maturity,
      });
    }

    const maturity =
      principal *
      Math.pow(1 + ratePerPeriod, compoundsPerYear * years);

    return {
      invested: principal,
      maturity,
      interest: maturity - principal,
      yearly,
    };
  }, [principal, annualRate, years, compoundsPerYear, isValid]);

  const investedPercent =
    isValid && result.maturity > 0
      ? (result.invested / result.maturity) * 100
      : 0;
  const interestPercent = 100 - investedPercent;
  const selectedFrequency =
    compoundingOptions.find((item) => item.value === frequency)?.label ||
    "Quarterly";

  const downloadPdfReport = () => {
    if (!isValid) return;

    const number = (value) =>
      Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

    const reportLines = [
      "CALCHUB - FIXED DEPOSIT REPORT",
      "Generated: " + new Date().toLocaleString(),
      "",
      "DEPOSIT DETAILS",
      "Deposit amount: " + currency + " " + number(principal),
      "Annual interest rate: " + annualRate + "%",
      "Deposit tenure: " + years + " years",
      "Compounding frequency: " + selectedFrequency,
      "",
      "ESTIMATED MATURITY SUMMARY",
      "Principal amount: " + currency + " " + number(result.invested),
      "Estimated interest earned: " + currency + " " + number(result.interest),
      "Estimated maturity value: " + currency + " " + number(result.maturity),
      "Principal share: " + investedPercent.toFixed(2) + "%",
      "Interest share: " + interestPercent.toFixed(2) + "%",
      "",
      "YEARLY MATURITY BREAKDOWN",
      "Year | Principal | Estimated interest | Maturity value",
      ...result.yearly.map(
        (row) =>
          `Year ${row.year} | ${currency} ${number(row.invested)} | ${currency} ${number(row.interest)} | ${currency} ${number(row.maturity)}`
      ),
      "",
      "Important: This report is an estimate for a cumulative fixed deposit using the selected compounding frequency. Actual bank calculations, payout terms, taxes and applicable rules may differ.",
    ];

    const blob = makePdf(reportLines);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CalcHub-FD-Maturity-Report.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <Header />

      <style>{`
        .fd-info-section {
          background: transparent;
          border: none;
          border-radius: 0;
          padding: 40px 32px;
        }

        @media (max-width: 768px) {
          .fd-info-section {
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
                  SAVINGS TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  FD Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Calculate the estimated interest and maturity value of your
                  cumulative fixed deposit.
                </p>
              </div>

              <div className="mb-7">
                <label htmlFor="fdCurrency" className="mb-2 block text-sm font-bold text-slate-800">
                  Select Currency
                </label>
                <select
                  id="fdCurrency"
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
                <label htmlFor="fdAmount" className="mb-2 block text-sm font-bold text-slate-800">
                  Deposit Amount ({currency})
                </label>
                <input
                  id="fdAmount"
                  type="text"
                  inputMode="decimal"
                  placeholder="Enter deposit amount"
                  value={amountInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d*\.?\d*$/.test(value)) setAmountInput(value);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-lg font-bold text-blue-700 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Enter the one-time amount you plan to deposit.
                </p>
              </div>

              <div className="mb-7">
                <label htmlFor="fdRate" className="mb-2 block text-sm font-bold text-slate-800">
                  Annual Interest Rate (%)
                </label>
                <div className="relative">
                  <input
                    id="fdRate"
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
                  Enter the annual rate offered by your bank or institution.
                </p>
              </div>

              <div className="mb-7">
                <label htmlFor="fdTenure" className="mb-2 block text-sm font-bold text-slate-800">
                  Deposit Tenure (Years)
                </label>
                <input
                  id="fdTenure"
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

              <div className="mb-7">
                <label htmlFor="fdFrequency" className="mb-2 block text-sm font-bold text-slate-800">
                  Interest Compounding Frequency
                </label>
                <select
                  id="fdFrequency"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  {compoundingOptions.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-slate-500">
                  Choose how often interest is added to the deposit balance.
                </p>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm leading-6 text-blue-800">
                  <strong>Note:</strong> This calculator estimates a cumulative
                  FD using compound interest. Bank-specific terms, day-count
                  rules, taxes and premature withdrawal conditions are not
                  included.
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Your FD Summary</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    ● Live Estimate
                  </span>
                </div>
                <p className="mt-8 text-sm text-blue-100">Estimated Maturity Value</p>
                <p className="mt-2 break-all text-3xl font-extrabold tabular-nums md:text-4xl">
                  {isValid ? formatMoney(result.maturity, currency) : "—"}
                </p>
              </div>

              {!isValid && (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  Enter a positive deposit amount, an annual interest rate
                  between 0 and 100%, and a tenure between 1 and 50 years.
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Deposit Amount" value={isValid ? formatMoney(result.invested, currency) : "—"} />
                <Stat label="Total Interest" value={isValid ? formatMoney(result.interest, currency) : "—"} green />
                <Stat label="Interest Rate" value={isValid ? `${annualRate}% p.a.` : "—"} />
                <Stat label="Compounding" value={isValid ? selectedFrequency : "—"} />
              </div>

              <div className="mt-8">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-800">Principal vs Interest</h3>
                  <span className="text-xs text-slate-500">Maturity Value</span>
                </div>
                <div className="flex h-4 overflow-hidden rounded-full bg-slate-100">
                  <div className="bg-blue-600 transition-all duration-300" style={{ width: `${isValid ? investedPercent : 0}%` }} />
                  <div className="bg-emerald-500 transition-all duration-300" style={{ width: `${isValid ? interestPercent : 0}%` }} />
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-sm font-semibold text-blue-600">● Principal</p>
                    <p className="mt-1 break-all text-sm font-bold text-slate-800">{isValid ? formatMoney(result.invested, currency) : "—"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-600">● Interest</p>
                    <p className="mt-1 break-all text-sm font-bold text-slate-800">{isValid ? formatMoney(result.interest, currency) : "—"}</p>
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
              <h2 className="text-xl font-extrabold text-slate-900">Yearly FD Maturity Breakdown</h2>
              <p className="mt-2 text-sm text-slate-500">
                See the estimated deposit value and interest accumulated at the end of each year.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-4 py-4">Year</th>
                    <th className="px-4 py-4 text-right">Principal</th>
                    <th className="px-4 py-4 text-right">Interest Earned</th>
                    <th className="px-4 py-4 text-right">Maturity Value</th>
                  </tr>
                </thead>
                <tbody>
                  {isValid && result.yearly.map((row) => (
                    <tr key={row.year} className="border-b border-slate-100 transition hover:bg-blue-50/50">
                      <td className="px-4 py-4 font-semibold text-slate-800">Year {row.year}</td>
                      <td className="px-4 py-4 text-right tabular-nums">{formatMoney(row.invested, currency)}</td>
                      <td className="px-4 py-4 text-right tabular-nums text-emerald-600">{formatMoney(row.interest, currency)}</td>
                      <td className="px-4 py-4 text-right font-semibold tabular-nums">{formatMoney(row.maturity, currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!isValid && <p className="py-8 text-center text-sm text-slate-500">Enter valid FD details to view the breakdown.</p>}
            </div>
          </section>

          <section className="fd-info-section mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900 md:text-3xl">
                Everything You Need to Know <span className="text-blue-600">About Fixed Deposits</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Understand how fixed deposits work, how compound interest affects your maturity amount, and what to consider before choosing an FD.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
                <h3 className="mt-1 text-xl font-bold text-slate-900">How Does a Fixed Deposit Work?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">
                  A fixed deposit allows you to place a lump sum with a bank or financial institution for a chosen tenure at an agreed interest rate. In a cumulative FD, interest is added to the deposit according to the compounding schedule, and the principal plus accumulated interest is paid at maturity, subject to the provider's terms.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
                <h3 className="text-xl font-bold text-slate-900">How Is FD Maturity Calculated?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  For a cumulative deposit with periodic compounding, the principal is multiplied by one plus the periodic interest rate, raised to the total number of compounding periods.
                </p>
                <div className="mt-5 overflow-x-auto rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="whitespace-nowrap text-center text-sm font-extrabold text-blue-800">
                    A = P × (1 + r/n)ⁿᵗ
                  </p>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p><strong>A:</strong> Estimated maturity amount</p>
                  <p><strong>P:</strong> Initial deposit amount</p>
                  <p><strong>r:</strong> Annual interest rate in decimal</p>
                  <p><strong>n:</strong> Compounding periods per year</p>
                  <p><strong>t:</strong> Tenure in years</p>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Factors That Affect FD Returns</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The maturity amount depends on the deposit principal, interest rate, tenure and compounding frequency. Bank-specific terms, deposit type, tax treatment and premature withdrawal rules can also affect the amount you ultimately receive.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Deposit Amount</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">The initial principal placed in the fixed deposit.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Interest Rate</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">The annual rate offered for the selected deposit and tenure.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Tenure & Compounding</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">The time invested and how frequently interest is added to the balance.</p>
                  </div>
                </div>
              </article>
            </div>

            <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-5">
              <h3 className="font-bold text-amber-900">Important Information</h3>
              <p className="mt-2 text-sm leading-7 text-amber-800">
                This calculator provides an estimate for a cumulative FD using the selected compounding frequency. Actual bank calculations may use specific day-count conventions, payout schedules and rounding rules. Taxes, TDS, fees and premature withdrawal penalties are not included. Check the institution's terms before investing.
              </p>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about fixed deposits, FD interest, compounding, and maturity value."
            faqs={fdFaqs}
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
