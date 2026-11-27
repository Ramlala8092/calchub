import React, { useMemo, useState } from "react";
import { Home } from "lucide-react";
import ToolShell, { Field, SelectField, Tabs, Stat, ResultHero, BreakdownTable, Note, CsvButton, CopyButton, money, num } from "../components/ToolShell";

const emiOf = (P, r, n) => (r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
const pvOf = (emi, r, n) => (r === 0 ? emi * n : (emi * (1 - Math.pow(1 + r, -n))) / r);

function simulate({ P, annual, years, monthlyExtra = 0, yearlyExtra = 0, lump = 0, lumpMonth = 0 }) {
  const r = annual / 1200;
  const n = Math.round(years * 12);
  const emi = emiOf(P, r, n);
  let bal = P, m = 0, interest = 0;
  while (bal > 0.5 && m < n + 1) {
    m++;
    const int = bal * r;
    interest += int;
    const principal = Math.min(emi - int, bal);
    bal -= principal;
    let extra = monthlyExtra;
    if (m % 12 === 0) extra += yearlyExtra;
    if (m === lumpMonth) extra += lump;
    if (extra > 0 && bal > 0) bal -= Math.min(extra, bal);
  }
  return { months: m, interest, emi };
}

const years = (m) => `${Math.floor(m / 12)} yrs ${m % 12} mths`;

const faqs = [
  { q: "How do banks decide my home loan eligibility?", a: "Most lenders look at your net monthly income, existing EMIs, age, credit score and the property value. A common rule is that total EMIs (old and new) should stay within about 40–55% of your monthly income, known as the FOIR." },
  { q: "What is FOIR?", a: "FOIR (Fixed Obligation to Income Ratio) is the share of your monthly income that goes to fixed loan repayments. A higher FOIR gives a bigger eligible loan but leaves less room for other expenses." },
  { q: "Does a part-payment reduce my EMI or my tenure?", a: "This calculator keeps your EMI the same and shows how the loan closes sooner. Many banks also let you ask for a lower EMI with the same tenure, but shortening the tenure usually saves more interest." },
  { q: "Is there a prepayment penalty on home loans?", a: "For floating-rate home loans taken by individuals, RBI rules do not allow lenders to charge a prepayment penalty. Fixed-rate loans or loans taken in a company name may have charges, so check your loan agreement." },
  { q: "Can I add the down payment to see my property budget?", a: "Yes. Enter the down payment percentage and the calculator shows the approximate property value you can buy: the eligible loan plus your own contribution." },
  { q: "Are the results guaranteed by a bank?", a: "No. This is an estimate for planning. The final loan amount depends on the lender's credit assessment, your credit score, the property valuation and current policy." },
];

export default function HomeLoanEligibilityCalculator() {
  const [tab, setTab] = useState("eligibility");
  const [income, setIncome] = useState("100000");
  const [existing, setExisting] = useState("10000");
  const [foir, setFoir] = useState("50");
  const [rate, setRate] = useState("8.5");
  const [tenure, setTenure] = useState("20");
  const [down, setDown] = useState("20");

  const [loan, setLoan] = useState("5000000");
  const [pRate, setPRate] = useState("8.5");
  const [pTenure, setPTenure] = useState("20");
  const [lump, setLump] = useState("500000");
  const [lumpMonth, setLumpMonth] = useState("24");
  const [monthly, setMonthly] = useState("0");
  const [yearly, setYearly] = useState("0");

  const el = useMemo(() => {
    const r = num(rate) / 1200, n = Math.round(num(tenure) * 12);
    if (num(income) <= 0 || n <= 0 || num(rate) < 0) return null;
    const maxEmi = Math.max(0, (num(income) * num(foir)) / 100 - num(existing));
    const eligible = pvOf(maxEmi, r, n);
    const total = maxEmi * n;
    const downPct = Math.min(Math.max(num(down), 0), 90);
    return { maxEmi, eligible, interest: total - eligible, total, property: eligible / (1 - downPct / 100), downPct };
  }, [income, existing, foir, rate, tenure, down]);

  const pp = useMemo(() => {
    if (num(loan) <= 0 || num(pTenure) <= 0 || num(pRate) < 0) return null;
    const base = simulate({ P: num(loan), annual: num(pRate), years: num(pTenure) });
    const withPre = simulate({
      P: num(loan), annual: num(pRate), years: num(pTenure),
      monthlyExtra: num(monthly), yearlyExtra: num(yearly), lump: num(lump), lumpMonth: Math.round(num(lumpMonth)),
    });
    return { base, withPre, saved: base.interest - withPre.interest, monthsSaved: base.months - withPre.months };
  }, [loan, pRate, pTenure, lump, lumpMonth, monthly, yearly]);

  const left = (
    <>
      <Tabs value={tab} onChange={setTab} options={[{ value: "eligibility", label: "Loan eligibility" }, { value: "prepay", label: "Prepayment savings" }]} />
      {tab === "eligibility" ? (
        <div className="space-y-4">
          <Field label="Net monthly income (₹)" value={income} onChange={setIncome} suffix="INR" />
          <Field label="Existing monthly EMIs (₹)" value={existing} onChange={setExisting} suffix="INR" hint="Car loan, personal loan, credit card EMIs and similar." />
          <SelectField label="FOIR (share of income for EMIs)" value={foir} onChange={setFoir} options={["40", "45", "50", "55", "60"].map((v) => ({ value: v, label: `${v}%` }))} />
          <Field label="Interest rate (p.a.)" value={rate} onChange={setRate} suffix="%" />
          <Field label="Loan tenure" value={tenure} onChange={setTenure} suffix="Years" />
          <Field label="Down payment you can pay" value={down} onChange={setDown} suffix="%" />
        </div>
      ) : (
        <div className="space-y-4">
          <Field label="Outstanding loan amount (₹)" value={loan} onChange={setLoan} suffix="INR" />
          <Field label="Interest rate (p.a.)" value={pRate} onChange={setPRate} suffix="%" />
          <Field label="Remaining tenure" value={pTenure} onChange={setPTenure} suffix="Years" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="One-time part-payment (₹)" value={lump} onChange={setLump} suffix="INR" />
            <Field label="Paid in month number" value={lumpMonth} onChange={setLumpMonth} suffix="Month" min="1" />
            <Field label="Extra every month (₹)" value={monthly} onChange={setMonthly} suffix="INR" />
            <Field label="Extra every year (₹)" value={yearly} onChange={setYearly} suffix="INR" />
          </div>
          <Note>Your EMI stays the same, so every extra rupee goes straight to principal and the loan ends earlier.</Note>
        </div>
      )}
    </>
  );

  const right =
    tab === "eligibility" ? (
      <>
        <ResultHero title="Eligibility Result" icon={Home} badge={el ? "● Calculated" : "● Live Preview"} label="You may qualify for up to" value={el ? money(el.eligible) : "—"} sub={el ? `with an EMI of ${money(el.maxEmi)} per month` : "Enter your income to begin"} />
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Stat label="Maximum EMI" value={el ? money(el.maxEmi) : "—"} />
          <Stat label="Total interest" value={el ? money(el.interest) : "—"} />
          <Stat label="Total repayment" value={el ? money(el.total) : "—"} />
          <Stat label="Property budget" value={el ? money(el.property) : "—"} />
        </div>
        <BreakdownTable rows={el ? [["Eligible loan", money(el.eligible)], [`Down payment (${el.downPct}%)`, money(el.property - el.eligible)], ["Approx. property value", money(el.property), true]] : []} title="Property budget" />
        {el && el.maxEmi === 0 && <div className="mt-4"><Note tone="amber">Your existing EMIs already use up the FOIR limit, so no new EMI is available.</Note></div>}
        <div className="mt-5 flex flex-wrap gap-3">
          {el && <CsvButton filename="calchub-home-loan-eligibility.csv" rows={[["Metric", "Value"], ["Net monthly income", income], ["Existing EMIs", existing], ["FOIR %", foir], ["Max EMI", el.maxEmi.toFixed(0)], ["Eligible loan", el.eligible.toFixed(0)], ["Total interest", el.interest.toFixed(0)]]} />}
          {el && <CopyButton label="Copy summary" text={`Home loan eligibility: up to ${money(el.eligible)} with EMI ${money(el.maxEmi)} (rate ${rate}%, ${tenure} yrs).`} />}
        </div>
      </>
    ) : (
      <>
        <ResultHero title="Prepayment Result" icon={Home} badge={pp ? "● Calculated" : "● Live Preview"} label="Interest you save" value={pp ? money(Math.max(pp.saved, 0)) : "—"} sub={pp ? `and finish ${years(Math.max(pp.monthsSaved, 0))} earlier` : "Enter your loan details"} />
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Stat label="Monthly EMI" value={pp ? money(pp.base.emi) : "—"} />
          <Stat label="Interest without prepaying" value={pp ? money(pp.base.interest) : "—"} />
          <Stat label="Interest with prepaying" value={pp ? money(pp.withPre.interest) : "—"} />
          <Stat label="New loan duration" value={pp ? years(pp.withPre.months) : "—"} />
        </div>
        <BreakdownTable rows={pp ? [["Original tenure", years(pp.base.months)], ["New tenure", years(pp.withPre.months)], ["Time saved", years(Math.max(pp.monthsSaved, 0)), true]] : []} title="Tenure comparison" />
      </>
    );

  return (
    <ToolShell
      // badge="HOME LOAN ELIGIBILITY & PREPAYMENT TOOL"
      title="Home Loan Eligibility & Prepayment Calculator"
      subtitle="Find out how much home loan you may qualify for, and how part-payments cut your interest and tenure."
      left={left}
      right={right}
      aboutHeading="About Home Loan Eligibility"
      about={[
        { title: "How eligibility is calculated", body: "Lenders work out how much of your income can safely go to EMIs. After subtracting your existing EMIs, the remaining EMI capacity is converted into a loan amount using the interest rate and tenure." },
        { title: "Why part-payments help", body: "In the early years most of each EMI is interest. Paying extra principal reduces the balance on which future interest is charged, so a single lump sum can shorten the loan by several years." },
      ]}
      faqs={faqs}
      faqDescription="Answers to common questions about home loan eligibility, FOIR and part-payments."
    />
  );
}
