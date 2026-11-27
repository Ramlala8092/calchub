import React, { useMemo, useState } from "react";
import { CreditCard } from "lucide-react";
import ToolShell, { Field, Stat, ResultHero, BreakdownTable, Note, CsvButton, money, num } from "../components/ToolShell";

function payoff(balance, apr, minPct, fixed, minFloor) {
  const r = apr / 1200;
  let bal = balance, months = 0, interest = 0, paid = 0;
  while (bal > 0.5 && months < 1200) {
    months++;
    const i = bal * r;
    const gst = i * 0.18;
    interest += i + gst;
    bal += i + gst;
    const minDue = Math.max(bal * (minPct / 100), minFloor);
    const pay = Math.min(fixed > 0 ? Math.max(fixed, minDue) : minDue, bal);
    bal -= pay;
    paid += pay;
  }
  return { months, interest, paid, never: bal > 0.5 };
}

const years = (m) => (m >= 12 ? `${Math.floor(m / 12)} yrs ${m % 12} mths` : `${m} months`);

const faqs = [
  { q: "How is credit card interest charged?", a: "If you do not pay the full bill by the due date, interest is charged on the unpaid amount, usually from the purchase date. Most Indian cards charge about 3–3.5% per month, which is 36–42% a year." },
  { q: "Why is paying only the minimum due so costly?", a: "The minimum due is a small share of the balance, so most of it goes towards interest and GST. The balance falls slowly and you pay interest for many months." },
  { q: "Is GST charged on credit card interest?", a: "Yes. GST at 18% applies on interest and other card charges. This calculator adds it to the interest cost." },
  { q: "What is the minimum due?", a: "It is the smallest payment that keeps your account from being marked overdue. Banks often set it at about 5% of the outstanding amount or a fixed floor such as ₹200, whichever is higher." },
  { q: "How can I clear the balance faster?", a: "Pay a fixed amount that is higher than the minimum due. Enter it in the fixed payment field to see how many months and how much interest you save." },
  { q: "Is this the same as my bank statement?", a: "It is an estimate. Banks calculate interest daily and may add late fees, so use your statement for exact figures." },
];

export default function CreditCardInterestCalculator() {
  const [balance, setBalance] = useState("100000");
  const [apr, setApr] = useState("42");
  const [minPct, setMinPct] = useState("5");
  const [floor, setFloor] = useState("200");
  const [fixed, setFixed] = useState("10000");

  const r = useMemo(() => {
    if (num(balance) <= 0 || num(apr) < 0) return null;
    const minOnly = payoff(num(balance), num(apr), num(minPct), 0, num(floor));
    const fix = num(fixed) > 0 ? payoff(num(balance), num(apr), num(minPct), num(fixed), num(floor)) : null;
    const oneMonth = num(balance) * (num(apr) / 1200) * 1.18;
    return { minOnly, fix, oneMonth };
  }, [balance, apr, minPct, floor, fixed]);

  const left = (
    <div className="space-y-4">
      <Field label="Outstanding balance (₹)" value={balance} onChange={setBalance} suffix="INR" />
      <Field label="Interest rate (per year)" value={apr} onChange={setApr} suffix="%" hint="Check your card statement. 3.5% per month is 42% per year." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Minimum due" value={minPct} onChange={setMinPct} suffix="%" />
        <Field label="Minimum due floor (₹)" value={floor} onChange={setFloor} suffix="INR" />
      </div>
      <Field label="Fixed monthly payment to compare (₹)" value={fixed} onChange={setFixed} suffix="INR" hint="Leave 0 to skip the comparison." />
      <Note>Assumes no new spending, interest on the full balance each month and 18% GST on interest.</Note>
    </div>
  );

  const right = (
    <>
      <ResultHero title="Minimum-Due Result" icon={CreditCard} badge={r ? "● Calculated" : "● Live Preview"} label={r?.minOnly.never ? "Paying only the minimum" : "Interest if you pay only the minimum"} value={r ? (r.minOnly.never ? "Never clears" : money(r.minOnly.interest)) : "—"} sub={r && !r.minOnly.never ? `It takes ${years(r.minOnly.months)} to clear` : r ? "The minimum due does not cover the interest" : "Enter your balance"} />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Stat label="One month's interest + GST" value={r ? money(r.oneMonth) : "—"} />
        <Stat label="Total paid (minimum only)" value={r && !r.minOnly.never ? money(r.minOnly.paid) : "—"} />
        <Stat label="Interest with fixed payment" value={r?.fix ? money(r.fix.interest) : "—"} />
        <Stat label="Time with fixed payment" value={r?.fix ? (r.fix.never ? "Never clears" : years(r.fix.months)) : "—"} />
      </div>
      {r?.fix && !r.fix.never && !r.minOnly.never && (
        <BreakdownTable title="What a fixed payment saves" rows={[["Interest saved", money(r.minOnly.interest - r.fix.interest)], ["Months saved", String(r.minOnly.months - r.fix.months)], ["Total paid (fixed)", money(r.fix.paid), true]]} />
      )}
      {r && <div className="mt-5"><CsvButton filename="calchub-credit-card-interest.csv" rows={[["Scenario", "Months", "Interest incl. GST", "Total paid"], ["Minimum due only", r.minOnly.months, r.minOnly.interest.toFixed(0), r.minOnly.paid.toFixed(0)], ...(r.fix ? [["Fixed payment", r.fix.months, r.fix.interest.toFixed(0), r.fix.paid.toFixed(0)]] : [])]} /></div>}
    </>
  );

  return (
    <ToolShell
      badge="CREDIT CARD INTEREST & MINIMUM DUE TOOL"
      title="Credit Card Interest & Minimum-Due Calculator"
      subtitle="See the real cost of carrying a credit card balance and how fast a bigger payment clears it."
      left={left}
      right={right}
      aboutHeading="About Credit Card Interest"
      about={[
        { title: "Why balances grow", body: "Card interest is charged every month on what you still owe, and GST is added to it. When your payment is close to the interest, the balance barely falls." },
        { title: "A better way to repay", body: "Pay the full bill when you can. If you cannot, pay a fixed amount well above the minimum due. Even a modest increase can cut years off the repayment." },
      ]}
      faqs={faqs}
    />
  );
}
