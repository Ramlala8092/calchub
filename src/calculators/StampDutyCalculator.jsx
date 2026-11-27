import React, { useEffect, useMemo, useState } from "react";
import { FileSignature } from "lucide-react";
import ToolShell, { Field, SelectField, Stat, ResultHero, BreakdownTable, Note, CsvButton, money, num } from "../components/ToolShell";

// Indicative rates only. Every rate stays editable because states revise them often.
const STATES = [
  { name: "Bihar", stamp: 6, women: 5.7, reg: 2 },
  { name: "Delhi", stamp: 6, women: 4, reg: 1 },
  { name: "Gujarat", stamp: 4.9, reg: 1 },
  { name: "Haryana", stamp: 7, women: 5, reg: 1 },
  { name: "Jharkhand", stamp: 4, reg: 3 },
  { name: "Karnataka", stamp: 5, reg: 1 },
  { name: "Kerala", stamp: 8, reg: 2 },
  { name: "Madhya Pradesh", stamp: 7.5, reg: 3 },
  { name: "Maharashtra", stamp: 6, reg: 1, cap: 30000 },
  { name: "Odisha", stamp: 5, reg: 2 },
  { name: "Punjab", stamp: 7, women: 5, reg: 1 },
  { name: "Rajasthan", stamp: 5, women: 4, reg: 1 },
  { name: "Tamil Nadu", stamp: 7, reg: 2 },
  { name: "Telangana", stamp: 5.5, reg: 0.5 },
  { name: "Uttar Pradesh", stamp: 7, women: 6, reg: 1 },
  { name: "West Bengal", stamp: 6, reg: 1 },
  { name: "Other / custom", stamp: 5, reg: 1 },
];

const faqs = [
  { q: "What is stamp duty?", a: "Stamp duty is a state tax paid when you buy a property. It makes the sale deed legally valid and is calculated as a percentage of the property value or the circle rate, whichever is higher." },
  { q: "What is the difference between stamp duty and registration charges?", a: "Stamp duty is the tax on the document. Registration charges are a separate fee paid to the sub-registrar to record your ownership in government records." },
  { q: "Are the rates in this calculator final?", a: "No. They are indicative starting values. States change rates, surcharges and concessions regularly, so check the rate with your sub-registrar office or state registration portal. You can edit every rate in the calculator." },
  { q: "Do women buyers pay less stamp duty?", a: "Several states offer a lower rate when the buyer is a woman. Choose the buyer type to apply that rate where this calculator has one, or type your own rate." },
  { q: "What is circle rate or ready reckoner rate?", a: "It is the minimum value the state assigns to a property in an area. If it is higher than your sale price, stamp duty is usually charged on the circle rate value." },
  { q: "Can I include stamp duty in my home loan?", a: "Most banks do not finance stamp duty and registration costs. Keep this amount ready in addition to your down payment." },
];

export default function StampDutyCalculator() {
  const [state, setState] = useState("Bihar");
  const [value, setValue] = useState("5000000");
  const [circle, setCircle] = useState("");
  const [buyer, setBuyer] = useState("Male");
  const [stamp, setStamp] = useState("6");
  const [reg, setReg] = useState("2");
  const [extra, setExtra] = useState("0");

  const info = STATES.find((s) => s.name === state);
  useEffect(() => {
    setStamp(String(buyer === "Female" && info.women ? info.women : info.stamp));
    setReg(String(info.reg));
  }, [state, buyer]); // eslint-disable-line

  const r = useMemo(() => {
    const price = num(value);
    if (price <= 0) return null;
    const base = Math.max(price, num(circle));
    const stampAmt = (base * num(stamp)) / 100;
    let regAmt = (base * num(reg)) / 100;
    if (info.cap) regAmt = Math.min(regAmt, info.cap);
    const extraAmt = (base * num(extra)) / 100;
    const total = stampAmt + regAmt + extraAmt;
    return { base, stampAmt, regAmt, extraAmt, total, all: price + total };
  }, [value, circle, stamp, reg, extra, info]);

  const left = (
    <div className="space-y-4">
      <SelectField label="State" value={state} onChange={setState} options={STATES.map((s) => s.name)} />
      <Field label="Property price (₹)" value={value} onChange={setValue} suffix="INR" />
      <Field label="Circle rate value (₹, optional)" value={circle} onChange={setCircle} suffix="INR" hint="If higher than the price, duty is charged on this value." />
      <SelectField label="Buyer" value={buyer} onChange={setBuyer} options={["Male", "Female", "Joint"]} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Stamp duty" value={stamp} onChange={setStamp} suffix="%" />
        <Field label="Registration" value={reg} onChange={setReg} suffix="%" />
        <Field label="Cess / other" value={extra} onChange={setExtra} suffix="%" />
      </div>
      <Note tone="amber">Rates are indicative and change often. Confirm them with your state's registration department before you pay.</Note>
    </div>
  );

  const right = (
    <>
      <ResultHero title="Stamp Duty Result" icon={FileSignature} badge={r ? "● Calculated" : "● Live Preview"} label="Total duty and registration" value={r ? money(r.total) : "—"} sub={r ? `${((r.total / r.base) * 100).toFixed(2)}% of the property value` : "Enter the property price"} />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Stat label="Stamp duty" value={r ? money(r.stampAmt) : "—"} />
        <Stat label="Registration" value={r ? money(r.regAmt) : "—"} />
        <Stat label="Cess / other" value={r ? money(r.extraAmt) : "—"} />
        <Stat label="Total cost of property" value={r ? money(r.all) : "—"} />
      </div>
      <BreakdownTable rows={r ? [["Value used for duty", money(r.base)], ["Stamp duty", money(r.stampAmt)], ["Registration charges", money(r.regAmt)], ["Cess / other", money(r.extraAmt)], ["Total payable", money(r.total), true]] : []} />
      {info.cap && <p className="mt-3 text-xs text-slate-500">Registration for {info.name} is capped at {money(info.cap)}.</p>}
      {r && <div className="mt-5"><CsvButton filename="calchub-stamp-duty.csv" rows={[["Item", "Amount (INR)"], ["Property price", value], ["Stamp duty", r.stampAmt.toFixed(0)], ["Registration", r.regAmt.toFixed(0)], ["Cess / other", r.extraAmt.toFixed(0)], ["Total", r.total.toFixed(0)]]} /></div>}
    </>
  );

  return (
    <ToolShell
      badge="STAMP DUTY & REGISTRATION CHARGES TOOL"
      title="Stamp Duty & Registration Charges Calculator"
      subtitle="Estimate the one-time government charges on a property purchase, state by state."
      left={left}
      right={right}
      aboutHeading="About Stamp Duty"
      about={[
        { title: "What you pay when buying property", body: "Along with the price, you pay stamp duty to the state and a registration fee for recording the deed. Some states add a surcharge or cess, which you can enter in the cess field." },
        { title: "Keep a margin", body: "Duty is based on the higher of the sale price and the circle rate. Check the circle rate for your locality so there are no surprises on registration day." },
      ]}
      faqs={faqs}
    />
  );
}
