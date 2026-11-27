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

const sipFaqs = [
    {
        q: "What is a SIP Calculator?",
        a: "A SIP Calculator estimates the future value of regular investments made at fixed intervals, usually every month, based on an assumed annual rate of return and investment duration.",
    },
    {
        q: "How is SIP maturity value calculated?",
        a: "The calculator uses the monthly investment, expected monthly return and total number of monthly instalments to estimate the future value of your SIP. Returns are compounded monthly in this estimate.",
    },
    {
        q: "Can I change my monthly SIP amount?",
        a: "Yes. Enter any monthly investment amount in the calculator. You can change it to compare how investing more or less each month may affect the estimated maturity value.",
    },
    {
        q: "Are SIP returns guaranteed?",
        a: "No. SIP is a method of investing regularly, not a guaranteed-return product. Actual mutual fund returns depend on market performance and may be higher or lower than the assumed rate.",
    },
    {
        q: "Does investing for a longer period increase SIP returns?",
        a: "A longer investment period gives contributions more time to potentially compound. However, market-linked returns are uncertain and a longer period does not guarantee a profit.",
    },
    {
        q: "What is the difference between invested amount and estimated returns?",
        a: "Invested amount is the total money you contribute through monthly instalments. Estimated returns are the projected growth above your contributions, and the maturity value is their combined total.",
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

export default function SipCalculator() {
    const [monthlyInput, setMonthlyInput] = useState("5000");
    const [rateInput, setRateInput] = useState("12");
    const [yearsInput, setYearsInput] = useState("10");
    const [currency, setCurrency] = useState("INR");

    const monthlyInvestment = Number(monthlyInput);
    const annualRate = Number(rateInput);
    const years = Number(yearsInput);

    const validMonthly =
        monthlyInput.trim() !== "" &&
        Number.isFinite(monthlyInvestment) &&
        monthlyInvestment > 0;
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
    const isValid = validMonthly && validRate && validYears;

    const result = useMemo(() => {
        if (!validMonthly || !validRate || !validYears) {
            return { invested: 0, returns: 0, futureValue: 0, yearly: [] };
        }

        const months = years * 12;
        const monthlyRate = annualRate / 1200;
        const yearly = [];
        let balance = 0;
        let investedSoFar = 0;

        for (let year = 1; year <= years; year++) {
            let yearInvestment = 0;
            for (let month = 0; month < 12; month++) {
                balance *= 1 + monthlyRate;
                balance += monthlyInvestment;
                investedSoFar += monthlyInvestment;
                yearInvestment += monthlyInvestment;
            }

            yearly.push({
                year,
                invested: investedSoFar,
                yearInvestment,
                value: balance,
                returns: balance - investedSoFar,
            });
        }

        const invested = monthlyInvestment * months;
        const futureValue = balance;
        return {
            invested,
            futureValue,
            returns: Math.max(0, futureValue - invested),
            yearly,
        };
    }, [monthlyInvestment, annualRate, years, validMonthly, validRate, validYears]);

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
            "CALCHUB - SIP INVESTMENT REPORT",
            "Generated: " + new Date().toLocaleString(),
            "",
            "INVESTMENT DETAILS",
            "Monthly SIP amount: " + currency + " " + number(monthlyInvestment),
            "Expected annual return: " + annualRate + "%",
            "Investment period: " + years + " years",
            "Total instalments: " + years * 12,
            "",
            "ESTIMATED SIP SUMMARY",
            "Total invested: " + currency + " " + number(result.invested),
            "Estimated returns: " + currency + " " + number(result.returns),
            "Estimated maturity value: " + currency + " " + number(result.futureValue),
            "Invested share: " + investedPercent.toFixed(2) + "%",
            "Returns share: " + returnsPercent.toFixed(2) + "%",
            "",
            "YEARLY INVESTMENT GROWTH",
            "Year | Total invested | Estimated returns | Estimated value",
            ...result.yearly.map(
                (row) =>
                    `Year ${row.year} | ${currency} ${number(row.invested)} | ${currency} ${number(row.returns)} | ${currency} ${number(row.value)}`
            ),
            "",
            "Important: This report is an illustration based on the expected annual return entered. SIP and mutual fund returns are market-linked and are not guaranteed. Actual results may differ.",
        ];

        const blob = makePdf(reportLines);
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "CalcHub-SIP-Investment-Report.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <>
            <Header />

            <style>{`
        .sip-info-section {
          background: transparent;
          border: none;
          border-radius: 0;
          padding: 40px 32px;
        }

        @media (max-width: 768px) {
          .sip-info-section {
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
                                    SIP Calculator
                                </h1>
                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    Estimate how your monthly investments may grow over time with
                                    the power of compounding.
                                </p>
                            </div>

                            <div className="mb-7">
                                <label
                                    htmlFor="sipCurrency"
                                    className="mb-2 block text-sm font-bold text-slate-800"
                                >
                                    Select Currency
                                </label>
                                <select
                                    id="sipCurrency"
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
                                    htmlFor="monthlyInvestment"
                                    className="mb-2 block text-sm font-bold text-slate-800"
                                >
                                    Monthly Investment ({currency})
                                </label>
                                <input
                                    id="monthlyInvestment"
                                    type="text"
                                    inputMode="decimal"
                                    placeholder="Enter monthly SIP amount"
                                    value={monthlyInput}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (/^\d*\.?\d*$/.test(value)) setMonthlyInput(value);
                                    }}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-lg font-bold text-blue-700 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                                <p className="mt-2 text-xs text-slate-500">
                                    Enter the amount you plan to invest every month.
                                </p>
                            </div>

                            <div className="mb-7">
                                <label
                                    htmlFor="expectedReturn"
                                    className="mb-2 block text-sm font-bold text-slate-800"
                                >
                                    Expected Annual Return (%)
                                </label>
                                <div className="relative">
                                    <input
                                        id="expectedReturn"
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
                                    htmlFor="investmentPeriod"
                                    className="mb-2 block text-sm font-bold text-slate-800"
                                >
                                    Investment Period (Years)
                                </label>
                                <input
                                    id="investmentPeriod"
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
                                    <strong>Note:</strong> This calculator provides an
                                    illustration using a constant assumed monthly return. Actual
                                    market-linked investment returns can vary.
                                </p>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
                            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h2 className="text-xl font-bold">Your SIP Summary</h2>
                                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                                        ● Live Estimate
                                    </span>
                                </div>
                                <p className="mt-8 text-sm text-blue-100">
                                    Estimated Maturity Value
                                </p>
                                <p className="mt-2 break-all text-3xl font-extrabold tabular-nums md:text-4xl">
                                    {isValid ? formatMoney(result.futureValue, currency) : "—"}
                                </p>
                            </div>

                            {!isValid && (
                                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                                    Please enter a positive monthly investment, an expected
                                    annual return between 0 and 100%, and a period between 1 and
                                    50 years.
                                </div>
                            )}

                            <div className="mt-5 grid grid-cols-2 gap-3">
                                <Stat
                                    label="Total Invested"
                                    value={
                                        isValid ? formatMoney(result.invested, currency) : "—"
                                    }
                                />
                                <Stat
                                    label="Estimated Returns"
                                    value={
                                        isValid ? formatMoney(result.returns, currency) : "—"
                                    }
                                    green
                                />
                                <Stat
                                    label="Monthly SIP"
                                    value={
                                        isValid ? formatMoney(monthlyInvestment, currency) : "—"
                                    }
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
                                        Estimated Maturity Value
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
                                Yearly SIP Growth Breakdown
                            </h2>
                            <p className="mt-2 text-sm text-slate-500">
                                View your cumulative investment, estimated returns and
                                projected value at the end of each year.
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[650px] text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                                        <th className="px-4 py-4">Year</th>
                                        <th className="px-4 py-4 text-right">Total Invested</th>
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
                                    Enter valid SIP details to view the growth breakdown.
                                </p>
                            )}
                        </div>
                    </section>

                    <section className="sip-info-section mt-12">
                        <div className="mb-8">
                            <h2 className="text-3xl font-extrabold text-slate-900 md:text-3xl">
                                Everything You Need to Know{" "}
                                <span className="text-blue-600">About SIP</span>
                            </h2>
                            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                                Understand how a Systematic Investment Plan works, how regular
                                contributions may grow through compounding, and which factors
                                can influence your long-term investment value.
                            </p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
                                <h3 className="mt-1 text-xl font-bold text-slate-900">
                                    How Does a SIP Work?
                                </h3>
                                <p className="mt-3 text-sm leading-7 text-slate-500">
                                    A Systematic Investment Plan allows you to invest a fixed
                                    amount at regular intervals, commonly every month. Each
                                    instalment purchases units of the selected investment at the
                                    applicable price. Regular investing can help build an
                                    investing habit and spread purchases over time. The value of
                                    investments can rise or fall with the market.
                                </p>
                            </article>

                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
                                <h3 className="text-xl font-bold text-slate-900">
                                    How Is SIP Returns Calculated?
                                </h3>
                                <p className="mt-3 text-sm leading-7 text-slate-600">
                                    This calculator estimates the future value of monthly
                                    contributions by applying the assumed monthly rate of return
                                    to the accumulated balance and adding each new instalment.
                                    The annual rate is divided by 12 to obtain the monthly rate,
                                    and the investment period is converted into months.
                                </p>
                                <div className="mt-5 overflow-x-auto rounded-xl border border-blue-100 bg-blue-50 p-4">
                                    <p className="whitespace-nowrap text-center text-sm font-extrabold text-blue-800">
                                        FV = P × [((1 + r)ⁿ − 1) ÷ r]
                                    </p>
                                </div>
                                <div className="mt-4 space-y-2 text-sm text-slate-600">
                                    <p>
                                        <strong>P:</strong> Monthly investment amount
                                    </p>
                                    <p>
                                        <strong>r:</strong> Assumed monthly rate of return
                                    </p>
                                    <p>
                                        <strong>n:</strong> Total number of monthly instalments
                                    </p>
                                </div>
                            </article>

                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md md:col-span-2">
                                <h3 className="text-xl font-bold text-slate-900">
                                    Factors That Affect Your SIP Returns
                                </h3>
                                <p className="mt-3 text-sm leading-7 text-slate-600">
                                    The estimated value depends on your monthly contribution,
                                    assumed rate of return and investment duration. Increasing
                                    the monthly contribution adds more money to the investment.
                                    A higher assumed return increases the illustration, while a
                                    longer duration gives contributions more time to compound.
                                    Actual market returns are variable and are not guaranteed.
                                </p>
                                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                                    <div className="rounded-xl bg-slate-50 p-5">
                                        <h4 className="font-bold text-slate-900">
                                            Monthly Investment
                                        </h4>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                            The amount you contribute at each instalment. Larger
                                            contributions increase the total amount invested.
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-slate-50 p-5">
                                        <h4 className="font-bold text-slate-900">
                                            Expected Return
                                        </h4>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                            The assumed annual growth rate used for this estimate.
                                            Actual investment performance can differ.
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-slate-50 p-5">
                                        <h4 className="font-bold text-slate-900">
                                            Investment Period
                                        </h4>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                            The length of time you continue investing. More time may
                                            allow compounding to have a greater effect.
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
                                SIP is a way to invest regularly and does not guarantee returns
                                or protect against market losses. The result shown is an
                                estimate based on the assumed rate entered and is for
                                educational planning only. Consider the risks and scheme
                                documents before investing.
                            </p>
                        </div>
                    </section>

                    <RelatedTools />

                    <UniversalFAQ
                        title="Frequently Asked Questions"
                        description="Find answers to common questions about SIP investments, estimated returns, and compounding."
                        faqs={sipFaqs}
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
                className={`mt-2 break-words text-lg font-extrabold tabular-nums ${green ? "text-emerald-600" : "text-slate-900"
                    }`}
            >
                {value}
            </p>
        </div>
    );
}
