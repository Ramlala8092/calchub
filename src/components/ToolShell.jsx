import React, { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import Header from "./Header";
import Footer from "./Footer";
import RelatedTools from "./RelatedTools";
import UniversalFAQ from "./UniversalFAQ";

/* Shared building blocks for the newer tools. They reuse the same Tailwind
   classes as the existing calculators so the look stays identical. */

export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

export const money = (v, d = 0) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d })}`;

export const fmt = (v, d = 2) =>
  Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: d });

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv(rows, filename) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\n");
  downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }), filename);
}

export function Field({ label, value, onChange, suffix, hint, min = "0", step = "any", placeholder, type = "number", max }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-800">{label}</span>
      <div className="relative">
        <input
          type={type}
          min={type === "number" ? min : undefined}
          max={type === "number" ? max : undefined}
          step={type === "number" ? step : undefined}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} ${suffix ? "pr-16" : ""}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
            {suffix}
          </span>
        )}
      </div>
      {hint && <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function TextField({ label, value, onChange, placeholder, hint, rows }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-800">{label}</span>
      {rows ? (
        <textarea rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${inputClass} resize-y font-medium`} />
      ) : (
        <input type="text" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      )}
      {hint && <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function SelectField({ label, value, onChange, options, hint }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-800">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.value;
          const l = typeof o === "string" ? o : o.label;
          return (
            <option key={v} value={v}>
              {l}
            </option>
          );
        })}
      </select>
      {hint && <span className="mt-1.5 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Tabs({ options, value, onChange }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
            value === o.value
              ? "border-blue-600 bg-blue-600 text-white shadow-md"
              : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-600"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

export function PrimaryButton({ children, onClick, disabled, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function SmallButton({ children, onClick, disabled, className = "", title }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function CopyButton({ text, label = "Copy", className = "" }) {
  const [done, setDone] = useState(false);
  const go = async () => {
    try {
      await navigator.clipboard.writeText(typeof text === "function" ? text() : text);
      setDone(true);
      setTimeout(() => setDone(false), 1400);
    } catch {
      /* clipboard blocked */
    }
  };
  return (
    <SmallButton onClick={go} className={className}>
      {done ? <Check size={15} /> : <Copy size={15} />} {done ? "Copied" : label}
    </SmallButton>
  );
}

export function CsvButton({ rows, filename, label = "Download CSV" }) {
  return (
    <PrimaryButton onClick={() => downloadCsv(rows, filename)}>
      <Download size={17} /> {label}
    </PrimaryButton>
  );
}

export function Note({ children, tone = "blue" }) {
  const tones = {
    blue: "border-blue-100 bg-blue-50 text-blue-800",
    amber: "border-amber-100 bg-amber-50 text-amber-800",
    green: "border-emerald-100 bg-emerald-50 text-emerald-800",
    red: "border-red-100 bg-red-50 text-red-800",
  };
  return <div className={`rounded-xl border p-4 text-sm leading-6 ${tones[tone]}`}>{children}</div>;
}

export function ResultHero({ title, badge = "● Live Preview", icon: Icon, label, value, sub }) {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{title}</h2>
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{badge}</span>
      </div>
      <div className="mt-6 flex min-h-[170px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white p-6 text-center">
        {Icon && (
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-[7px] border-blue-100 bg-blue-50">
            <Icon size={34} className="text-blue-600" />
          </div>
        )}
        <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-1 break-words text-3xl font-extrabold tabular-nums text-slate-900">{value}</p>
        {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      </div>
    </div>
  );
}

export function BreakdownTable({ rows, title = "Breakdown" }) {
  return (
    <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-bold text-slate-800">{title}</p>
      {rows.map(([label, value, strong]) => (
        <div key={label} className={`flex justify-between gap-3 text-sm ${strong ? "border-t border-slate-200 pt-3 font-extrabold" : ""}`}>
          <span className="text-slate-600">{label}</span>
          <span className="text-right font-bold tabular-nums text-slate-900">{value}</span>
        </div>
      ))}
    </div>
  );
}

export const Card = ({ children, className = "" }) => (
  <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7 ${className}`}>{children}</section>
);

/**
 * Page scaffold: header, two cards (inputs/results), explanatory text,
 * related tools, FAQ and footer. Pass `full` for a single wide card.
 */
export default function ToolShell({ badge, title, subtitle, left, right, full, about = [], aboutHeading, faqs = [], faqDescription, children }) {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          {full ? (
            <>
              <div className="mb-6">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">{badge}</span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">{title}</h1>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">{subtitle}</p>
              </div>
              {children}
            </>
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-2">
              <Card>
                <div className="mb-7">
                  <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">{badge}</span>
                  <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">{title}</h1>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>
                </div>
                {left}
              </Card>
              <Card>{right}</Card>
            </div>
          )}

          {about.length > 0 && (
            <section className="mt-12">
              <div className="mb-8">
                <h2 className="text-3xl font-extrabold text-slate-900">
                  Everything You Need to Know <span className="text-blue-600">{aboutHeading || title}</span>
                </h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {about.map((a) => (
                  <article key={a.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-xl font-bold text-slate-900">{a.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{a.body}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          <RelatedTools />
          <div className="mt-12">
            <UniversalFAQ
              title="Frequently Asked Questions"
              description={faqDescription || `Find answers to common questions about ${title.toLowerCase()}.`}
              faqs={faqs}
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
