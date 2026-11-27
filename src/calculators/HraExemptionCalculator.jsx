import React, { useMemo, useState } from "react";
import { Building } from "lucide-react";
import ToolShell, { Field, SelectField, Stat, ResultHero, BreakdownTable, Note, CsvButton, money, num } from "../components/ToolShell";

// From 1 April 2026 the 50% category covers eight cities.
const METROS = ["Delhi", "Mumbai", "Kolkata", "Chennai", "Bengaluru", "Hyderabad", "Pune", "Ahmedabad"];

const faqs = [
  { q: "How is HRA exemption calculated?", a: "The exempt amount is the lowest of three figures: the HRA you actually receive, the rent you pay minus 10% of your basic salary plus DA, and 50% (metro) or 40% (non-metro) of your basic salary plus DA." },
  { q: "Which cities count as metro for HRA?", a: "Delhi, Mumbai, Kolkata and Chennai, along with Bengaluru, Hyderabad, Pune and Ahmedabad from 1 April 2026, qualify for the 50% limit. All other cities use 40%." },
  { q: "Is HRA exemption available in the new tax regime?", a: "No. HRA exemption can be claimed only under the old tax regime. Compare both regimes in the Income Tax Calculator before you choose." },
  { q: "What counts as salary for HRA?", a: "Basic salary plus dearness allowance (if it forms part of retirement benefits) and commission that is a fixed percentage of turnover. Special allowances and bonuses are generally not included." },
  { q: "Do I need rent receipts or the landlord's PAN?", a: "Keep rent receipts and the rental agreement. If your yearly rent is above ₹1,00,000, your employer will usually ask for the landlord's PAN." },
  { q: "Can I claim HRA if I pay rent to my parents?", a: "Yes, if you actually pay rent, have a rent agreement or receipts, and your parents declare the rent as income in their return. Ask a tax professional for your specific case." },
];

export default function HraExemptionCalculator() {
  const [basic, setBasic] = useState("50000");
  const [da, setDa] = useState("0");
  const [hra, setHra] = useState("20000");
  const [rent, setRent] = useState("18000");
  const [city, setCity] = useState("Delhi");
  const [months, setMonths] = useState("12");

  const r = useMemo(() => {
    const m = Math.min(Math.max(num(months), 0), 12);
    if (m === 0 || num(basic) <= 0) return null;
    const salary = (num(basic) + num(da)) * m;
    const received = num(hra) * m;
    const rentPaid = num(rent) * m;
    const metro = METROS.includes(city);
    const a = received;
    const b = Math.max(rentPaid - 0.1 * salary, 0);
    const c = salary * (metro ? 0.5 : 0.4);
    const exempt = Math.min(a, b, c);
    const which = exempt === a ? "Actual HRA received" : exempt === b ? "Rent paid minus 10% of salary" : `${metro ? "50%" : "40%"} of salary`;
    return { m, salary, received, rentPaid, metro, a, b, c, exempt, taxable: received - exempt, which };
  }, [basic, da, hra, rent, city, months]);

  const left = (
    <div className="space-y-4">
      <Field label="Basic salary per month (₹)" value={basic} onChange={setBasic} suffix="INR" />
      <Field label="Dearness allowance per month (₹)" value={da} onChange={setDa} suffix="INR" hint="Leave 0 if you don't get DA." />
      <Field label="HRA received per month (₹)" value={hra} onChange={setHra} suffix="INR" />
      <Field label="Rent paid per month (₹)" value={rent} onChange={setRent} suffix="INR" />
      <SelectField label="City of residence" value={city} onChange={setCity} options={[...METROS, "Other city"]} />
      <Field label="Months of rent paid in the year" value={months} onChange={setMonths} suffix="Months" max="12" />
      <Note>HRA exemption applies only under the old tax regime.</Note>
    </div>
  );

  const right = (
    <>
      <ResultHero title="HRA Exemption Result" icon={Building} badge={r ? "● Calculated" : "● Live Preview"}  label="Tax-exempt HRA (per year)" value={r ? money(r.exempt) : "—"} sub={r ? `Taxable HRA: ${money(r.taxable)}` : "Enter your salary and rent"} />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Stat label="Exempt per month" value={r ? money(r.exempt / r.m) : "—"} />
        <Stat label="Taxable HRA per year" value={r ? money(r.taxable) : "—"} />
      </div>
      <BreakdownTable
        title="The three limits (lowest applies)"
        rows={r ? [["Actual HRA received", money(r.a)], ["Rent paid − 10% of salary", money(r.b)], [`${r.metro ? "50%" : "40%"} of salary`, money(r.c)], ["Exempt amount", money(r.exempt), true]] : []}
      />
      {r && <p className="mt-4 text-sm text-slate-600">The lowest limit is <strong>{r.which}</strong>.</p>}
      {r && <div className="mt-5"><CsvButton filename="calchub-hra-exemption.csv" rows={[["Metric", "Value"], ["Annual salary (basic + DA)", r.salary], ["HRA received", r.received], ["Rent paid", r.rentPaid], ["Exempt HRA", r.exempt.toFixed(0)], ["Taxable HRA", r.taxable.toFixed(0)]]} /></div>}
    </>
  );

  return (
    <ToolShell
      badge="HRA EXEMPTION CALCULATOR TOOL"
      title="HRA Exemption Calculator"
      subtitle="Work out how much of your House Rent Allowance is tax-free every year."
      left={left}
      right={right}
      aboutHeading="About HRA Exemption"
      about={[
        { title: "The three-limit rule", body: "Your exemption can never exceed the HRA you receive, the rent you pay beyond 10% of your salary, or a fixed share of your salary based on the city you live in. The smallest of the three is exempt." },
        { title: "Planning tips", body: "If your rent is low, the second limit usually decides your exemption. Paying a little more rent, with proper receipts, can raise the exemption until it reaches the other two limits." },
      ]}
      faqs={faqs}
    />
  );
}
