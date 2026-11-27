import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const primeFaqs = [
  {
    q: "What is a prime number?",
    a: "A prime number is a whole number greater than 1 that has exactly two positive factors: 1 and itself. For example, 2, 3, 5, 7 and 11 are prime numbers.",
  },
  {
    q: "Is 1 a prime number?",
    a: "No. The number 1 is not prime because it has only one positive factor. A prime number must have exactly two distinct positive factors.",
  },
  {
    q: "Is 2 the only even prime number?",
    a: "Yes. Every even number greater than 2 is divisible by 2 and therefore has more than two positive factors. The number 2 has exactly two factors, 1 and 2.",
  },
  {
    q: "How does the Prime Number Checker work?",
    a: "It checks whether the entered whole number has any divisor other than 1 and itself. If a divisor is found, the number is composite; if none is found, it is prime.",
  },
  {
    q: "Can a negative number or decimal be prime?",
    a: "Prime numbers are positive whole numbers greater than 1. Negative numbers, zero, one and decimal values are not classified as prime numbers.",
  },
  {
    q: "What is the largest number this checker accepts?",
    a: "This version accepts whole numbers from 1 to 1,000,000,000,000 (10¹²). This limit keeps the check responsive in your browser.",
  },
];

function checkPrime(value) {
  if (value === 1) {
    return { isPrime: false, kind: "one", divisor: null, factors: [1] };
  }

  if (value === 2) {
    return { isPrime: true, kind: "prime", divisor: null, factors: [1, 2] };
  }

  if (value % 2 === 0) {
    return {
      isPrime: false,
      kind: "composite",
      divisor: 2,
      factors: [1, 2, value / 2, value],
    };
  }

  for (let divisor = 3; divisor <= Math.sqrt(value); divisor += 2) {
    if (value % divisor === 0) {
      const paired = value / divisor;
      return {
        isPrime: false,
        kind: "composite",
        divisor,
        factors: [...new Set([1, divisor, paired, value])].sort((a, b) => a - b),
      };
    }
  }

  return { isPrime: true, kind: "prime", divisor: null, factors: [1, value] };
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

  const pageLines = [];
  for (let i = 0; i < wrappedLines.length; i += 48) {
    pageLines.push(wrappedLines.slice(i, i + 48));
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

export default function PrimeNumberChecker() {
  const [numberInput, setNumberInput] = useState("97");
  const [checkedNumber, setCheckedNumber] = useState("97");

  const number = Number(checkedNumber);
  const isValid =
    checkedNumber.trim() !== "" &&
    /^\d+$/.test(checkedNumber) &&
    Number.isSafeInteger(number) &&
    number >= 1 &&
    number <= 1000000000000;

  const result = useMemo(
    () => (isValid ? checkPrime(number) : null),
    [isValid, number]
  );

  const handleCheck = () => {
    const clean = numberInput.trim();
    const parsed = Number(clean);
    if (
      /^\d+$/.test(clean) &&
      Number.isSafeInteger(parsed) &&
      parsed >= 1 &&
      parsed <= 1000000000000
    ) {
      setCheckedNumber(String(parsed));
    } else {
      setCheckedNumber("");
    }
  };

  const downloadReport = () => {
    if (!result) return;
    const report = [
      "CALCHUB - PRIME NUMBER CHECK REPORT",
      "Generated: " + new Date().toLocaleString(),
      "",
      "NUMBER CHECKED: " + number,
      "RESULT: " + (result.isPrime ? "PRIME NUMBER" : result.kind === "one" ? "NEITHER PRIME NOR COMPOSITE" : "COMPOSITE NUMBER"),
      result.isPrime
        ? "Reason: The number has exactly two positive factors: 1 and itself."
        : result.kind === "one"
          ? "Reason: 1 has exactly one positive factor."
          : `Reason: The number is divisible by ${result.divisor}.`,
      "Factors shown: " + result.factors.join(", "),
      "",
      "Prime numbers are positive whole numbers greater than 1 with exactly two positive factors.",
    ];

    const blob = makePdf(report);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CalcHub-Prime-Number-Report.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <Header />

      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                  MATH TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Prime Number Checker
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Check whether a whole number is prime or composite and see
                  why the number gets that result.
                </p>
              </div>

              <div className="mb-7">
                <label htmlFor="primeNumber" className="mb-2 block text-sm font-bold text-slate-800">
                  Enter a Whole Number
                </label>
                <input
                  id="primeNumber"
                  type="text"
                  inputMode="numeric"
                  value={numberInput}
                  onChange={(e) => setNumberInput(e.target.value.replace(/[^\d]/g, ""))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCheck();
                  }}
                  placeholder="Example: 97"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-lg font-bold text-blue-700 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Enter a whole number from 1 to 1,000,000,000,000.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCheck}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
              >
                <Icons.SearchCheck size={19} />
                Check Number
              </button>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm leading-6 text-blue-800">
                  <strong>Remember:</strong> A prime number is greater than 1
                  and has exactly two positive factors: 1 and itself. The
                  number 1 is neither prime nor composite.
                </p>
              </div>

              {checkedNumber === "" && (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Please enter a valid whole number from 1 to 1,000,000,000,000.
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className={`rounded-2xl p-6 text-white shadow-lg ${!result ? "bg-gradient-to-r from-[#475569] to-[#334155]" : result.isPrime ? "bg-gradient-to-r from-emerald-600 to-teal-700" : result.kind === "one" ? "bg-gradient-to-r from-amber-500 to-orange-600" : "bg-gradient-to-r from-blue-600 to-indigo-700"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Your Result</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {result ? "● Check Complete" : "● Waiting for Input"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-white/80">Number Checked</p>
                <p className="mt-2 break-all text-4xl font-extrabold tabular-nums md:text-5xl">
                  {result ? number.toLocaleString("en-US") : "—"}
                </p>
                <p className="mt-4 text-lg font-bold">
                  {result
                    ? result.isPrime
                      ? "Prime Number"
                      : result.kind === "one"
                        ? "Neither Prime nor Composite"
                        : "Composite Number"
                    : "Enter a number to check"}
                </p>
              </div>

              {result && (
                <div className={`mt-5 rounded-xl border p-4 text-sm leading-6 ${result.isPrime ? "border-emerald-200 bg-emerald-50 text-emerald-800" : result.kind === "one" ? "border-amber-200 bg-amber-50 text-amber-800" : "border-blue-100 bg-blue-50 text-blue-800"}`}>
                  {result.isPrime
                    ? `${number.toLocaleString("en-US")} is prime because it has exactly two positive factors: 1 and ${number.toLocaleString("en-US")}.`
                    : result.kind === "one"
                      ? "1 is not a prime number because it has only one positive factor."
                      : `${number.toLocaleString("en-US")} is composite because it is divisible by ${result.divisor}.`}
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Number Type" value={result ? result.isPrime ? "Prime" : result.kind === "one" ? "Neither" : "Composite" : "—"} />
                <Stat label="Number Checked" value={result ? number.toLocaleString("en-US") : "—"} />
              </div>

              {result && (
                <div className="mt-7">
                  <h3 className="mb-3 font-bold text-slate-800">Factors / Divisibility</h3>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-700">
                      {result.kind === "one"
                        ? "Positive factor: 1"
                        : result.isPrime
                          ? `Positive factors: 1 and ${number.toLocaleString("en-US")}`
                          : `A divisor is ${result.divisor}`}
                    </p>
                    {!result.isPrime && result.kind === "composite" && (
                      <p className="mt-2 text-sm text-slate-600">
                        {number.toLocaleString("en-US")} ÷ {result.divisor} = {(number / result.divisor).toLocaleString("en-US")}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={downloadReport}
                  disabled={!result}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  <Icons.Download size={19} />
                  Download PDF Report
                </button>
              </div>
            </section>
          </div>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Prime Numbers</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Understand prime and composite numbers, their factors and why
                prime numbers are important in mathematics.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Makes a Number Prime?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  A prime number is a whole number greater than 1 that can be
                  divided evenly only by 1 and itself. For example, 2, 3, 5,
                  7 and 11 are prime. A number with more than two positive
                  factors is called composite.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How Does the Checker Test a Number?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The checker tests possible divisors up to the square root
                  of the entered number. If any divisor divides the number
                  evenly, it is composite. If no divisor is found, the number
                  is prime.
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Prime Number Facts</h3>
                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Number 2</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">The smallest prime number and the only even prime number.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Number 1</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Neither prime nor composite because it has only one positive factor.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Composite Numbers</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">They have more than two positive factors and can be divided by another whole number.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about prime numbers, factors, and checking whether a number is prime."
            faqs={primeFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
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
