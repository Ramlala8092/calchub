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
  { id: "scalar", label: "k × A", name: "Scalar Multiplication", needsScalar: true },
  { id: "transpose", label: "Aᵀ", name: "Transpose" },
  { id: "det", label: "det(A)", name: "Determinant", square: true },
  { id: "inverse", label: "A⁻¹", name: "Inverse", square: true },
  { id: "rank", label: "rank(A)", name: "Rank" },
  { id: "trace", label: "trace(A)", name: "Trace", square: true },
];

const matrixFaqs = [
  {
    q: "What is a matrix calculator?",
    a: "A matrix calculator performs matrix operations such as addition, subtraction, multiplication, transpose, determinant, inverse, rank and trace without manual calculation.",
  },
  {
    q: "When can two matrices be multiplied?",
    a: "Matrix A and Matrix B can be multiplied only when the number of columns in A equals the number of rows in B. The result has the rows of A and the columns of B.",
  },
  {
    q: "When can two matrices be added or subtracted?",
    a: "Both matrices must have exactly the same number of rows and columns. The calculator adds or subtracts the values at the same position.",
  },
  {
    q: "Which matrices have a determinant or inverse?",
    a: "Only square matrices (same number of rows and columns) have a determinant. A square matrix has an inverse only when its determinant is not zero.",
  },
  {
    q: "What does the rank of a matrix mean?",
    a: "Rank is the number of linearly independent rows (or columns) in a matrix. It shows how much independent information the matrix holds.",
  },
  {
    q: "What size of matrix can I use?",
    a: "You can use matrices from 1 × 1 up to 6 × 6. Decimal and negative numbers are supported.",
  },
];

const EPS = 1e-10;

const makeMatrix = (rows, cols, fill = "0") =>
  Array.from({ length: rows }, () => Array.from({ length: cols }, () => fill));

const resizeMatrix = (matrix, rows, cols) =>
  Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => matrix[r]?.[c] ?? "0")
  );

const parseMatrix = (matrix) => {
  const out = matrix.map((row) =>
    row.map((cell) => (String(cell).trim() === "" ? NaN : Number(cell)))
  );
  return out.every((row) => row.every(Number.isFinite)) ? out : null;
};

const fmt = (n) => {
  const rounded = Math.round(n * 1e6) / 1e6;
  return String(Object.is(rounded, -0) ? 0 : rounded);
};

function determinant(m) {
  const n = m.length;
  const a = m.map((row) => [...row]);
  let det = 1;
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(a[r][i]) > Math.abs(a[pivot][i])) pivot = r;
    }
    if (Math.abs(a[pivot][i]) < EPS) return 0;
    if (pivot !== i) {
      [a[pivot], a[i]] = [a[i], a[pivot]];
      det *= -1;
    }
    det *= a[i][i];
    for (let r = i + 1; r < n; r++) {
      const factor = a[r][i] / a[i][i];
      for (let c = i; c < n; c++) a[r][c] -= factor * a[i][c];
    }
  }
  return det;
}

function inverse(m) {
  const n = m.length;
  const a = m.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(a[r][i]) > Math.abs(a[pivot][i])) pivot = r;
    }
    if (Math.abs(a[pivot][i]) < EPS) return null;
    [a[pivot], a[i]] = [a[i], a[pivot]];
    const div = a[i][i];
    for (let c = 0; c < 2 * n; c++) a[i][c] /= div;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const factor = a[r][i];
      for (let c = 0; c < 2 * n; c++) a[r][c] -= factor * a[i][c];
    }
  }
  return a.map((row) => row.slice(n));
}

function rankOf(m) {
  const a = m.map((row) => [...row]);
  const rows = a.length;
  const cols = a[0].length;
  let rank = 0;
  for (let c = 0; c < cols && rank < rows; c++) {
    let pivot = rank;
    for (let r = rank + 1; r < rows; r++) {
      if (Math.abs(a[r][c]) > Math.abs(a[pivot][c])) pivot = r;
    }
    if (Math.abs(a[pivot][c]) < EPS) continue;
    [a[pivot], a[rank]] = [a[rank], a[pivot]];
    for (let r = rank + 1; r < rows; r++) {
      const factor = a[r][c] / a[rank][c];
      for (let k = c; k < cols; k++) a[r][k] -= factor * a[rank][k];
    }
    rank += 1;
  }
  return rank;
}

export default function MatrixCalculator() {
  const [op, setOp] = useState("add");
  const [rowsA, setRowsA] = useState(2);
  const [colsA, setColsA] = useState(2);
  const [rowsB, setRowsB] = useState(2);
  const [colsB, setColsB] = useState(2);
  const [matrixA, setMatrixA] = useState([
    ["1", "2"],
    ["3", "4"],
  ]);
  const [matrixB, setMatrixB] = useState([
    ["5", "6"],
    ["7", "8"],
  ]);
  const [scalar, setScalar] = useState("2");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const current = OPERATIONS.find((item) => item.id === op);

  const changeSizeA = (rows, cols) => {
    setRowsA(rows);
    setColsA(cols);
    setMatrixA((m) => resizeMatrix(m, rows, cols));
  };

  const changeSizeB = (rows, cols) => {
    setRowsB(rows);
    setColsB(cols);
    setMatrixB((m) => resizeMatrix(m, rows, cols));
  };

  const updateCell = (setter, r, c, value) => {
    setter((m) =>
      m.map((row, ri) =>
        ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row
      )
    );
  };

  const calculate = () => {
    setCopied(false);
    const A = parseMatrix(matrixA);
    if (!A) {
      setResult(null);
      setError("Fill every cell of Matrix A with a valid number.");
      return;
    }

    let B = null;
    if (current.needsB) {
      B = parseMatrix(matrixB);
      if (!B) {
        setResult(null);
        setError("Fill every cell of Matrix B with a valid number.");
        return;
      }
    }

    let k = 0;
    if (current.needsScalar) {
      k = Number(scalar);
      if (scalar.trim() === "" || !Number.isFinite(k)) {
        setResult(null);
        setError("Enter a valid number for the scalar value.");
        return;
      }
    }

    if ((op === "add" || op === "sub") && (rowsA !== rowsB || colsA !== colsB)) {
      setResult(null);
      setError("For addition and subtraction, both matrices must have the same size.");
      return;
    }
    if (op === "mul" && colsA !== rowsB) {
      setResult(null);
      setError("For multiplication, columns of Matrix A must equal rows of Matrix B.");
      return;
    }
    if (current.square && rowsA !== colsA) {
      setResult(null);
      setError(`${current.name} needs a square matrix. Set Matrix A rows equal to columns.`);
      return;
    }

    setError("");

    switch (op) {
      case "add":
        setResult({ kind: "matrix", title: "A + B", data: A.map((row, i) => row.map((v, j) => v + B[i][j])) });
        break;
      case "sub":
        setResult({ kind: "matrix", title: "A − B", data: A.map((row, i) => row.map((v, j) => v - B[i][j])) });
        break;
      case "mul": {
        const data = A.map((row) =>
          B[0].map((_, j) => row.reduce((sum, v, t) => sum + v * B[t][j], 0))
        );
        setResult({ kind: "matrix", title: "A × B", data });
        break;
      }
      case "scalar":
        setResult({ kind: "matrix", title: `${fmt(k)} × A`, data: A.map((row) => row.map((v) => v * k)) });
        break;
      case "transpose":
        setResult({ kind: "matrix", title: "Transpose of A", data: A[0].map((_, j) => A.map((row) => row[j])) });
        break;
      case "det":
        setResult({ kind: "scalar", title: "Determinant of A", value: determinant(A) });
        break;
      case "inverse": {
        const inv = inverse(A);
        if (!inv) {
          setResult(null);
          setError("This matrix is singular (determinant is 0), so it has no inverse.");
          return;
        }
        setResult({ kind: "matrix", title: "Inverse of A", data: inv });
        break;
      }
      case "rank":
        setResult({ kind: "scalar", title: "Rank of A", value: rankOf(A) });
        break;
      case "trace":
        setResult({ kind: "scalar", title: "Trace of A", value: A.reduce((s, row, i) => s + row[i], 0) });
        break;
      default:
        break;
    }
  };

  const reset = () => {
    setOp("add");
    setRowsA(2);
    setColsA(2);
    setRowsB(2);
    setColsB(2);
    setMatrixA([["1", "2"], ["3", "4"]]);
    setMatrixB([["5", "6"], ["7", "8"]]);
    setScalar("2");
    setResult(null);
    setError("");
    setCopied(false);
  };

  const copyResult = async () => {
    if (!result) return;
    const text =
      result.kind === "scalar"
        ? fmt(result.value)
        : result.data.map((row) => row.map(fmt).join("\t")).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const resultSize =
    result?.kind === "matrix"
      ? `${result.data.length} × ${result.data[0].length}`
      : result
      ? "Single value"
      : "—";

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
                  Matrix Calculator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Add, subtract, multiply, transpose and invert matrices, or
                  find the determinant, rank and trace in one click.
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
                <p className="mt-2 text-xs text-slate-500">
                  Selected: {current.name}
                </p>
              </div>

              <MatrixEditor
                id="A"
                title="Matrix A"
                rows={rowsA}
                cols={colsA}
                matrix={matrixA}
                onSize={changeSizeA}
                onCell={(r, c, v) => updateCell(setMatrixA, r, c, v)}
              />

              {current.needsB && (
                <MatrixEditor
                  id="B"
                  title="Matrix B"
                  rows={rowsB}
                  cols={colsB}
                  matrix={matrixB}
                  onSize={changeSizeB}
                  onCell={(r, c, v) => updateCell(setMatrixB, r, c, v)}
                />
              )}

              {current.needsScalar && (
                <div className="mb-7">
                  <label htmlFor="matrixScalar" className="mb-2 block text-sm font-bold text-slate-800">
                    Scalar Value (k)
                  </label>
                  <input
                    id="matrixScalar"
                    type="number"
                    step="any"
                    value={scalar}
                    onChange={(e) => setScalar(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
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
                  <Icons.Sigma size={19} />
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
                  <h2 className="text-xl font-bold">Matrix Result</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {result ? "● Calculated" : "● Ready to Calculate"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">
                  {result ? result.title : "Result Overview"}
                </p>
                <p className="mt-2 text-3xl font-extrabold md:text-4xl">
                  {result
                    ? result.kind === "scalar"
                      ? fmt(result.value)
                      : resultSize
                    : "Enter Your Matrix"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {result
                    ? result.kind === "scalar"
                      ? "Your answer is shown above. Change any value and calculate again."
                      : "Your result matrix is shown in the table below."
                    : "Choose an operation, fill in the values and press Calculate."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Operation" value={current.name} />
                <Stat label="Matrix A Size" value={`${rowsA} × ${colsA}`} />
                <Stat label="Matrix B Size" value={current.needsB ? `${rowsB} × ${colsB}` : "Not needed"} />
                <Stat label="Result Size" value={resultSize} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> For multiplication, columns of A must
                    match rows of B. Determinant, inverse and trace need a
                    square matrix.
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
                <h2 className="text-xl font-extrabold text-slate-900">Result</h2>
                <p className="mt-2 text-sm text-slate-500">
                  {result
                    ? `${result.title} — values are rounded to 6 decimal places.`
                    : "Your calculated result will appear here."}
                </p>
              </div>
              {result && (
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  {resultSize}
                </span>
              )}
            </div>

            {result ? (
              result.kind === "matrix" ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-center text-sm">
                    <tbody>
                      {result.data.map((row, r) => (
                        <tr key={r} className="hover:bg-slate-50">
                          {row.map((value, c) => (
                            <td
                              key={c}
                              className="min-w-[80px] border border-slate-200 px-4 py-3 font-bold tabular-nums text-slate-800"
                            >
                              {fmt(value)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-6 text-center">
                  <p className="text-sm font-medium text-blue-700">{result.title}</p>
                  <p className="mt-2 text-4xl font-extrabold tabular-nums text-slate-900">
                    {fmt(result.value)}
                  </p>
                </div>
              )
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.Grid3X3 size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No result yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Choose an operation, enter your matrix values and click Calculate to see the result here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Matrices</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                A matrix is a rectangular arrangement of numbers in rows and
                columns. Matrices are used in algebra, physics, computer
                graphics, statistics and engineering.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">What Is a Matrix?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  A matrix with m rows and n columns is called an m × n matrix.
                  Each number inside it is called an element. For example, a
                  2 × 3 matrix has 2 rows and 3 columns.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Determinant and Inverse</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  The determinant is a single number calculated from a square
                  matrix. If it is not zero, the matrix has an inverse, which
                  gives the identity matrix when multiplied with the original.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Quick Rules for Matrix Operations</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Add and Subtract</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Both matrices must have the same number of rows and columns.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Multiply</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Columns of the first matrix must equal rows of the second. Order matters: A × B is not always B × A.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Square Matrix Only</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Determinant, inverse and trace work only when rows equal columns.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about matrix operations, determinants, inverses and more."
            faqs={matrixFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}

function MatrixEditor({ id, title, rows, cols, matrix, onSize, onCell }) {
  const sizes = [1, 2, 3, 4, 5, 6];
  const selectClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mb-7">
      <span className="mb-3 block text-sm font-bold text-slate-800">{title}</span>
      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`rows${id}`} className="mb-2 block text-xs font-bold text-slate-600">
            Rows
          </label>
          <select
            id={`rows${id}`}
            value={rows}
            onChange={(e) => onSize(Number(e.target.value), cols)}
            className={selectClass}
          >
            {sizes.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`cols${id}`} className="mb-2 block text-xs font-bold text-slate-600">
            Columns
          </label>
          <select
            id={`cols${id}`}
            value={cols}
            onChange={(e) => onSize(rows, Number(e.target.value))}
            className={selectClass}
          >
            {sizes.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(64px, 1fr))` }}
        >
          {matrix.map((row, r) =>
            row.map((value, c) => (
              <input
                key={`${r}-${c}`}
                type="number"
                step="any"
                aria-label={`${title} row ${r + 1} column ${c + 1}`}
                value={value}
                onChange={(e) => onCell(r, c, e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2.5 text-center text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            ))
          )}
        </div>
      </div>
    </div>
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
