import React, { useMemo, useState } from "react";
import { Briefcase } from "lucide-react";
import ToolShell, { Field, SelectField, Stat, ResultHero, Note, CsvButton, money, num } from "../components/ToolShell";

// New tax regime slabs (same for FY 2025-26 and 2026-27): ₹75,000 standard deduction, rebate up to ₹12 lakh income.
function newRegimeTax(taxable) {
  const slabs = [[400000, 0], [800000, 0.05], [1200000, 0.1], [1600000, 0.15], [2000000, 0.2], [2400000, 0.25], [Infinity, 0.3]];
  let tax = 0, prev = 0;
  for (const [limit, rate] of slabs) {
    if (taxable > prev) tax += (Math.min(taxable, limit) - prev) * rate;
    prev = limit;
  }
  if (taxable <= 1200000) tax = 0;
  else tax = Math.min(tax, taxable - 1200000);
  return tax * 1.04;
}

function breakup(ctc, o) {
  const basic = (ctc * o.basicPct) / 100;
  const hra = (basic * o.hraPct) / 100;
  const variable = (ctc * o.variablePct) / 100;
  const pfBase = o.pfCap ? Math.min(basic / 12, 15000) * 12 : basic;
  const pf = pfBase * 0.12;
  const gratuity = basic * 0.0481;
  const special = Math.max(ctc - basic - hra - variable - pf - gratuity, 0);
  const grossFixed = basic + hra + special;
  const pt = o.pt * 12;
  const taxableIncome = Math.max(grossFixed + variable - 75000, 0);
  const tax = newRegimeTax(taxableIncome);
  const takeHomeYear = grossFixed + variable - pf - pt - tax;
  return { ctc, basic, hra, special, variable, pf, gratuity, grossFixed, pt, tax, takeHomeYear, monthly: takeHomeYear / 12, monthlyPreTax: (grossFixed - pf - pt) / 12 };
}

const faqs = [
  { q: "What is CTC?", a: "Cost to Company is the total amount your employer spends on you in a year. It includes your salary, employer PF, gratuity, bonus and other benefits, so your in-hand pay is always lower than CTC." },
  { q: "Why is my in-hand salary so much lower than CTC?", a: "Employer PF and gratuity are part of CTC but are not paid monthly. Employee PF, professional tax and income tax are also deducted from your pay." },
  { q: "How is the new CTC calculated after a hike?", a: "New CTC = current CTC × (1 + hike %). You can also type the new CTC directly. The breakup is then recalculated with the same structure." },
  { q: "Which tax regime does this use?", a: "The estimate uses new tax regime slabs with the ₹75,000 standard deduction and rebate up to ₹12 lakh of income. If you have large deductions, the old regime might suit you better." },
  { q: "What is a good basic salary percentage?", a: "Many companies set basic at 40–50% of CTC. A higher basic raises PF and gratuity but lowers the special allowance." },
  { q: "Is the result exact?", a: "It is an estimate. Your payslip may differ because of insurance, meal cards, bonus timing and company-specific rules." },
];

export default function SalaryHikeCtcCalculator() {
  const [ctc, setCtc] = useState("1200000");
  const [mode, setMode] = useState("percent");
  const [hike, setHike] = useState("15");
  const [newCtcIn, setNewCtcIn] = useState("1400000");
  const [basicPct, setBasicPct] = useState("40");
  const [hraPct, setHraPct] = useState("50");
  const [variablePct, setVariablePct] = useState("0");
  const [pfCap, setPfCap] = useState("yes");
  const [pt, setPt] = useState("200");

  const r = useMemo(() => {
    const cur = num(ctc);
    const next = mode === "percent" ? cur * (1 + num(hike) / 100) : num(newCtcIn);
    if (cur <= 0 || next <= 0) return null;
    const o = { basicPct: num(basicPct), hraPct: num(hraPct), variablePct: num(variablePct), pfCap: pfCap === "yes", pt: num(pt) };
    return { a: breakup(cur, o), b: breakup(next, o), hikePct: ((next - cur) / cur) * 100 };
  }, [ctc, mode, hike, newCtcIn, basicPct, hraPct, variablePct, pfCap, pt]);

  const rows = r
    ? [
        ["Basic salary", r.a.basic, r.b.basic],
        ["HRA", r.a.hra, r.b.hra],
        ["Special allowance", r.a.special, r.b.special],
        ["Variable / bonus", r.a.variable, r.b.variable],
        ["Employer PF (in CTC)", r.a.pf, r.b.pf],
        ["Gratuity (in CTC)", r.a.gratuity, r.b.gratuity],
        ["Employee PF", -r.a.pf, -r.b.pf],
        ["Professional tax", -r.a.pt, -r.b.pt],
        ["Income tax (estimate)", -r.a.tax, -r.b.tax],
      ]
    : [];

  const left = (
    <div className="space-y-4">
      <Field label="Current annual CTC (₹)" value={ctc} onChange={setCtc} suffix="INR" />
      <SelectField label="New offer entered as" value={mode} onChange={setMode} options={[{ value: "percent", label: "Hike percentage" }, { value: "amount", label: "New CTC amount" }]} />
      {mode === "percent" ? <Field label="Salary hike" value={hike} onChange={setHike} suffix="%" /> : <Field label="New annual CTC (₹)" value={newCtcIn} onChange={setNewCtcIn} suffix="INR" />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Basic (% of CTC)" value={basicPct} onChange={setBasicPct} suffix="%" />
        <Field label="HRA (% of basic)" value={hraPct} onChange={setHraPct} suffix="%" />
        <Field label="Variable pay (% of CTC)" value={variablePct} onChange={setVariablePct} suffix="%" />
        <Field label="Professional tax per month (₹)" value={pt} onChange={setPt} suffix="INR" />
      </div>
      <SelectField label="Employer PF on" value={pfCap} onChange={setPfCap} options={[{ value: "yes", label: "Basic capped at ₹15,000 a month" }, { value: "no", label: "Full basic salary" }]} />
    </div>
  );

  const right = (
    <>
      <ResultHero title="Take-Home Result" icon={Briefcase} badge={r ? "● Calculated" : "● Live Preview"} label="Monthly in-hand after the hike" value={r ? money(r.b.monthly) : "—"} sub={r ? `${money(r.b.monthly - r.a.monthly)} more than now (after tax estimate)` : "Enter your CTC"} />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Stat label="New annual CTC" value={r ? money(r.b.ctc) : "—"} />
        <Stat label="Effective hike" value={r ? `${r.hikePct.toFixed(1)}%` : "—"} />
        <Stat label="In-hand now / month" value={r ? money(r.a.monthly) : "—"} />
        <Stat label="Before-tax in-hand / month" value={r ? money(r.b.monthlyPreTax) : "—"} />
      </div>
      {r && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="bg-slate-50 text-left text-xs font-bold text-slate-500">
              <tr><th className="p-3">Per year</th><th className="p-3 text-right">Current</th><th className="p-3 text-right">After hike</th></tr>
            </thead>
            <tbody>
              {rows.map(([l, a, b]) => (
                <tr key={l} className="border-t border-slate-100">
                  <td className="p-3 text-slate-600">{l}</td>
                  <td className="p-3 text-right font-bold tabular-nums">{money(a)}</td>
                  <td className="p-3 text-right font-bold tabular-nums">{money(b)}</td>
                </tr>
              ))}
              <tr className="border-t border-slate-200 bg-slate-50 font-extrabold">
                <td className="p-3">Annual take-home</td>
                <td className="p-3 text-right tabular-nums">{money(r.a.takeHomeYear)}</td>
                <td className="p-3 text-right tabular-nums">{money(r.b.takeHomeYear)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-4"><Note>Employer PF and gratuity sit inside CTC but are not part of your monthly pay. Tax uses the new regime and is an estimate.</Note></div>
      {r && <div className="mt-5"><CsvButton filename="calchub-ctc-breakup.csv" rows={[["Component (yearly)", "Current", "After hike"], ...rows.map(([l, a, b]) => [l, a.toFixed(0), b.toFixed(0)]), ["Annual take-home", r.a.takeHomeYear.toFixed(0), r.b.takeHomeYear.toFixed(0)]]} /></div>}
    </>
  );

  return (
    <ToolShell
      badge="SALARY HIKE & CTC BREAKUP TOOL"
      title="Salary Hike & CTC Breakup Calculator"
      subtitle="See what a new offer or hike really means for your monthly take-home pay."
      left={left}
      right={right}
      aboutHeading="About CTC and Salary Hikes"
      about={[
        { title: "CTC is not take-home", body: "A bigger CTC does not always mean a proportionally bigger in-hand salary. Employer contributions, deductions and tax take a share, and the split between basic and allowances changes how much." },
        { title: "Compare offers fairly", body: "Enter each offer's CTC and the structure it uses. Looking at annual take-home instead of CTC makes two job offers much easier to compare." },
      ]}
      faqs={faqs}
    />
  );
}
