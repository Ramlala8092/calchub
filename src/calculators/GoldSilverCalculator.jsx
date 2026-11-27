import React, { useMemo, useState } from "react";
import { Gem } from "lucide-react";
import ToolShell, { Field, SelectField, Tabs, Stat, ResultHero, BreakdownTable, Note, CsvButton, money, num } from "../components/ToolShell";

const GOLD = [{ v: "24", l: "24K (99.9%)", f: 1 }, { v: "22", l: "22K (91.6%)", f: 22 / 24 }, { v: "18", l: "18K (75%)", f: 18 / 24 }, { v: "14", l: "14K (58.5%)", f: 14 / 24 }];
const SILVER = [{ v: "999", l: "999 fine silver", f: 1 }, { v: "925", l: "925 sterling", f: 0.925 / 0.999 }, { v: "800", l: "800 silver", f: 0.8 / 0.999 }];
const UNITS = { gram: 1, tola: 11.6638, sovereign: 8, ounce: 31.1035, kg: 1000 };

const faqs = [
  { q: "How is the price of gold jewellery calculated?", a: "Price = gold value (weight × rate for your purity) + making charges + GST. GST is 3% on the metal value and 5% on making charges when they are billed separately." },
  { q: "What rate should I enter?", a: "Enter today's 24K gold rate per gram (or 999 silver rate per gram) from your jeweller or a trusted rate card. The calculator then adjusts for 22K, 18K and other purities. The pre-filled number is only a sample." },
  { q: "What are making charges?", a: "Making charges pay for the jeweller's labour and design. They are quoted either as a percentage of the metal value or as a flat amount per gram." },
  { q: "What is a tola?", a: "A tola is a traditional Indian unit, about 11.66 grams. A sovereign (pavan) is 8 grams." },
  { q: "Does the final bill match exactly?", a: "It should be close. Jewellers may round values, add hallmarking fees or charge for stones, so ask for an itemised bill." },
  { q: "What does 22K mean?", a: "Karat shows purity out of 24 parts. 22K gold has 22 parts pure gold, which is about 91.6%, and is the most common purity for Indian jewellery." },
];

export default function GoldSilverCalculator() {
  const [metal, setMetal] = useState("gold");
  const [weight, setWeight] = useState("10");
  const [unit, setUnit] = useState("gram");
  const [purity, setPurity] = useState("22");
  const [goldRate, setGoldRate] = useState("15400");
  const [silverRate, setSilverRate] = useState("250");
  const [mkType, setMkType] = useState("percent");
  const [mk, setMk] = useState("10");
  const [gstMetal, setGstMetal] = useState("3");
  const [gstMk, setGstMk] = useState("5");

  const list = metal === "gold" ? GOLD : SILVER;
  const switchMetal = (m) => { setMetal(m); setPurity(m === "gold" ? "22" : "925"); };

  const r = useMemo(() => {
    const grams = num(weight) * UNITS[unit];
    const rate = num(metal === "gold" ? goldRate : silverRate);
    const f = (list.find((p) => p.v === purity) || list[0]).f;
    if (grams <= 0 || rate <= 0) return null;
    const perGram = rate * f;
    const metalValue = grams * perGram;
    const making = mkType === "percent" ? (metalValue * num(mk)) / 100 : grams * num(mk);
    const gm = (metalValue * num(gstMetal)) / 100;
    const gk = (making * num(gstMk)) / 100;
    return { grams, perGram, metalValue, making, gm, gk, total: metalValue + making + gm + gk };
  }, [metal, weight, unit, purity, goldRate, silverRate, mkType, mk, gstMetal, gstMk, list]);

  const left = (
    <div className="space-y-4">
      <Tabs value={metal} onChange={switchMetal} options={[{ value: "gold", label: "Gold" }, { value: "silver", label: "Silver" }]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Weight" value={weight} onChange={setWeight} />
        <SelectField label="Unit" value={unit} onChange={setUnit} options={Object.keys(UNITS)} />
      </div>
      <SelectField label="Purity" value={purity} onChange={setPurity} options={list.map((p) => ({ value: p.v, label: p.l }))} />
      {metal === "gold" ? (
        <Field label="Today's 24K gold rate per gram (₹)" value={goldRate} onChange={setGoldRate} suffix="INR" hint="Sample value. Replace with today's rate from your jeweller." />
      ) : (
        <Field label="Today's 999 silver rate per gram (₹)" value={silverRate} onChange={setSilverRate} suffix="INR" hint="Sample value. Replace with today's rate from your jeweller." />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Making charges type" value={mkType} onChange={setMkType} options={[{ value: "percent", label: "% of metal value" }, { value: "perGram", label: "₹ per gram" }]} />
        <Field label={mkType === "percent" ? "Making charges (%)" : "Making charges (₹/g)"} value={mk} onChange={setMk} />
        <Field label="GST on metal" value={gstMetal} onChange={setGstMetal} suffix="%" />
        <Field label="GST on making" value={gstMk} onChange={setGstMk} suffix="%" />
      </div>
    </div>
  );

  const right = (
    <>
      <ResultHero title={`${metal === "gold" ? "Gold" : "Silver"} Price Result`} icon={Gem} badge={r ? "● Calculated" : "● Live Preview"} label="Total cost with making and GST" value={r ? money(r.total) : "—"} sub={r ? `${r.grams.toFixed(2)} g at ${money(r.perGram)} per gram` : "Enter the weight and rate"} />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Stat label="Metal value" value={r ? money(r.metalValue) : "—"} />
        <Stat label="Making charges" value={r ? money(r.making) : "—"} />
        <Stat label="GST on metal" value={r ? money(r.gm) : "—"} />
        <Stat label="GST on making" value={r ? money(r.gk) : "—"} />
      </div>
      <BreakdownTable rows={r ? [["Weight in grams", `${r.grams.toFixed(3)} g`], ["Rate at chosen purity", `${money(r.perGram, 2)} /g`], ["Metal value", money(r.metalValue)], ["Making charges", money(r.making)], ["GST (metal + making)", money(r.gm + r.gk)], ["Total payable", money(r.total), true]] : []} />
      <div className="mt-4"><Note tone="amber">Rates move daily. Always confirm the live rate and an itemised bill with your jeweller.</Note></div>
      {r && <div className="mt-5"><CsvButton filename="calchub-gold-silver-price.csv" rows={[["Item", "Value"], ["Metal", metal], ["Purity", purity], ["Grams", r.grams.toFixed(3)], ["Metal value", r.metalValue.toFixed(0)], ["Making", r.making.toFixed(0)], ["GST", (r.gm + r.gk).toFixed(0)], ["Total", r.total.toFixed(0)]]} /></div>}
    </>
  );

  return (
    <ToolShell
      badge="GOLD & SILVER PRICE CALCULATOR TOOL"
      title="Gold & Silver Price Calculator"
      subtitle="Know the real cost of jewellery from weight, purity, making charges and GST before you buy."
      left={left}
      right={right}
      aboutHeading="About Gold & Silver Pricing"
      about={[
        { title: "Where the final price comes from", body: "The metal value depends on weight and purity. Making charges and GST are added on top, so two pieces with the same weight can cost very different amounts." },
        { title: "Compare before you buy", body: "Try the same piece with different making charge percentages to compare quotes between jewellers. A lower rate per gram with high making charges can cost more overall." },
      ]}
      faqs={faqs}
    />
  );
}
