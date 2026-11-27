import React, { useRef, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const scientificFaqs = [
  {
    q: "Does the calculator support degrees and radians?",
    a: "Yes. Use the DEG / RAD toggle. In DEG mode, sin, cos and tan take angles in degrees, and the inverse functions (sin⁻¹, cos⁻¹, tan⁻¹) return degrees. In RAD mode everything uses radians.",
  },
  {
    q: "Can I use brackets?",
    a: "Yes. Brackets control the order of operations. For example, (2 + 3) × 4 gives 20, while 2 + 3 × 4 gives 14.",
  },
  {
    q: "Which functions are available?",
    a: "sin, cos, tan, sin⁻¹, cos⁻¹, tan⁻¹, square root, log (base 10), ln (natural log), absolute value, eˣ, factorial (!), powers (^) and the constants π and e.",
  },
  {
    q: "What does the Ans button do?",
    a: "Ans inserts the result of your previous calculation, so you can keep building on it. For example, after getting 25, typing sqrt(Ans) gives 5.",
  },
  {
    q: "Can I type with my keyboard?",
    a: "Yes. Type the expression directly into the box and press Enter to calculate. Use sqrt(, sin(, log( and so on for functions, and ^ for powers.",
  },
  {
    q: "Why do I get an error for some inputs?",
    a: "The calculator shows an error for invalid maths, such as dividing by zero, square root of a negative number, log of zero or a negative number, or a factorial of a non-whole number. The message tells you what to fix.",
  },
];

const snap = (x) => (Math.abs(x) < 1e-12 ? 0 : x);
const toRad = (x) => (x * Math.PI) / 180;
const toDeg = (x) => (x * 180) / Math.PI;

const FUNCTIONS = {
  sin: (x, deg) => snap(Math.sin(deg ? toRad(x) : x)),
  cos: (x, deg) => snap(Math.cos(deg ? toRad(x) : x)),
  tan: (x, deg) => {
    if (deg && (((x % 180) + 180) % 180) === 90) {
      throw new Error("tan is undefined at this angle.");
    }
    return snap(Math.tan(deg ? toRad(x) : x));
  },
  asin: (x, deg) => {
    if (x < -1 || x > 1) throw new Error("sin⁻¹ needs a value between −1 and 1.");
    const r = Math.asin(x);
    return deg ? toDeg(r) : r;
  },
  acos: (x, deg) => {
    if (x < -1 || x > 1) throw new Error("cos⁻¹ needs a value between −1 and 1.");
    const r = Math.acos(x);
    return deg ? toDeg(r) : r;
  },
  atan: (x, deg) => {
    const r = Math.atan(x);
    return deg ? toDeg(r) : r;
  },
  sqrt: (x) => {
    if (x < 0) throw new Error("Square root of a negative number is not a real number.");
    return Math.sqrt(x);
  },
  log: (x) => {
    if (x <= 0) throw new Error("log needs a number greater than zero.");
    return Math.log10(x);
  },
  ln: (x) => {
    if (x <= 0) throw new Error("ln needs a number greater than zero.");
    return Math.log(x);
  },
  abs: (x) => Math.abs(x),
  exp: (x) => Math.exp(x),
};

function factorial(n) {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error("Factorial works for whole numbers from 0 to 170.");
  }
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function evaluate(source, degrees, ans) {
  const input = source
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/\s+/g, "");
  if (!input) throw new Error("Enter an expression to calculate.");

  let i = 0;
  const peek = () => input[i];
  const eat = (c) => {
    if (input[i] === c) {
      i += 1;
      return true;
    }
    return false;
  };
  const isDigit = (ch) => ch !== undefined && /[0-9.]/.test(ch);
  const isLetter = (ch) => ch !== undefined && /[a-z]/i.test(ch);

  const number = () => {
    const start = i;
    while (isDigit(peek())) i += 1;
    const text = input.slice(start, i);
    const n = Number(text);
    if (text === "." || (text.match(/\./g) || []).length > 1 || !Number.isFinite(n)) {
      throw new Error("Invalid number in the expression.");
    }
    return n;
  };

  const atom = () => {
    if (eat("(")) {
      const v = expression();
      if (!eat(")")) throw new Error("Missing closing bracket ).");
      return v;
    }
    if (isDigit(peek())) return number();
    if (peek() === "π") {
      i += 1;
      return Math.PI;
    }
    if (isLetter(peek())) {
      const name = input.slice(i).match(/^[a-z]+/i)[0].toLowerCase();
      i += name.length;
      if (name === "pi") return Math.PI;
      if (name === "e") return Math.E;
      if (name === "ans") {
        if (ans === null) throw new Error("No previous answer yet. Calculate something first.");
        return ans;
      }
      const fn = FUNCTIONS[name];
      if (!fn) throw new Error(`Unknown function "${name}".`);
      if (!eat("(")) throw new Error(`Write the value inside brackets, like ${name}(value).`);
      const arg = expression();
      if (!eat(")")) throw new Error("Missing closing bracket ).");
      return fn(arg, degrees);
    }
    if (peek() === undefined) throw new Error("The expression is incomplete.");
    throw new Error(`Unexpected "${peek()}" in the expression.`);
  };

  const postfix = () => {
    let v = atom();
    while (eat("!")) v = factorial(v);
    return v;
  };

  const power = () => {
    const base = postfix();
    if (eat("^")) return base ** unary();
    return base;
  };

  const unary = () => {
    if (eat("-")) return -unary();
    if (eat("+")) return unary();
    return power();
  };

  const term = () => {
    let v = unary();
    while (true) {
      if (eat("*")) {
        v *= unary();
      } else if (eat("/")) {
        const d = unary();
        if (d === 0) throw new Error("Cannot divide by zero.");
        v /= d;
      } else if (peek() === "(" || peek() === "π" || isLetter(peek()) || isDigit(peek())) {
        v *= power();
      } else {
        break;
      }
    }
    return v;
  };

  const expression = () => {
    let v = term();
    while (true) {
      if (eat("+")) v += term();
      else if (eat("-")) v -= term();
      else break;
    }
    return v;
  };

  const result = expression();
  if (i !== input.length) {
    throw new Error(`Unexpected "${input[i]}" — check your brackets and operators.`);
  }
  if (!Number.isFinite(result)) throw new Error("The result is undefined or too large.");
  return result;
}

const formatValue = (n) => {
  const abs = Math.abs(n);
  if (abs >= 1e15 || (abs > 0 && abs < 1e-6)) return scientific(n);
  return Number(n.toPrecision(12)).toLocaleString("en-IN", {
    maximumFractionDigits: 10,
  });
};

const scientific = (n) =>
  Number(n.toPrecision(12)).toExponential(6).replace(/\.?0+e/, "e");

const plainValue = (n) => String(Number(n.toPrecision(12)));

const FUNCTION_KEYS = [
  ["sin", "sin("],
  ["cos", "cos("],
  ["tan", "tan("],
  ["√", "sqrt("],
  ["sin⁻¹", "asin("],
  ["cos⁻¹", "acos("],
  ["tan⁻¹", "atan("],
  ["eˣ", "exp("],
  ["log", "log("],
  ["ln", "ln("],
  ["|x|", "abs("],
  ["x!", "!"],
];

const NUMBER_KEYS = [
  ["7", "7", "num"],
  ["8", "8", "num"],
  ["9", "9", "num"],
  ["÷", "÷", "op"],
  ["4", "4", "num"],
  ["5", "5", "num"],
  ["6", "6", "num"],
  ["×", "×", "op"],
  ["1", "1", "num"],
  ["2", "2", "num"],
  ["3", "3", "num"],
  ["−", "−", "op"],
  ["0", "0", "num"],
  [".", ".", "num"],
  ["(", "(", "op"],
  [")", ")", "op"],
  ["+", "+", "op"],
  ["^", "^", "op"],
  ["π", "π", "op"],
  ["e", "e", "op"],
];

const KEY_STYLES = {
  fn: "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700",
  num: "border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50",
  op: "border-blue-100 bg-blue-50 text-blue-700 hover:border-blue-300 hover:bg-blue-100",
};

export default function ScientificCalculator() {
  const inputRef = useRef(null);
  const [expression, setExpression] = useState("");
  const [degrees, setDegrees] = useState(true);
  const [result, setResult] = useState(null);
  const [lastAnswer, setLastAnswer] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const insert = (text) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? expression.length;
    const end = el?.selectionEnd ?? start;
    setExpression(expression.slice(0, start) + text + expression.slice(end));
    setError("");
    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        const pos = start + text.length;
        el.setSelectionRange(pos, pos);
      }
    });
  };

  const backspace = () => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? expression.length;
    const end = el?.selectionEnd ?? start;
    let from = start;
    let to = end;
    if (start === end) {
      if (start === 0) return;
      from = start - 1;
    }
    setExpression(expression.slice(0, from) + expression.slice(to));
    setError("");
    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(from, from);
      }
    });
  };

  const clearAll = () => {
    setExpression("");
    setResult(null);
    setError("");
    setCopied(false);
  };

  const calculate = () => {
    setCopied(false);
    try {
      const value = evaluate(expression, degrees, lastAnswer);
      setResult({ value, expr: expression, degrees });
      setLastAnswer(value);
      setHistory((items) =>
        [{ id: `${Date.now()}-${items.length}`, expr: expression, value, degrees }, ...items].slice(0, 10)
      );
      setError("");
    } catch (e) {
      setResult(null);
      setError(e.message);
    }
  };

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(plainValue(result.value));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const reuse = (expr) => {
    setExpression(expr);
    setError("");
    requestAnimationFrame(() => inputRef.current?.focus());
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
                  Scientific Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Solve everyday and advanced mathematical expressions with
                  trigonometry, powers, roots, logarithms and factorials.
                </p>
              </div>

              <div className="mb-7">
                <span className="mb-3 block text-sm font-bold text-slate-800">
                  Angle Mode
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "DEG (Degrees)", value: true },
                    { label: "RAD (Radians)", value: false },
                  ].map((mode) => {
                    const active = degrees === mode.value;
                    return (
                      <button
                        key={mode.label}
                        type="button"
                        onClick={() => setDegrees(mode.value)}
                        className={`rounded-lg border px-2 py-2.5 text-xs font-bold transition ${
                          active
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-7">
                <label htmlFor="scientificExpression" className="mb-2 block text-sm font-bold text-slate-800">
                  Enter Expression
                </label>
                <input
                  id="scientificExpression"
                  ref={inputRef}
                  type="text"
                  inputMode="none"
                  autoComplete="off"
                  spellCheck={false}
                  value={expression}
                  onChange={(e) => {
                    setExpression(e.target.value);
                    setError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && calculate()}
                  placeholder="e.g. sin(30) + sqrt(16)"
                  aria-label="Math expression"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-right text-xl font-extrabold text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Tap the keys or type with your keyboard, then press Calculate
                  or Enter.
                </p>
              </div>

              <div className="mb-3 grid grid-cols-4 gap-2">
                {FUNCTION_KEYS.map(([label, value]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => insert(value)}
                    className={`rounded-xl border px-2 py-3 text-sm font-bold transition ${KEY_STYLES.fn}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mb-3 grid grid-cols-4 gap-2">
                {NUMBER_KEYS.map(([label, value, kind]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => insert(value)}
                    className={`rounded-xl border px-2 py-3 text-sm font-bold transition ${KEY_STYLES[kind]}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mb-7 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={backspace}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <Icons.Delete size={16} />
                  Delete
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <Icons.RotateCcw size={16} />
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => insert("Ans")}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                >
                  Ans
                </button>
              </div>

              {error && (
                <div role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={calculate}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
              >
                <Calculator size={19} />
                Calculate
              </button>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Calculation Result</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {result ? "● Calculated" : "● Ready to Calculate"}
                  </span>
                </div>
                <p className="mt-7 break-all text-sm text-blue-100">
                  {result ? result.expr : "Result Overview"}
                </p>
                <p className="mt-2 break-all text-3xl font-extrabold md:text-4xl">
                  {result ? `= ${formatValue(result.value)}` : "Your Answer"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {result
                    ? `Calculated in ${result.degrees ? "degree" : "radian"} mode.`
                    : "Enter an expression and press Calculate to see the answer."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Angle Mode" value={degrees ? "Degrees (DEG)" : "Radians (RAD)"} />
                <Stat label="Last Answer (Ans)" value={lastAnswer === null ? "—" : formatValue(lastAnswer)} />
                <Stat label="Calculations Done" value={history.length} />
                <Stat label="Scientific Form" value={result ? scientific(result.value) : "—"} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> Use Ans to reuse your last answer, and
                    switch between DEG and RAD before using sin, cos or tan.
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
                  Calculation History
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {history.length > 0
                    ? "Your last 10 calculations. Use any of them again with one click."
                    : "Your calculations will appear here."}
                </p>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <Icons.Trash2 size={15} />
                  Clear History
                </button>
              )}
            </div>

            {history.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"
                  >
                    <div className="min-w-0">
                      <p className="break-all text-sm font-semibold text-slate-600">{item.expr}</p>
                      <p className="mt-1 break-all text-lg font-extrabold text-slate-900">
                        = {formatValue(item.value)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{item.degrees ? "DEG" : "RAD"} mode</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => reuse(item.expr)}
                      className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-blue-600 transition hover:border-blue-300 hover:bg-blue-50"
                    >
                      Use
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.History size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No calculations yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Enter an expression and click Calculate. Your recent calculations will be saved here for quick reuse.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Scientific Calculations</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                A scientific calculator goes beyond basic arithmetic. It helps
                students, engineers and professionals work with angles,
                exponents, roots and logarithms quickly and accurately.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Order of Operations</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The calculator follows the standard order: brackets first,
                  then factorials and powers, then multiplication and division,
                  and finally addition and subtraction.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Degrees and Radians</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Degrees split a circle into 360 parts, while radians measure
                  angles using π (a full circle is 2π). Choose the mode that
                  matches your problem before using trigonometric functions.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Supported Functions and Operators</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Basic Operators</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">+, −, ×, ÷, powers (^), factorial (!) and brackets.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Trigonometry</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">sin, cos, tan and their inverses sin⁻¹, cos⁻¹, tan⁻¹.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Roots, Logs and Constants</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Square root, log, ln, |x|, eˣ and the constants π and e.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about the scientific calculator, angle modes and supported functions."
            faqs={scientificFaqs}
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
