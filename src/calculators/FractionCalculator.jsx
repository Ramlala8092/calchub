import React, { useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const OPERATIONS = [
  { id: "add", label: "A + B", name: "Addition", needsB: true },
  { id: "sub", label: "A − B", name: "Subtraction", needsB: true },
  { id: "mul", label: "A × B", name: "Multiplication", needsB: true },
  { id: "div", label: "A ÷ B", name: "Division", needsB: true },
  { id: "simplify", label: "Simplify A", name: "Simplification", needsB: false },
];

const fractionFaqs = [
  {
    q: "How do I add or subtract fractions?",
    a: "Find a common denominator (the least common multiple of both denominators), convert both fractions to it, then add or subtract the numerators. Finally, simplify the answer.",
  },
  {
    q: "How do I multiply fractions?",
    a: "Multiply the numerators together and the denominators together. Then simplify the result by dividing both by their greatest common divisor.",
  },
  {
    q: "How do I divide fractions?",
    a: "Keep the first fraction, flip the second fraction (take its reciprocal) and multiply. You cannot divide by a fraction whose numerator is zero.",
  },
  {
    q: "What is a mixed number?",
    a: "A mixed number has a whole part and a fraction part, such as 2 1/3. You can enter the whole part in the Whole field, and the calculator converts it to an improper fraction for you.",
  },
  {
    q: "How does the calculator simplify a fraction?",
    a: "It finds the greatest common divisor (GCD) of the numerator and denominator and divides both by it. For example, 12/18 becomes 2/3.",
  },
  {
    q: "Why can't the denominator be zero?",
    a: "Division by zero is undefined in mathematics, so a fraction with a zero denominator has no value. The calculator will ask you to enter a non-zero denominator.",
  },
];

const gcd = (x, y) => {
  let a = Math.abs(x);
  let b = Math.abs(y);
  while (b) [a, b] = [b, a % b];
  return a;
};

const lcm = (x, y) => (x / gcd(x, y)) * y;

const fmtDecimal = (n) => {
  const rounded = Math.round(n * 1e6) / 1e6;
  return String(Object.is(rounded, -0) ? 0 : rounded);
};

const frac = (n, d) => `${n}/${d}`;

const reduce = (num, den) => {
  if (num === 0) return { num: 0, den: 1 };
  const g = gcd(num, den);
  let n = num / g;
  let d = den / g;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  return { num: n, den: d };
};

const mixedText = ({ num, den }) => {
  if (den === 1) return String(num);
  if (Math.abs(num) < den) return frac(num, den);
  const sign = num < 0 ? "−" : "";
  const abs = Math.abs(num);
  const whole = Math.floor(abs / den);
  const rem = abs % den;
  return rem === 0 ? `${sign}${whole}` : `${sign}${whole} ${frac(rem, den)}`;
};

const isInt = (v) => String(v).trim() !== "" && Number.isInteger(Number(v));

function parseFraction(label, whole, num, den) {
  const wholeText = String(whole).trim();
  if (wholeText !== "" && !isInt(wholeText)) {
    return { error: `${label}: whole number must be an integer.` };
  }
  if (!isInt(num) || !isInt(den)) {
    return { error: `${label}: enter whole numbers for numerator and denominator.` };
  }
  const w = wholeText === "" ? 0 : Number(wholeText);
  const n = Number(num);
  const d = Number(den);
  if (d === 0) return { error: `${label}: denominator cannot be zero.` };
  if (w !== 0 && n < 0) {
    return { error: `${label}: with a whole number, enter a positive numerator.` };
  }
  let nn = n;
  let dd = d;
  if (dd < 0) {
    nn = -nn;
    dd = -dd;
  }
  let value;
  if (w !== 0) {
    const sign = w < 0 ? -1 : 1;
    value = sign * (Math.abs(w) * dd + nn);
  } else {
    value = nn;
  }
  if (!Number.isSafeInteger(value) || !Number.isSafeInteger(dd)) {
    return { error: `${label}: numbers are too large.` };
  }
  return { num: value, den: dd, usedWhole: w !== 0 };
}

export default function FractionCalculator() {
  const [op, setOp] = useState("add");
  const [aWhole, setAWhole] = useState("");
  const [aNum, setANum] = useState("1");
  const [aDen, setADen] = useState("2");
  const [bWhole, setBWhole] = useState("");
  const [bNum, setBNum] = useState("1");
  const [bDen, setBDen] = useState("3");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const current = OPERATIONS.find((item) => item.id === op);

  const calculate = () => {
    setCopied(false);
    const A = parseFraction("Fraction A", aWhole, aNum, aDen);
    if (A.error) {
      setResult(null);
      setError(A.error);
      return;
    }
    let B = null;
    if (current.needsB) {
      B = parseFraction("Fraction B", bWhole, bNum, bDen);
      if (B.error) {
        setResult(null);
        setError(B.error);
        return;
      }
    }

    const steps = [];
    const describe = (label, f) =>
      `${label} = ${frac(f.num, f.den)}${f.usedWhole ? " (converted from mixed number)" : ""}`;

    let rawNum;
    let rawDen;

    if (op === "simplify") {
      rawNum = A.num;
      rawDen = A.den;
      steps.push({ title: "Step 1: Write the fraction", lines: [describe("A", A)] });
      const g = gcd(A.num, A.den) || 1;
      steps.push({
        title: "Step 2: Find the GCD",
        lines: [`GCD of ${Math.abs(A.num)} and ${A.den} = ${g}`],
      });
      steps.push({
        title: "Step 3: Divide numerator and denominator by the GCD",
        lines: [`${frac(A.num, A.den)} ÷ ${g} = ${frac(A.num / g, A.den / g)}`],
      });
    } else if (op === "add" || op === "sub") {
      const l = lcm(A.den, B.den);
      const nA = A.num * (l / A.den);
      const nB = B.num * (l / B.den);
      rawNum = op === "add" ? nA + nB : nA - nB;
      rawDen = l;
      steps.push({
        title: "Step 1: Write the fractions",
        lines: [describe("A", A), describe("B", B)],
      });
      steps.push({
        title: "Step 2: Find the common denominator",
        lines: [`LCM of ${A.den} and ${B.den} = ${l}`],
      });
      steps.push({
        title: "Step 3: Convert both fractions",
        lines: [
          `${frac(A.num, A.den)} = ${frac(nA, l)}`,
          `${frac(B.num, B.den)} = ${frac(nB, l)}`,
        ],
      });
      steps.push({
        title: `Step 4: ${op === "add" ? "Add" : "Subtract"} the numerators`,
        lines: [`${nA} ${op === "add" ? "+" : "−"} ${nB} = ${rawNum}`, `Result = ${frac(rawNum, rawDen)}`],
      });
    } else if (op === "mul") {
      rawNum = A.num * B.num;
      rawDen = A.den * B.den;
      steps.push({
        title: "Step 1: Write the fractions",
        lines: [describe("A", A), describe("B", B)],
      });
      steps.push({
        title: "Step 2: Multiply the numerators",
        lines: [`${A.num} × ${B.num} = ${rawNum}`],
      });
      steps.push({
        title: "Step 3: Multiply the denominators",
        lines: [`${A.den} × ${B.den} = ${rawDen}`, `Result = ${frac(rawNum, rawDen)}`],
      });
    } else {
      if (B.num === 0) {
        setResult(null);
        setError("Cannot divide by zero. Fraction B must not be 0.");
        return;
      }
      rawNum = A.num * B.den;
      rawDen = A.den * B.num;
      if (rawDen < 0) {
        rawNum = -rawNum;
        rawDen = -rawDen;
      }
      steps.push({
        title: "Step 1: Write the fractions",
        lines: [describe("A", A), describe("B", B)],
      });
      steps.push({
        title: "Step 2: Flip the second fraction",
        lines: [`Reciprocal of ${frac(B.num, B.den)} = ${frac(B.den, B.num)}`],
      });
      steps.push({
        title: "Step 3: Multiply A by the reciprocal",
        lines: [
          `${frac(A.num, A.den)} × ${frac(B.den, B.num)}`,
          `Result = ${frac(rawNum, rawDen)}`,
        ],
      });
    }

    if (!Number.isSafeInteger(rawNum) || !Number.isSafeInteger(rawDen)) {
      setResult(null);
      setError("The numbers are too large to calculate. Try smaller values.");
      return;
    }

    const simplified = reduce(rawNum, rawDen);
    const value = simplified.num / simplified.den;

    if (op !== "simplify") {
      const g = gcd(rawNum, rawDen) || 1;
      steps.push({
        title: `Step ${steps.length + 1}: Simplify the answer`,
        lines:
          g === 1 || rawNum === 0
            ? [`${frac(rawNum, rawDen)} is already in simplest form.`]
            : [`GCD = ${g}`, `${frac(rawNum, rawDen)} ÷ ${g} = ${frac(simplified.num, simplified.den)}`],
        highlight: true,
      });
    } else {
      steps[steps.length - 1].highlight = true;
    }

    setError("");
    setResult({
      op: current.name,
      simplified,
      fractionText: simplified.den === 1 ? String(simplified.num) : frac(simplified.num, simplified.den),
      mixed: mixedText(simplified),
      decimal: fmtDecimal(value),
      percent: `${fmtDecimal(value * 100)}%`,
      steps,
    });
  };

  const reset = () => {
    setOp("add");
    setAWhole("");
    setANum("1");
    setADen("2");
    setBWhole("");
    setBNum("1");
    setBDen("3");
    setResult(null);
    setError("");
    setCopied(false);
  };

  const copyResult = async () => {
    if (!result) return;
    const text = `${result.fractionText} (Mixed: ${result.mixed}, Decimal: ${result.decimal})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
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
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                  MATHEMATICS TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Fraction Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Add, subtract, multiply, divide and simplify fractions or
                  mixed numbers with step-by-step working.
                </p>
              </div>

              <div className="mb-7">
                <span className="mb-3 block text-sm font-bold text-slate-800">
                  Select Operation
                </span>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5">
                  {OPERATIONS.map((item) => {
                    const active = op === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setOp(item.id);
                          setResult(null);
                          setError("");
                        }}
                        className={`rounded-lg border px-2 py-2.5 text-xs font-bold transition ${
                          active
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-slate-500">Selected: {current.name}</p>
              </div>

              <FractionInput
                id="A"
                title="Fraction A"
                whole={aWhole}
                num={aNum}
                den={aDen}
                onWhole={setAWhole}
                onNum={setANum}
                onDen={setADen}
              />

              {current.needsB && (
                <FractionInput
                  id="B"
                  title="Fraction B"
                  whole={bWhole}
                  num={bNum}
                  den={bDen}
                  onWhole={setBWhole}
                  onNum={setBNum}
                  onDen={setBDen}
                />
              )}

              {error && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={calculate}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
                >
                  <Icons.Divide size={19} />
                  Calculate
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <Icons.RotateCcw size={18} />
                  Reset
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Fraction Result</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {result ? "● Calculated" : "● Ready to Calculate"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">
                  {result ? `${result.op} (simplest form)` : "Result Overview"}
                </p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">
                  {result ? result.fractionText : "Enter Fractions"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {result
                    ? "The full working is shown in the steps below the calculator."
                    : "Choose an operation, enter your fractions and press Calculate."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Operation" value={current.name} />
                <Stat label="Mixed Number" value={result ? result.mixed : "—"} />
                <Stat label="Decimal" value={result ? result.decimal : "—"} />
                <Stat label="Percentage" value={result ? result.percent : "—"} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> For a mixed number like 2 1/3, enter
                    2 in the Whole field, 1 as the numerator and 3 as the
                    denominator.
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={copyResult}
                  disabled={!result}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {copied ? <Icons.Check size={18} /> : <Icons.Copy size={18} />}
                  {copied ? "Copied" : "Copy Result"}
                </button>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Step-by-Step Solution
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {result
                    ? `${result.op} — answer is ${result.fractionText}`
                    : "Your working will appear here."}
                </p>
              </div>
              {result && (
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  {result.op}
                </span>
              )}
            </div>

            {result ? (
              <div className="grid gap-4 md:grid-cols-2">
                {result.steps.map((step, i) => (
                  <StepCard key={i} title={step.title} lines={step.lines} highlight={step.highlight} />
                ))}
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.Divide size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No result yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter your fractions, choose an operation and click Calculate to see the answer and full working here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Fractions</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                A fraction shows a part of a whole. Knowing how to add,
                multiply and simplify fractions helps in school maths,
                cooking, measurements and everyday calculations.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Parts of a Fraction</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The top number is the numerator and shows how many parts you
                  have. The bottom number is the denominator and shows how many
                  equal parts make the whole.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Simplifying Fractions</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  To simplify a fraction, divide the numerator and denominator
                  by their greatest common divisor. A fraction is in simplest
                  form when the only common factor is 1.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Quick Rules for Fraction Operations</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Add and Subtract</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Make the denominators equal first, then add or subtract the numerators.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Multiply</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Multiply top by top and bottom by bottom, then simplify.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Divide</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Flip the second fraction and multiply. The second fraction cannot be zero.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about adding, multiplying, dividing and simplifying fractions."
            faqs={fractionFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}

function FractionInput({ id, title, whole, num, den, onWhole, onNum, onDen }) {
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
  return (
    <div className="mb-7">
      <span className="mb-3 block text-sm font-bold text-slate-800">{title}</span>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`whole${id}`} className="mb-2 block text-xs font-bold text-slate-600">
            Whole (optional)
          </label>
          <input
            id={`whole${id}`}
            type="number"
            step="1"
            placeholder="0"
            value={whole}
            onChange={(e) => onWhole(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`num${id}`} className="mb-2 block text-xs font-bold text-slate-600">
            Numerator
          </label>
          <input
            id={`num${id}`}
            type="number"
            step="1"
            value={num}
            onChange={(e) => onNum(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`den${id}`} className="mb-2 block text-xs font-bold text-slate-600">
            Denominator
          </label>
          <input
            id={`den${id}`}
            type="number"
            step="1"
            value={den}
            onChange={(e) => onDen(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}

function StepCard({ title, lines, highlight = false }) {
  return (
    <article
      className={`rounded-xl border p-5 ${
        highlight ? "border-blue-100 bg-blue-50" : "border-slate-100 bg-slate-50"
      }`}
    >
      <p className={`text-sm font-bold ${highlight ? "text-blue-800" : "text-slate-900"}`}>
        {title}
      </p>
      <div className="mt-3 space-y-1.5">
        {lines.map((line, i) => (
          <p
            key={i}
            className={`break-words text-sm font-semibold leading-6 tabular-nums ${
              highlight ? "text-blue-800" : "text-slate-700"
            }`}
          >
            {line}
          </p>
        ))}
      </div>
    </article>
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
