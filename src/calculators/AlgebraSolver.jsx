import React, { useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const algebraFaqs = [
  {
    q: "What is a linear equation in one variable?",
    a: "It is an equation where the variable (x) appears only to the first power, such as ax + b = c. It has at most one solution, unless it is always true or never true.",
  },
  {
    q: "How do I solve ax + b = c?",
    a: "Subtract b from both sides to get ax = c − b, then divide both sides by a. The solution is x = (c − b) ÷ a.",
  },
  {
    q: "What happens if a is zero?",
    a: "The x term disappears and the equation becomes b = c. If b and c are equal, every value of x works (infinitely many solutions). If they are different, no value of x works (no solution).",
  },
  {
    q: "Can this solver handle equations with x²?",
    a: "No. This tool is for linear equations. Use the Quadratic Equation Solver for equations that contain x².",
  },
  {
    q: "How can I check my answer?",
    a: "Put the value of x back into the original equation. If the left side equals the right side, the answer is correct. The solver shows this check for you.",
  },
  {
    q: "Can I enter decimals and negative numbers?",
    a: "Yes. You can enter decimal and negative values for a, b and c. Results are rounded to 6 decimal places.",
  },
];

const fmt = (n) => {
  const rounded = Math.round(n * 1e6) / 1e6;
  return String(Object.is(rounded, -0) ? 0 : rounded);
};

const signed = (n) => (n < 0 ? `− ${fmt(Math.abs(n))}` : `+ ${fmt(n)}`);

const gcd = (x, y) => (y === 0 ? Math.abs(x) : gcd(y, x % y));

const fractionText = (num, den) => {
  if (!Number.isInteger(num) || !Number.isInteger(den) || den === 0) return null;
  const g = gcd(num, den) || 1;
  let n = num / g;
  let d = den / g;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  return d === 1 ? String(n) : `${n}/${d}`;
};

export default function AlgebraSolver() {
  const [a, setA] = useState("2");
  const [b, setB] = useState("3");
  const [c, setC] = useState("11");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const solve = () => {
    setCopied(false);
    if ([a, b, c].some((v) => String(v).trim() === "")) {
      setResult(null);
      setError("Enter a value for a, b and c.");
      return;
    }
    const A = Number(a);
    const B = Number(b);
    const C = Number(c);
    if (![A, B, C].every(Number.isFinite)) {
      setResult(null);
      setError("Enter valid numbers for a, b and c.");
      return;
    }
    setError("");

    if (A === 0) {
      const all = B === C;
      setResult({
        A,
        B,
        C,
        type: all ? "all" : "none",
        nature: all ? "Infinitely many solutions" : "No solution",
        headline: all ? "Any value of x" : "No solution",
        copy: all ? "Infinitely many solutions" : "No solution",
      });
      return;
    }

    const right = C - B;
    const x = right / A;
    const check = A * x + B;
    setResult({
      A,
      B,
      C,
      type: "one",
      right,
      x,
      check,
      fraction: fractionText(right, A),
      nature: "One solution",
      headline: `x = ${fmt(x)}`,
      copy: `x = ${fmt(x)}`,
    });
  };

  const reset = () => {
    setA("2");
    setB("3");
    setC("11");
    setResult(null);
    setError("");
    setCopied(false);
  };

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.copy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const previewReady = [a, b, c].every(
    (v) => String(v).trim() !== "" && Number.isFinite(Number(v))
  );

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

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
                  Algebra Solver
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Solve one-variable linear equations in the form ax + b = c
                  with clear step-by-step working.
                </p>
              </div>

              <div className="mb-7">
                <span className="mb-3 block text-sm font-bold text-slate-800">
                  Enter Equation Values
                </span>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="algA" className="mb-2 block text-xs font-bold text-slate-600">
                      Coefficient (a)
                    </label>
                    <input
                      id="algA"
                      type="number"
                      step="any"
                      value={a}
                      onChange={(e) => setA(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="algB" className="mb-2 block text-xs font-bold text-slate-600">
                      Constant (b)
                    </label>
                    <input
                      id="algB"
                      type="number"
                      step="any"
                      value={b}
                      onChange={(e) => setB(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="algC" className="mb-2 block text-xs font-bold text-slate-600">
                      Right Side (c)
                    </label>
                    <input
                      id="algC"
                      type="number"
                      step="any"
                      value={c}
                      onChange={(e) => setC(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Equation format: ax + b = c. Decimal and negative values are supported.
                </p>
              </div>

              <div className="mb-7 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                <p className="text-xs font-medium text-slate-500">Your equation</p>
                <p className="mt-2 break-words text-xl font-extrabold text-slate-900">
                  {previewReady
                    ? `${fmt(Number(a))}x ${signed(Number(b))} = ${fmt(Number(c))}`
                    : "ax + b = c"}
                </p>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={solve}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
                >
                  <Icons.Variable size={19} />
                  Solve Equation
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
                  <h2 className="text-xl font-bold">Solution</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {result ? "● Solved" : "● Ready to Solve"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">
                  {result ? result.nature : "Solution Overview"}
                </p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">
                  {result ? result.headline : "Find Your x"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {!result
                    ? "Enter a, b and c, then press Solve Equation."
                    : result.type === "all"
                    ? "Both sides are equal for every value of x."
                    : result.type === "none"
                    ? "The two sides can never be equal, so the equation is inconsistent."
                    : "The full working is shown in the steps below."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Equation Type" value="Linear" />
                <Stat label="Solutions" value={result ? result.nature : "—"} />
                <Stat
                  label="Value of x"
                  value={result && result.type === "one" ? fmt(result.x) : "—"}
                />
                <Stat
                  label="Fraction Form"
                  value={result && result.type === "one" && result.fraction ? result.fraction : "—"}
                />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> Always check your answer by putting x
                    back into the original equation. Both sides should match.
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
                  {copied ? "Copied" : "Copy Solution"}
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
                    ? `Solving ${fmt(result.A)}x ${signed(result.B)} = ${fmt(result.C)}`
                    : "Your working will appear here."}
                </p>
              </div>
              {result && (
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  {result.nature}
                </span>
              )}
            </div>

            {result ? (
              result.type === "one" ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <StepCard
                    title="Step 1: Write the equation"
                    lines={[`${fmt(result.A)}x ${signed(result.B)} = ${fmt(result.C)}`]}
                  />
                  <StepCard
                    title={`Step 2: ${result.B < 0 ? "Add" : "Subtract"} ${fmt(Math.abs(result.B))} ${result.B < 0 ? "to" : "from"} both sides`}
                    lines={[
                      `${fmt(result.A)}x = ${fmt(result.C)} ${result.B < 0 ? "+" : "−"} ${fmt(Math.abs(result.B))}`,
                      `${fmt(result.A)}x = ${fmt(result.right)}`,
                    ]}
                  />
                  <StepCard
                    title={`Step 3: Divide both sides by ${fmt(result.A)}`}
                    lines={[
                      `x = ${fmt(result.right)} ÷ ${fmt(result.A)}`,
                      `x = ${fmt(result.x)}`,
                    ]}
                    highlight
                  />
                  <StepCard
                    title="Step 4: Check the answer"
                    lines={[
                      `${fmt(result.A)}(${fmt(result.x)}) ${signed(result.B)} = ${fmt(result.check)}`,
                      Math.abs(result.check - result.C) < 1e-6
                        ? `Left side equals ${fmt(result.C)}. Correct.`
                        : `Left side is ${fmt(result.check)}. Check your inputs.`,
                    ]}
                  />
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  <StepCard
                    title="Step 1: Write the equation"
                    lines={[`${fmt(result.A)}x ${signed(result.B)} = ${fmt(result.C)}`]}
                  />
                  <StepCard
                    title="Step 2: Notice that a = 0"
                    lines={["The x term disappears.", `The equation becomes ${fmt(result.B)} = ${fmt(result.C)}`]}
                  />
                  <StepCard
                    title="Step 3: Compare both sides"
                    lines={[
                      result.type === "all"
                        ? "Both sides are equal, so the statement is always true."
                        : "Both sides are different, so the statement is never true.",
                    ]}
                  />
                  <StepCard title="Step 4: Conclusion" lines={[result.nature]} highlight />
                </div>
              )
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.Variable size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No solution yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter the values of a, b and c, then click Solve Equation to see the answer and full working here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Linear Equations</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Linear equations are the base of algebra. Once you understand
                how to isolate the variable, you can solve many everyday
                problems about cost, speed, age and more.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How to Solve ax + b = c</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  First remove the constant b from the left side by doing the
                  opposite operation on both sides. Then divide both sides by
                  a. The result is x = (c − b) ÷ a.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Keep the Equation Balanced</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Whatever you do to one side of an equation, you must do to
                  the other side. This keeps both sides equal at every step.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Possible Outcomes</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">One Solution</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">When a is not zero, x has exactly one value.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">No Solution</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">When a is zero and b is not equal to c.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Infinite Solutions</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">When a is zero and b equals c.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about solving linear equations."
            faqs={algebraFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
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
