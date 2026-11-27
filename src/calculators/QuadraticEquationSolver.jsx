import React, { useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const quadraticFaqs = [
  {
    q: "What is a quadratic equation?",
    a: "A quadratic equation is an equation of the form ax² + bx + c = 0, where a, b and c are numbers and a is not zero.",
  },
  {
    q: "How does the quadratic formula work?",
    a: "The roots are found using x = (−b ± √(b² − 4ac)) / 2a. The part inside the square root, b² − 4ac, is called the discriminant.",
  },
  {
    q: "What does the discriminant tell me?",
    a: "If the discriminant is positive, there are two different real roots. If it is zero, there is one repeated real root. If it is negative, the roots are complex (they involve i).",
  },
  {
    q: "Why can't a be zero?",
    a: "If a is zero, the x² term disappears and the equation becomes linear (bx + c = 0). Use the Algebra Solver for linear equations.",
  },
  {
    q: "What are complex roots?",
    a: "Complex roots appear when the discriminant is negative. They are written as p ± qi, where i is the square root of −1. The parabola does not cross the x-axis in this case.",
  },
  {
    q: "Can I enter decimals or negative values?",
    a: "Yes. You can enter decimal and negative numbers for a, b and c. Results are rounded to 6 decimal places.",
  },
];

const fmt = (n) => {
  const rounded = Math.round(n * 1e6) / 1e6;
  return String(Object.is(rounded, -0) ? 0 : rounded);
};

const signed = (n) => (n < 0 ? `− ${fmt(Math.abs(n))}` : `+ ${fmt(n)}`);

const equationText = (a, b, c) =>
  `${fmt(a)}x² ${signed(b)}x ${signed(c)} = 0`;

export default function QuadraticEquationSolver() {
  const [a, setA] = useState("1");
  const [b, setB] = useState("-3");
  const [c, setC] = useState("2");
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
    if (A === 0) {
      setResult(null);
      setError("Coefficient a cannot be zero. Use the Algebra Solver for a linear equation.");
      return;
    }

    setError("");
    const d = B * B - 4 * A * C;
    const vx = -B / (2 * A);
    const vy = A * vx * vx + B * vx + C;
    const base = {
      A,
      B,
      C,
      d,
      vertex: [vx, vy],
      sum: -B / A,
      product: C / A,
    };

    if (d > 0) {
      const root = Math.sqrt(d);
      const x1 = (-B + root) / (2 * A);
      const x2 = (-B - root) / (2 * A);
      setResult({
        ...base,
        nature: "Two real roots",
        type: "real",
        roots: [x1, x2],
        display: `x₁ = ${fmt(x1)},  x₂ = ${fmt(x2)}`,
        headline: `${fmt(x1)}, ${fmt(x2)}`,
        copy: `x1 = ${fmt(x1)}\nx2 = ${fmt(x2)}`,
      });
    } else if (d === 0) {
      const x = -B / (2 * A);
      setResult({
        ...base,
        nature: "One repeated root",
        type: "equal",
        roots: [x],
        display: `x = ${fmt(x)}`,
        headline: fmt(x),
        copy: `x = ${fmt(x)}`,
      });
    } else {
      const re = -B / (2 * A);
      const im = Math.sqrt(-d) / (2 * Math.abs(A));
      setResult({
        ...base,
        nature: "Two complex roots",
        type: "complex",
        re,
        im,
        display: `x₁ = ${fmt(re)} + ${fmt(im)}i,  x₂ = ${fmt(re)} − ${fmt(im)}i`,
        headline: `${fmt(re)} ± ${fmt(im)}i`,
        copy: `x1 = ${fmt(re)} + ${fmt(im)}i\nx2 = ${fmt(re)} - ${fmt(im)}i`,
      });
    }
  };

  const reset = () => {
    setA("1");
    setB("-3");
    setC("2");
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

  const previewReady = [a, b, c].every((v) => String(v).trim() !== "" && Number.isFinite(Number(v)));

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
                  Quadratic Equation Solver
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Find the roots, discriminant and vertex of any quadratic
                  equation ax² + bx + c = 0 with step-by-step working.
                </p>
              </div>

              <div className="mb-7">
                <span className="mb-3 block text-sm font-bold text-slate-800">
                  Enter Coefficients
                </span>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="quadA" className="mb-2 block text-xs font-bold text-slate-600">
                      a (x² term)
                    </label>
                    <input
                      id="quadA"
                      type="number"
                      step="any"
                      value={a}
                      onChange={(e) => setA(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="quadB" className="mb-2 block text-xs font-bold text-slate-600">
                      b (x term)
                    </label>
                    <input
                      id="quadB"
                      type="number"
                      step="any"
                      value={b}
                      onChange={(e) => setB(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="quadC" className="mb-2 block text-xs font-bold text-slate-600">
                      c (constant)
                    </label>
                    <input
                      id="quadC"
                      type="number"
                      step="any"
                      value={c}
                      onChange={(e) => setC(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Decimal and negative values are supported. a must not be zero.
                </p>
              </div>

              <div className="mb-7 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                <p className="text-xs font-medium text-slate-500">Your equation</p>
                <p className="mt-2 break-words text-xl font-extrabold text-slate-900">
                  {previewReady ? equationText(Number(a), Number(b), Number(c)) : "ax² + bx + c = 0"}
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
                  <Icons.Sigma size={19} />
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
                  <h2 className="text-xl font-bold">Roots of the Equation</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {result ? "● Solved" : "● Ready to Solve"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">
                  {result ? result.nature : "Solution Overview"}
                </p>
                <p className="mt-2 break-words text-3xl font-extrabold md:text-4xl">
                  {result ? `x = ${result.headline}` : "Find Your Roots"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {result
                    ? "The full working is shown in the steps below the calculator."
                    : "Enter a, b and c, then press Solve Equation."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Discriminant (D)" value={result ? fmt(result.d) : "—"} />
                <Stat label="Nature of Roots" value={result ? result.nature : "—"} />
                <Stat
                  label="Vertex"
                  value={result ? `(${fmt(result.vertex[0])}, ${fmt(result.vertex[1])})` : "—"}
                />
                <Stat label="Axis of Symmetry" value={result ? `x = ${fmt(result.vertex[0])}` : "—"} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> If the discriminant is negative, the
                    parabola does not touch the x-axis and the roots are
                    complex numbers.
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
                  {copied ? "Copied" : "Copy Roots"}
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
                    ? `Solving ${equationText(result.A, result.B, result.C)} using the quadratic formula.`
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
              <div className="grid gap-4 md:grid-cols-2">
                <StepCard
                  title="Step 1: Identify a, b and c"
                  lines={[`a = ${fmt(result.A)}, b = ${fmt(result.B)}, c = ${fmt(result.C)}`]}
                />
                <StepCard
                  title="Step 2: Find the discriminant"
                  lines={[
                    "D = b² − 4ac",
                    `D = (${fmt(result.B)})² − 4(${fmt(result.A)})(${fmt(result.C)})`,
                    `D = ${fmt(result.d)}`,
                  ]}
                />
                <StepCard
                  title="Step 3: Apply the quadratic formula"
                  lines={[
                    "x = (−b ± √D) / 2a",
                    result.d >= 0
                      ? `x = (${fmt(-result.B)} ± √${fmt(result.d)}) / ${fmt(2 * result.A)}`
                      : `x = (${fmt(-result.B)} ± √(${fmt(result.d)})) / ${fmt(2 * result.A)}`,
                  ]}
                />
                <StepCard title="Step 4: Write the roots" lines={[result.display]} highlight />
                <StepCard
                  title="Sum and product of roots"
                  lines={[
                    `Sum = −b/a = ${fmt(result.sum)}`,
                    `Product = c/a = ${fmt(result.product)}`,
                  ]}
                />
                <StepCard
                  title="Parabola details"
                  lines={[
                    `Vertex = (${fmt(result.vertex[0])}, ${fmt(result.vertex[1])})`,
                    `y-intercept = ${fmt(result.C)}`,
                    `Opens ${result.A > 0 ? "upward" : "downward"}`,
                  ]}
                />
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.Sigma size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No solution yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter the coefficients a, b and c, then click Solve Equation to see the roots and full working here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Quadratic Equations</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Quadratic equations appear in algebra, physics, engineering and
                business. Understanding the discriminant makes it easy to know
                what kind of roots to expect.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">The Quadratic Formula</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  For ax² + bx + c = 0, the roots are x = (−b ± √(b² − 4ac)) / 2a.
                  This formula works for every quadratic equation, including
                  those that cannot be factored easily.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Sum and Product of Roots</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The sum of the roots is −b/a and the product of the roots is
                  c/a. You can use these two values to quickly check your answer.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Reading the Discriminant</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">D &gt; 0</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Two different real roots. The parabola crosses the x-axis twice.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">D = 0</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">One repeated real root. The parabola just touches the x-axis.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">D &lt; 0</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Two complex roots. The parabola does not meet the x-axis.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about quadratic equations, the discriminant and complex roots."
            faqs={quadraticFaqs}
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
