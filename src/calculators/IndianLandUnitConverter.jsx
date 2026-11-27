import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import {
  ArrowLeftRight, ArrowUpRight, Copy, Download, History, Ruler,
  RotateCcw, Check, MapPinned, Calculator, Info, Trash2
} from "lucide-react";
import { tools } from "../data/tools";

const SQFT_PER_SQM = 10.7639104167;
const SQFT_PER_ACRE = 43560;
const SQFT_PER_HECTARE = 107639.104167;

// Regional customary land units are approximate and should be verified locally.
const REGIONS = {
  "Bihar (Patna standard)": { bigha: 27225, kattha: 1361.25, biswa: null, note: "Patna reference: 1 kattha ≈ 1,361.25 sq ft; 1 bigha = 20 kattha. Kattha varies across Bihar districts." },
  "West Bengal": { bigha: 14400, kattha: 720, biswa: null, note: "Common West Bengal reference: 1 bigha = 20 katha = 14,400 sq ft; local records take precedence." },
  "Assam": { bigha: 14400, kattha: 2880, biswa: null, note: "Assam reference: 1 bigha = 5 katha = 14,400 sq ft. Revenue records may use bigha-katha-lessa." },
  "Uttar Pradesh (pucca)": { bigha: 27000, kattha: null, biswa: 1350, note: "Common pucca-bigha reference: 1 bigha = 20 biswa = 27,000 sq ft. Local practice can differ." },
  "Rajasthan (pucca)": { bigha: 27225, kattha: null, biswa: 1361.25, note: "Common pucca-bigha reference: 1 bigha = 20 biswa = 27,225 sq ft. Kachha and local measures differ." },
  "Custom": { bigha: 27225, kattha: 1361.25, biswa: 1361.25, note: "Enter your local square-foot values for Bigha, Kattha and Biswa. Custom values are used only in this browser session." },
};

const AREA_UNITS = [
  { id: "sqft", name: "Square Feet", short: "sq ft", factor: 1 },
  { id: "sqm", name: "Square Meter", short: "sq m", factor: SQFT_PER_SQM },
  { id: "sqyd", name: "Square Yard (Gaj)", short: "sq yd", factor: 9 },
  { id: "acre", name: "Acre", short: "acre", factor: SQFT_PER_ACRE },
  { id: "hectare", name: "Hectare", short: "ha", factor: SQFT_PER_HECTARE },
  { id: "dismil", name: "Dismil / Decimal", short: "dismil", factor: 435.6 },
  { id: "bigha", name: "Bigha", short: "bigha", regional: true },
  { id: "kattha", name: "Kattha / Katha", short: "kattha", regional: true },
  { id: "biswa", name: "Biswa", short: "biswa", regional: true },
];

const LENGTH_UNITS = [
  { id: "m", name: "Meter", short: "m", factor: 1 },
  { id: "km", name: "Kilometer", short: "km", factor: 1000 },
  { id: "cm", name: "Centimeter", short: "cm", factor: 0.01 },
  { id: "mm", name: "Millimeter", short: "mm", factor: 0.001 },
  { id: "ft", name: "Foot", short: "ft", factor: 0.3048 },
  { id: "inch", name: "Inch", short: "in", factor: 0.0254 },
  { id: "yard", name: "Yard", short: "yd", factor: 0.9144 },
  { id: "mile", name: "Mile", short: "mi", factor: 1609.344 },
];

const WEIGHT_UNITS = [
  { id: "kg", name: "Kilogram", short: "kg", factor: 1 },
  { id: "g", name: "Gram", short: "g", factor: 0.001 },
  { id: "mg", name: "Milligram", short: "mg", factor: 0.000001 },
  { id: "quintal", name: "Quintal", short: "quintal", factor: 100 },
  { id: "tonne", name: "Metric Ton", short: "tonne", factor: 1000 },
  { id: "lb", name: "Pound", short: "lb", factor: 0.45359237 },
];

const FAQS = [
  { q: "How do I convert land area between Bigha, Kattha and Dismil?", a: "Choose Land Area, select the state or regional standard, enter the value, and choose the units. The converter uses the selected regional square-foot values for Bigha, Kattha and Biswa. Dismil is treated as 435.6 square feet." },
  { q: "Is one Bigha the same size in every Indian state?", a: "No. Bigha and Kattha/Katha are customary units and their size differs by state, district and sometimes local practice. Always select the appropriate regional preset and verify important transactions against official land records." },
  { q: "What is one Dismil in square feet?", a: "One Dismil or Decimal is commonly equal to 435.6 square feet, which is one-hundredth of an acre." },
  { q: "What is the Bihar Kattha conversion?", a: "This tool offers a Patna reference preset of approximately 1,361.25 square feet per Kattha and 20 Kattha per Bigha. The Bihar Revenue Department notes that Kattha varies by region, so check the local measurement for your district and village." },
  { q: "Can I convert meters and kilograms too?", a: "Yes. Switch the category to Length to convert meters, kilometers, feet, inches and more, or Weight to convert kilograms, grams, quintals, metric tonnes and pounds." },
  { q: "Can I copy or download my conversion?", a: "Yes. Use Copy Result to copy the current conversion or Download TXT to save it as a text file." },
  { q: "Does this calculator replace official land measurement?", a: "No. This is a convenience converter. For sale deeds, registration, loans, disputes or legal purposes, use the area stated in the official record and confirm customary units with the local revenue office or survey professional." },
];

function formatNumber(value, maximumFractionDigits = 6) {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits, useGrouping: true }).format(value);
}

function downloadText(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function IndianLandUnitConverter() {
  const [category, setCategory] = useState("area");
  const [region, setRegion] = useState("Bihar (Patna standard)");
  const [custom, setCustom] = useState({ bigha: "27225", kattha: "1361.25", biswa: "1361.25" });
  const [amount, setAmount] = useState("1");
  const [from, setFrom] = useState("bigha");
  const [to, setTo] = useState("acre");
  const [history, setHistory] = useState([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const regionData = region === "Custom"
    ? { bigha: Number(custom.bigha), kattha: Number(custom.kattha), biswa: Number(custom.biswa), note: REGIONS.Custom.note }
    : REGIONS[region];

  const units = category === "area" ? AREA_UNITS : category === "length" ? LENGTH_UNITS : WEIGHT_UNITS;
  const availableUnits = category === "area"
    ? AREA_UNITS.filter((unit) => !unit.regional || (Number.isFinite(regionData[unit.id]) && regionData[unit.id] > 0))
    : units;

  const getFactor = (unit) => unit.regional ? regionData[unit.id] : unit.factor;
  const fromUnit = availableUnits.find((unit) => unit.id === from) || availableUnits[0];
  const toUnit = availableUnits.find((unit) => unit.id === to) || availableUnits[1] || availableUnits[0];
  const numericAmount = Number(amount);
  const validInput = amount.trim() !== "" && Number.isFinite(numericAmount) && numericAmount >= 0;
  const fromFactor = getFactor(fromUnit);
  const toFactor = getFactor(toUnit);
  const result = validInput && fromFactor > 0 && toFactor > 0
    ? (numericAmount * fromFactor) / toFactor
    : null;

  const quickConversions = useMemo(() => {
    if (category !== "area") return [];
    const sqFt = validInput ? numericAmount * fromFactor : 0;
    return ["sqft", "sqm", "acre", "dismil"].map((id) => {
      const unit = AREA_UNITS.find((item) => item.id === id);
      return { ...unit, value: sqFt / unit.factor };
    });
  }, [category, validInput, numericAmount, fromFactor]);

  const handleCategory = (next) => {
    setCategory(next);
    setError("");
    if (next === "area") { setFrom("bigha"); setTo("acre"); }
    if (next === "length") { setFrom("m"); setTo("ft"); }
    if (next === "weight") { setFrom("kg"); setTo("g"); }
  };

  const handleRegion = (next) => {
    const nextData = next === "Custom" ? custom : REGIONS[next];
    setRegion(next);
    if (next === "Custom") {
      setFrom("sqft"); setTo("acre");
    } else {
      if (!nextData.kattha && from === "kattha") setFrom("sqft");
      if (!nextData.biswa && from === "biswa") setFrom("sqft");
      if (!nextData.kattha && to === "kattha") setTo("acre");
      if (!nextData.biswa && to === "biswa") setTo("acre");
    }
  };

  const swapUnits = () => { setFrom(to); setTo(from); };

  const copyResult = async () => {
    if (result === null) return;
    const text = `${amount} ${fromUnit.name} = ${formatNumber(result, 8)} ${toUnit.name}${category === "area" ? ` (${region})` : ""}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Clipboard access is unavailable. Please select and copy the result.");
    }
  };

  const saveHistory = () => {
    if (result === null) { setError("Enter a valid value before saving a conversion."); return; }
    const item = {
      id: `${Date.now()}-${history.length}`,
      category,
      region: category === "area" ? region : "—",
      expression: `${amount} ${fromUnit.short} = ${formatNumber(result, 8)} ${toUnit.short}`,
    };
    setHistory((items) => [item, ...items].slice(0, 10));
    setError("");
  };

  const reset = () => {
    setAmount("1");
    setCategory("area");
    setRegion("Bihar (Patna standard)");
    setFrom("bigha");
    setTo("acre");
    setError("");
    setCopied(false);
  };

  const currentSummary = result === null
    ? "Enter a value to see the conversion."
    : `${formatNumber(numericAmount)} ${fromUnit.name} = ${formatNumber(result, 8)} ${toUnit.name}`;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">CONVERSION TOOL</span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Indian Land &amp; Unit Converter</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">Convert Indian land measurements, length and weight units with regional land measurement options.</p>
              </div>

              <div className="mb-7">
                <label className="mb-3 block text-sm font-bold text-slate-800">Select Conversion Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "area", label: "Land Area", icon: Icons.LandPlot },
                    { id: "length", label: "Length", icon: Icons.Ruler },
                    { id: "weight", label: "Weight", icon: Icons.Weight },
                  ].map(({ id, label, icon: Icon }) => (
                    <button key={id} type="button" onClick={() => handleCategory(id)} className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-3 text-xs font-bold transition ${category === id ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}>
                      <Icon size={20} />{label}
                    </button>
                  ))}
                </div>
              </div>

              {category === "area" && (
                <div className="mb-7">
                  <label htmlFor="landRegion" className="mb-2 block text-sm font-bold text-slate-800">State / Regional Standard</label>
                  <select id="landRegion" value={region} onChange={(e) => handleRegion(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                    {Object.keys(REGIONS).map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                    <Info size={16} className="mt-0.5 shrink-0" />
                    <span>{regionData.note}</span>
                  </div>
                </div>
              )}

              {category === "area" && region === "Custom" && (
                <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[{ id: "bigha", label: "1 Bigha = sq ft" }, { id: "kattha", label: "1 Kattha = sq ft" }, { id: "biswa", label: "1 Biswa = sq ft" }].map((item) => (
                    <label key={item.id} className="text-xs font-bold text-slate-700">{item.label}
                      <input type="number" min="0.000001" step="any" value={custom[item.id]} onChange={(e) => setCustom((old) => ({ ...old, [item.id]: e.target.value }))} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
                    </label>
                  ))}
                </div>
              )}

              <div className="mb-7">
                <label htmlFor="convertAmount" className="mb-2 block text-sm font-bold text-slate-800">Enter Value</label>
                <input id="convertAmount" type="number" min="0" step="any" value={amount} onChange={(e) => { setAmount(e.target.value); setError(""); }} placeholder="Enter amount" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-lg font-bold text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              </div>

              <div className="mb-7 grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                <div>
                  <label htmlFor="fromUnit" className="mb-2 block text-sm font-bold text-slate-800">From</label>
                  <select id="fromUnit" value={fromUnit.id} onChange={(e) => setFrom(e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-blue-500">
                    {availableUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
                  </select>
                </div>
                <button type="button" onClick={swapUnits} aria-label="Swap units" className="mb-0.5 flex h-11 w-11 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600 transition hover:bg-blue-100"><ArrowLeftRight size={19} /></button>
                <div>
                  <label htmlFor="toUnit" className="mb-2 block text-sm font-bold text-slate-800">To</label>
                  <select id="toUnit" value={toUnit.id} onChange={(e) => setTo(e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-blue-500">
                    {availableUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
                  </select>
                </div>
              </div>

              {error && <div role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{error}</div>}

              <button type="button" onClick={saveHistory} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"><Calculator size={19} />Convert Units</button>
              <button type="button" onClick={reset} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:border-blue-300 hover:text-blue-600"><RotateCcw size={16} />Reset Converter</button>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Conversion Result</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{result === null ? "● Ready to Convert" : "● Converted"}</span>
                </div>
                <p className="mt-8 break-words text-sm text-blue-100">{validInput ? `${formatNumber(numericAmount)} ${fromUnit.name}` : "Result Overview"}</p>
                <p className="mt-2 break-all text-3xl font-extrabold md:text-4xl">{result === null ? "Your Result" : formatNumber(result, 8)}</p>
                <p className="mt-2 text-sm text-blue-100">{result === null ? "Choose units and enter a value to calculate." : toUnit.name}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <button type="button" disabled={result === null} onClick={copyResult} className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50">{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy Result"}</button>
                  <button type="button" disabled={result === null} onClick={() => downloadText("calchub-unit-conversion.txt", `${currentSummary}\nCategory: ${category}\nRegional standard: ${region}\nGenerated by CalcHub India`)} className="flex items-center gap-2 rounded-lg bg-white/20 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-50"><Download size={15} />Download TXT</button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Conversion Type" value={category === "area" ? "Land Area" : category === "length" ? "Length" : "Weight"} />
                <Stat label="Selected Region" value={category === "area" ? region : "Standard Units"} />
                <Stat label="From Unit" value={fromUnit.name} />
                <Stat label="To Unit" value={toUnit.name} />
              </div>

              {category === "area" && result !== null && (
                <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="text-sm font-bold text-blue-900">Quick Area Equivalents</p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {quickConversions.map((item) => <div key={item.id} className="rounded-lg bg-white p-3"><p className="text-xs text-slate-500">{item.name}</p><p className="mt-1 break-all text-base font-extrabold text-slate-900">{formatNumber(item.value, 5)}</p></div>)}
                  </div>
                </div>
              )}

              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-start gap-3"><MapPinned size={20} className="mt-0.5 shrink-0 text-amber-700" /><div><p className="text-sm font-bold text-amber-900">Land measurement disclaimer</p><p className="mt-1 text-xs leading-5 text-amber-800">Customary land units vary by location. Treat regional values as reference conversions, not legal measurements. Confirm the area in official land records before a transaction.</p></div></div>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold text-slate-900">Conversion History</h2><p className="mt-2 text-sm text-slate-500">Your recent conversions are kept in this page until you close or refresh it.</p></div>{history.length > 0 && <button type="button" onClick={() => setHistory([])} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-600"><Trash2 size={15} />Clear History</button>}</div>
            {history.length ? <div className="grid gap-3 md:grid-cols-2">{history.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"><div className="min-w-0"><p className="text-xs font-semibold uppercase text-slate-400">{item.category} · {item.region}</p><p className="mt-1 break-all text-sm font-extrabold text-slate-900">{item.expression}</p></div><History size={18} className="shrink-0 text-blue-500" /></div>)}</div> : <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center"><History size={28} className="text-blue-500" /><h3 className="mt-3 font-bold text-slate-800">No conversions yet</h3><p className="mt-1 text-sm text-slate-500">Click Convert Units to save your conversion here.</p></div>}
          </section>

          <section className="mt-12">
            <div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Understand Indian <span className="text-blue-600">Land Measurements</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">India uses both standard metric measurements and traditional regional land units. Bigha, Kattha and Biswa can vary by location, while units such as acre, hectare, square feet and dismil provide more consistent reference values.</p></div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Standard Land Area Units</h3><p className="mt-3 text-sm leading-7 text-slate-600">An acre equals 43,560 square feet. A hectare equals 10,000 square meters. One dismil (decimal) is commonly 435.6 square feet, or one-hundredth of an acre.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Why Regional Selection Matters</h3><p className="mt-3 text-sm leading-7 text-slate-600">A Bigha in West Bengal is not the same area as a Bigha in Bihar or Assam. Select a matching regional preset or enter custom square-foot values for your locality.</p></article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2"><h3 className="text-xl font-bold text-slate-900">Common Reference Values</h3><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[500px] text-left text-sm"><thead><tr className="border-b border-slate-200 text-slate-500"><th className="py-3 pr-4">Unit</th><th className="py-3 pr-4">Reference value</th><th className="py-3">Notes</th></tr></thead><tbody className="divide-y divide-slate-100"><tr><td className="py-3 pr-4 font-semibold">1 Acre</td><td className="py-3 pr-4">43,560 sq ft</td><td className="py-3">Standard area unit</td></tr><tr><td className="py-3 pr-4 font-semibold">1 Hectare</td><td className="py-3 pr-4">10,000 sq m</td><td className="py-3">Metric area unit</td></tr><tr><td className="py-3 pr-4 font-semibold">1 Dismil</td><td className="py-3 pr-4">435.6 sq ft</td><td className="py-3">1/100 acre</td></tr><tr><td className="py-3 pr-4 font-semibold">1 Square Yard</td><td className="py-3 pr-4">9 sq ft</td><td className="py-3">Also called Gaj</td></tr></tbody></table></div></article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ title="Frequently Asked Questions" description="Find answers about Indian land units, regional measurement standards and everyday unit conversions." faqs={FAQS} />
        </div>
      </main>
      <Footer />
    </>
  );
}

function Stat({ label, value }) {
  return <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 break-words text-lg font-extrabold text-slate-900">{value}</p></div>;
}
