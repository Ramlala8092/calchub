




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


const loanEmiFaqs = [
    {
        q: "What is a Loan EMI Calculator?",
        a: "A Loan EMI Calculator helps you calculate the fixed monthly instalment you need to pay towards your loan based on the loan amount, interest rate, and repayment tenure."
    },
    {
        q: "How is monthly loan EMI calculated?",
        a: "Monthly EMI is calculated using the loan amount, monthly interest rate, and total number of monthly instalments. The calculator uses the standard EMI formula to provide the result."
    },
    {
        q: "Does a longer loan tenure reduce monthly EMI?",
        a: "Yes. A longer repayment tenure generally reduces your monthly EMI, but it can increase the total interest you pay over the loan period."
    },
    {
        q: "Can I calculate EMI for different types of loans?",
        a: "Yes. You can use this calculator for home loans, personal loans, car loans, education loans, and other loans with fixed interest rates."
    },
    {
        q: "How does the interest rate affect my loan EMI?",
        a: "A higher interest rate generally increases your monthly EMI and total interest payable, while a lower interest rate reduces them."
    },
    {
        q: "Can I use this Loan EMI Calculator in different currencies?",
        a: "Yes. You can select a supported currency such as INR, USD, GBP, EUR, CAD, AUD, AED, or SGD to view your loan amount and EMI in that currency."
    }
];

function formatMoney(value, currency) {

    const selected = currencies.find(

        (item) => item.code === currency

    ) || currencies[0];

    return new Intl.NumberFormat(selected.locale, {

        style: "currency",

        currency,

        maximumFractionDigits: 2,

    }).format(Number.isFinite(value) ? value : 0);

}

export default function LoanEmiCalculator() {

    const [amountInput, setAmountInput] = useState("2500000");

    const [rateInput, setRateInput] = useState("8.5");

    const [yearsInput, setYearsInput] = useState("20");

    const [currency, setCurrency] = useState("INR");

    const amount = Number(amountInput);

    const rate = Number(rateInput);

    const years = Number(yearsInput);

    const validAmount =

        amountInput.trim() !== "" &&

        Number.isFinite(amount) &&

        amount > 0;

    const validRate =

        rateInput.trim() !== "" &&

        Number.isFinite(rate) &&

        rate >= 0;

    const validYears =

        yearsInput.trim() !== "" &&

        Number.isInteger(years) &&

        years >= 1 &&

        years <= 50;

    const isValid = validAmount && validRate && validYears;

    const result = useMemo(() => {

        if (

            !validAmount ||

            !validRate ||

            !validYears

        ) {

            return {

                emi: 0,

                totalPayment: 0,

                totalInterest: 0,

                yearly: [],

            };

        }

        const months = years * 12;

        const monthlyRate = rate / 1200;

        let emi;

        if (monthlyRate === 0) {

            emi = amount / months;

        } else {

            const power = Math.pow(1 + monthlyRate, months);

            emi =

                (amount * monthlyRate * power) /

                (power - 1);

        }

        const totalPayment = emi * months;

        const totalInterest = Math.max(

            0,

            totalPayment - amount

        );

        let balance = amount;

        const yearly = [];

        for (let year = 1; year <= years; year++) {

            let principalPaid = 0;

            let interestPaid = 0;

            for (

                let month = 0;

                month < 12 && balance > 0.000001;

                month++

            ) {

                const interest = balance * monthlyRate;

                const principal = Math.min(

                    balance,

                    Math.max(0, emi - interest)

                );

                principalPaid += principal;

                interestPaid += interest;

                balance = Math.max(

                    0,

                    balance - principal

                );

            }

            yearly.push({

                year,

                principalPaid,

                interestPaid,

                closingBalance: balance,

            });

        }

        return {

            emi,

            totalPayment,

            totalInterest,

            yearly,

        };

    }, [

        amount,

        rate,

        years,

        validAmount,

        validRate,

        validYears,

    ]);

    const principalPercent =

        isValid && result.totalPayment > 0

            ? (amount / result.totalPayment) * 100

            : 0;

    const interestPercent =

        100 - principalPercent;

    const downloadPdfReport = () => {
        if (!isValid) return;

        const number = (value) => Number(value).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        const reportLines = [
            "CALCHUB - LOAN EMI REPORT",
            "Generated: " + new Date().toLocaleString(),
            "",
            "LOAN DETAILS",
            "Loan amount: " + currency + " " + number(amount),
            "Annual interest rate: " + rate + "%",
            "Loan tenure: " + years + " years",
            "",
            "REPAYMENT SUMMARY",
            "Monthly EMI: " + currency + " " + number(result.emi),
            "Total interest: " + currency + " " + number(result.totalInterest),
            "Total payment: " + currency + " " + number(result.totalPayment),
            "Principal: " + currency + " " + number(amount),
            "Interest share: " + interestPercent.toFixed(2) + "%",
            "Principal share: " + principalPercent.toFixed(2) + "%",
            "",
            "YEARLY AMORTIZATION BREAKDOWN",
            "Year | Principal paid | Interest paid | Closing balance",
            ...result.yearly.map((row) =>
                `Year ${row.year} | ${currency} ${number(row.principalPaid)} | ${currency} ${number(row.interestPaid)} | ${currency} ${number(row.closingBalance)}`
            ),
            "",
            "Note: This is an estimate based on monthly reducing-balance interest. Actual lender repayments may vary due to fees, insurance and loan conditions.",
        ];

        const escapePdfText = (value) => String(value)
            .replace(/[^\x20-\x7E]/g, "?")
            .replace(/\\/g, "\\\\")
            .replace(/\(/g, "\\(")
            .replace(/\)/g, "\\)");

        const wrappedLines = reportLines.flatMap((line) => {
            if (line.length <= 88) return [line];
            const words = line.split(" ");
            const rows = [];
            let current = "";
            words.forEach((word) => {
                if ((current + " " + word).trim().length > 88) {
                    rows.push(current);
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

        pageLines.forEach((lines, index) => {
            const pageId = 4 + index * 2;
            const contentId = pageId + 1;
            const commands = [
                "BT",
                "/F1 10 Tf",
                "50 790 Td",
                "14 TL",
            ];
            lines.forEach((line, lineIndex) => {
                if (lineIndex === 0 && index === 0) commands.push("/F1 16 Tf");
                else if (lineIndex === 1 && index === 0) commands.push("/F1 9 Tf");
                else if (lineIndex === 2 && index === 0) commands.push("/F1 10 Tf");
                commands.push(`(${escapePdfText(line)}) Tj`, "T*");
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

        const blob = new Blob([pdf], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "CalcHub-Loan-EMI-Report.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    };

    return (

        <>

            <Header />

            <style>{`
                .loan-emi-info-section {
    background: transparent;
    border: none;
    border-radius: 0;
    padding: 40px 32px;
}

@media (max-width: 768px) {
    .loan-emi-info-section {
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

                                    FINANCIAL TOOL

                                </span>

                                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">

                                    Loan EMI Calculator

                                </h1>

                                <p className="mt-2 text-sm leading-6 text-slate-500">

                                    Calculate your monthly loan payments,

                                    interest and total repayment.

                                </p>

                            </div>



                            <div className="mb-7">

                                <label

                                    htmlFor="currency"

                                    className="mb-2 block text-sm font-bold text-slate-800"

                                >

                                    Select Currency

                                </label>

                                <select

                                    id="currency"

                                    value={currency}

                                    onChange={(e) =>

                                        setCurrency(e.target.value)

                                    }

                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"

                                >

                                    {currencies.map((item) => (

                                        <option

                                            key={item.code}

                                            value={item.code}

                                        >

                                            {item.name} ({item.code})

                                        </option>

                                    ))}

                                </select>

                            </div>



                            <div className="mb-7">

                                <label

                                    htmlFor="loanAmount"

                                    className="mb-2 block text-sm font-bold text-slate-800"

                                >

                                    Loan Amount ({currency})

                                </label>

                                <input

                                    id="loanAmount"

                                    type="text"

                                    inputMode="decimal"

                                    placeholder="Enter your loan amount"

                                    value={amountInput}

                                    onChange={(e) => {

                                        const value = e.target.value;

                                        if (/^\d*\.?\d*$/.test(value)) {

                                            setAmountInput(value);

                                        }

                                    }}

                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-lg font-bold text-blue-700 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"

                                />

                                <p className="mt-2 text-xs text-slate-500">

                                    Enter any positive amount. No fixed

                                    minimum or maximum amount is set.

                                </p>

                            </div>



                            <div className="mb-7">

                                <label

                                    htmlFor="interestRate"

                                    className="mb-2 block text-sm font-bold text-slate-800"

                                >

                                    Annual Interest Rate (%)

                                </label>

                                <div className="relative">

                                    <input

                                        id="interestRate"

                                        type="number"

                                        min="0"

                                        step="any"

                                        placeholder="Example: 8.5"

                                        value={rateInput}

                                        onChange={(e) =>

                                            setRateInput(e.target.value)

                                        }

                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 pr-12 text-lg font-bold text-blue-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"

                                    />

                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">

                                        %

                                    </span>

                                </div>

                            </div>



                            <div className="mb-7">

                                <label

                                    htmlFor="loanTenure"

                                    className="mb-2 block text-sm font-bold text-slate-800"

                                >

                                    Loan Tenure (Years)

                                </label>

                                <input

                                    id="loanTenure"

                                    type="number"

                                    min="1"

                                    max="50"

                                    step="1"

                                    placeholder="Enter loan tenure"

                                    value={yearsInput}

                                    onChange={(e) =>

                                        setYearsInput(e.target.value)

                                    }

                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-lg font-bold text-blue-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"

                                />

                                <p className="mt-2 text-xs text-slate-500">

                                    Enter a whole number between 1 and 50 years.

                                </p>

                            </div>



                            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">

                                <p className="text-sm leading-6 text-blue-800">

                                    <strong>Note:</strong> This calculator

                                    provides an estimate using monthly

                                    reducing-balance interest. Actual lender

                                    payments may vary due to fees, insurance

                                    and loan conditions.

                                </p>

                            </div>

                        </section>



                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">



                            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">

                                <div className="flex flex-wrap items-center justify-between gap-3">

                                    <h2 className="text-xl font-bold">

                                        Your Loan Summary

                                    </h2>

                                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">

                                        ● Live Estimate

                                    </span>

                                </div>

                                <p className="mt-8 text-sm text-blue-100">

                                    Monthly EMI

                                </p>

                                <p className="mt-2 break-all text-3xl font-extrabold tabular-nums md:text-4xl">

                                    {isValid

                                        ? formatMoney(result.emi, currency)

                                        : "—"}

                                </p>

                            </div>



                            {!isValid && (

                                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">

                                    Please enter a valid positive loan amount,

                                    a non-negative interest rate and a loan

                                    tenure between 1 and 50 years.

                                </div>

                            )}



                            <div className="mt-5 grid grid-cols-2 gap-3">

                                <Stat

                                    label="Loan Amount"

                                    value={

                                        isValid

                                            ? formatMoney(amount, currency)

                                            : "—"

                                    }

                                />

                                <Stat

                                    label="Total Interest"

                                    value={

                                        isValid

                                            ? formatMoney(

                                                result.totalInterest,

                                                currency

                                            )

                                            : "—"

                                    }

                                    green

                                />

                                <Stat

                                    label="Total Payment"

                                    value={

                                        isValid

                                            ? formatMoney(

                                                result.totalPayment,

                                                currency

                                            )

                                            : "—"

                                    }

                                />

                                <Stat

                                    label="Loan Tenure"

                                    value={

                                        isValid

                                            ? `${years} Years`

                                            : "—"

                                    }

                                />

                            </div>



                            <div className="mt-8">

                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

                                    <h3 className="font-bold text-slate-800">

                                        Principal vs Interest

                                    </h3>

                                    <span className="text-xs text-slate-500">

                                        Total Repayment

                                    </span>

                                </div>

                                <div className="flex h-4 overflow-hidden rounded-full bg-slate-100">

                                    <div

                                        className="bg-blue-600 transition-all duration-300"

                                        style={{

                                            width: `${isValid ? principalPercent : 0

                                                }%`,

                                        }}

                                    />

                                    <div

                                        className="bg-emerald-500 transition-all duration-300"

                                        style={{

                                            width: `${isValid ? interestPercent : 0

                                                }%`,

                                        }}

                                    />

                                </div>

                                <div className="mt-5 grid grid-cols-2 gap-3">

                                    <div>

                                        <p className="text-sm font-semibold text-blue-600">

                                            ● Principal

                                        </p>

                                        <p className="mt-1 break-all text-sm font-bold text-slate-800">

                                            {isValid

                                                ? formatMoney(amount, currency)

                                                : "—"}

                                        </p>

                                    </div>

                                    <div>

                                        <p className="text-sm font-semibold text-emerald-600">

                                            ● Interest

                                        </p>

                                        <p className="mt-1 break-all text-sm font-bold text-slate-800">

                                            {isValid

                                                ? formatMoney(

                                                    result.totalInterest,

                                                    currency

                                                )

                                                : "—"}

                                        </p>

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

                            </div>

                        </section>

                    </div>



                    <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">

                        <div className="mb-5">

                            <h2 className="text-xl font-extrabold text-slate-900">

                                Yearly Amortization Breakdown

                            </h2>

                            <p className="mt-2 text-sm text-slate-500">

                                View your yearly principal payments,

                                interest payments and remaining balance.

                            </p>

                        </div>

                        <div className="overflow-x-auto">

                            <table className="w-full min-w-[650px] text-left text-sm">

                                <thead>

                                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">

                                        <th className="px-4 py-4">Year</th>

                                        <th className="px-4 py-4 text-right">

                                            Principal Paid

                                        </th>

                                        <th className="px-4 py-4 text-right">

                                            Interest Paid

                                        </th>

                                        <th className="px-4 py-4 text-right">

                                            Balance Remaining

                                        </th>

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

                                                    {formatMoney(

                                                        row.principalPaid,

                                                        currency

                                                    )}

                                                </td>

                                                <td className="px-4 py-4 text-right tabular-nums text-emerald-600">

                                                    {formatMoney(

                                                        row.interestPaid,

                                                        currency

                                                    )}

                                                </td>

                                                <td className="px-4 py-4 text-right font-semibold tabular-nums">

                                                    {formatMoney(

                                                        row.closingBalance,

                                                        currency

                                                    )}

                                                </td>

                                            </tr>

                                        ))}

                                </tbody>

                            </table>

                            {!isValid && (

                                <p className="py-8 text-center text-sm text-slate-500">

                                    Enter valid loan details to view the repayment schedule.

                                </p>

                            )}

                        </div>

                    </section>



                    <section className="loan-emi-info-section mt-12">

                        <div className="mb-8">



                            <h2 className="mt-4 text-3xl font-extrabold text-slate-900 md:text-3xl">

                                Everything You Need to Know <span className="text-blue-600">About Loan EMI</span>

                            </h2>

                            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">

                                Learn how loan EMI works, how monthly repayments

                                are calculated and which factors affect your

                                borrowing costs. Understanding these basics can

                                help you compare loan options and plan your

                                finances more confidently.

                            </p>

                        </div>

                        <div className="grid gap-6 md:grid-cols-2">



                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">

                                <h3 className="mt-5 text-xl font-bold text-slate-900">

                                    How Does a Loan EMI Work?

                                </h3>

                                <p className="mt-3 text-sm leading-7 text-slate-500">

                                    EMI stands for Equated Monthly Instalment. It is

                                    the fixed amount a borrower pays every month

                                    until the loan is fully repaid. Each instalment

                                    contains two components: principal and interest.

                                    Initially, a larger portion of the payment

                                    generally goes towards interest. As the

                                    outstanding loan balance decreases, more of

                                    each payment goes towards repaying the principal.

                                    This process continues until the loan is cleared.

                                </p>

                            </article>



                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">

                                <h3 className="mt-5 text-2xl font-bold text-slate-900">

                                    How Is Loan EMI Calculated?

                                </h3>

                                <p className="mt-3 text-sm leading-7 text-slate-600">

                                    Loan EMI is calculated using the principal

                                    amount, monthly interest rate and total number

                                    of monthly instalments. The annual interest

                                    rate is converted into a monthly rate, and

                                    the loan tenure is converted into months.

                                    These values are used in a mathematical formula

                                    to determine the regular monthly repayment.

                                    The calculation helps borrowers estimate their

                                    financial commitment before taking a loan.

                                </p>

                                <div className="mt-5 overflow-x-auto rounded-xl border border-blue-100 bg-blue-50 p-4">

                                    <p className="whitespace-nowrap text-center text-sm font-extrabold text-blue-800">

                                        EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)

                                    </p>

                                </div>

                                <div className="mt-4 space-y-2 text-sm text-slate-600">

                                    <p><strong>P:</strong> Principal loan amount</p>

                                    <p><strong>r:</strong> Monthly interest rate</p>

                                    <p><strong>n:</strong> Total monthly instalments</p>

                                </div>

                            </article>



                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md md:col-span-2">

                                <h3 className="mt-5 text-2xl font-bold text-slate-900">

                                    Factors That Affect Your Loan EMI

                                </h3>

                                <p className="mt-3 text-sm leading-7 text-slate-600">

                                    Your monthly EMI depends on the amount you

                                    borrow, the interest rate and the repayment

                                    tenure. A higher loan amount generally increases

                                    your monthly repayment. A higher interest rate

                                    increases the borrowing cost and total interest.

                                    A longer repayment tenure usually reduces the

                                    monthly EMI but may increase the total interest

                                    paid over the loan period. Comparing all three

                                    factors can help you choose a suitable repayment

                                    plan according to your budget.

                                </p>

                                <div className="mt-6 grid gap-4 sm:grid-cols-3">

                                    <div className="rounded-xl bg-slate-50 p-5">

                                        <h4 className="font-bold text-slate-900">

                                            Loan Amount

                                        </h4>

                                        <p className="mt-2 text-sm leading-6 text-slate-600">

                                            The amount borrowed from a lender.

                                            A larger loan generally results in

                                            higher monthly repayments.

                                        </p>

                                    </div>

                                    <div className="rounded-xl bg-slate-50 p-5">

                                        <h4 className="font-bold text-slate-900">

                                            Interest Rate

                                        </h4>

                                        <p className="mt-2 text-sm leading-6 text-slate-600">

                                            The percentage charged by the lender

                                            for borrowing money. It affects the

                                            overall cost of your loan.

                                        </p>

                                    </div>

                                    <div className="rounded-xl bg-slate-50 p-5">

                                        <h4 className="font-bold text-slate-900">

                                            Loan Tenure

                                        </h4>

                                        <p className="mt-2 text-sm leading-6 text-slate-600">

                                            The repayment period of your loan.

                                            A longer tenure generally means

                                            smaller monthly instalments.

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

                                The results provided by this calculator are

                                estimates for educational and planning purposes.

                                Actual repayments may vary depending on lender

                                policies, fees, taxes and loan conditions.

                                Always review the lender's terms before making

                                a financial decision.

                            </p>

                        </div>

                    </section>



                    <RelatedTools />

                    <UniversalFAQ
                        title="Frequently Asked Questions"
                        description="Find answers to common questions about loan EMI, interest rates, and repayment."
                        faqs={loanEmiFaqs}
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

            <p className="text-xs font-medium text-slate-500">

                {label}

            </p>

            <p

                className={`mt-2 break-words text-lg font-extrabold tabular-nums ${green

                    ? "text-emerald-600"

                    : "text-slate-900"

                    }`}

            >

                {value}

            </p>

        </div>

    );

}
