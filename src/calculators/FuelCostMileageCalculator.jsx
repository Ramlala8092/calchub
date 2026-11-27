import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator, Copy, Download, RefreshCw, Check, Fuel, ShieldCheck, TrendingUp, Route, Gauge } from "lucide-react";
import { tools } from "../data/tools";

const fuelFaqs = [
  { q: "How do I calculate fuel cost for a trip?", a: "Divide the total trip distance by your vehicle's mileage to estimate the fuel required. Multiply that fuel quantity by the fuel price per unit to calculate the estimated cost." },
  { q: "What does mileage in km/L mean?", a: "Kilometres per litre (km/L) tells you how many kilometres a vehicle can travel using one litre of fuel. A higher km/L value generally indicates better fuel efficiency." },
  { q: "How can I calculate my vehicle's actual mileage?", a: "Fill the tank, note the odometer reading, drive normally, then refill and note how much fuel was added. Divide the kilometres travelled by the litres used. Repeat across multiple refills for a more representative average." },
  { q: "Can I use this calculator for petrol, diesel or CNG?", a: "Yes. For petrol or diesel, enter the price per litre and mileage in km/L. For CNG, enter the price per kg and mileage in km/kg; the estimated fuel quantity and cost will then be expressed using those same units." },
  { q: "What is the difference between a one-way and round trip?", a: "One-way uses the distance you enter. Round trip doubles that distance before estimating fuel consumption and cost." },
  { q: "Why can actual fuel expenses differ from this estimate?", a: "Actual mileage depends on traffic, road conditions, speed, vehicle load, tyre pressure, air-conditioning, maintenance and driving habits. This calculator uses the average mileage value you provide." }
];

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const smallButton = "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const number = (value, digits = 2) => Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: digits });

function Field({ label, value, onChange, placeholder, suffix }) {
  return <label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">{label}</span><div className="relative"><input type="number" min="0" step="any" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${inputClass} ${suffix ? "pr-16" : ""}`} />{suffix && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">{suffix}</span>}</div></label>;
}
function Stat({ label, value }) {
  return <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p></div>;
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
}

export default function FuelCostMileageCalculator() {
  const [distance, setDistance] = useState("300");
  const [distanceUnit, setDistanceUnit] = useState("km");
  const [tripType, setTripType] = useState("oneway");
  const [mileage, setMileage] = useState("15");
  const [mileageUnit, setMileageUnit] = useState("kmpl");
  const [fuelPrice, setFuelPrice] = useState("105");
  const [fuelUnit, setFuelUnit] = useState("litre");
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if ([distance, mileage, fuelPrice].some((v) => v.trim() === "")) return null;
    const d = Number(distance), m = Number(mileage), p = Number(fuelPrice);
    if (![d, m, p].every(Number.isFinite) || d < 0 || m <= 0 || p < 0) return null;
    const distanceKm = distanceUnit === "miles" ? d * 1.609344 : d;
    const totalDistance = tripType === "round" ? distanceKm * 2 : distanceKm;
    let kmPerUnit = m;
    if (mileageUnit === "mpg-us") kmPerUnit = m * 0.425144;
    if (mileageUnit === "mpg-uk") kmPerUnit = m * 0.354006;
    const quantity = totalDistance / kmPerUnit;
    const totalCost = quantity * p;
    return { enteredDistance: d, distanceKm, totalDistance, kmPerUnit, quantity, price: p, totalCost, costPerKm: totalDistance > 0 ? totalCost / totalDistance : p / kmPerUnit };
  }, [distance, distanceUnit, tripType, mileage, mileageUnit, fuelPrice]);

  const formatResult = (item = result) => item ? money(item.totalCost) : "—";
  const generate = () => {
    if (!result) { setNotice("Please enter a valid distance, positive mileage and non-negative fuel price."); return; }
    setHistory((items) => [{ id: `${Date.now()}-${items.length}`, ...result }, ...items].slice(0, 8));
    setNotice("Your fuel cost and mileage estimate is ready.");
  };
  const resultText = () => result ? [
    "Fuel Cost & Mileage Estimate",
    `Trip distance: ${number(result.totalDistance)} km`,
    `Mileage: ${number(result.kmPerUnit)} km per ${fuelUnit}`,
    `Fuel required: ${number(result.quantity)} ${fuelUnit === "litre" ? "litres" : "kg"}`,
    `Fuel price: ${money(result.price)} per ${fuelUnit}`,
    `Estimated fuel cost: ${money(result.totalCost)}`,
    `Fuel cost per km: ${money(result.costPerKm)}`
  ].join("\n") : "";
  const copyResult = async () => {
    if (!result) return;
    try { await navigator.clipboard.writeText(resultText()); setCopied(true); setNotice("Fuel estimate copied."); setTimeout(() => setCopied(false), 1600); }
    catch { setNotice("Copy was blocked by your browser. Please copy the result manually."); }
  };
  const downloadResult = () => {
    if (!result) return;
    const rows = [
      ["Metric", "Value"], ["Trip distance (km)", result.totalDistance.toFixed(2)],
      [`Mileage (km/${fuelUnit})`, result.kmPerUnit.toFixed(2)],
      [`Fuel required (${fuelUnit})`, result.quantity.toFixed(2)],
      [`Fuel price per ${fuelUnit} (INR)`, result.price.toFixed(2)],
      ["Estimated fuel cost (INR)", result.totalCost.toFixed(2)],
      ["Fuel cost per km (INR)", result.costPerKm.toFixed(2)]
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }), "calchub-fuel-cost-mileage-result.csv");
  };
  const clearForm = () => { setDistance(""); setMileage(""); setFuelPrice(""); setNotice(""); setCopied(false); };
  const reset = () => { setDistance("300"); setDistanceUnit("km"); setTripType("oneway"); setMileage("15"); setMileageUnit("kmpl"); setFuelPrice("105"); setFuelUnit("litre"); setNotice(""); setCopied(false); };
  const changeFuelUnit = (next) => { setFuelUnit(next); setNotice(""); };

  return <>
    <Header />
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-8"><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">FUEL COST & MILEAGE CALCULATOR TOOL</span><h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Fuel Cost & Mileage Calculator</h1><p className="mt-2 text-sm leading-6 text-slate-500">Estimate trip fuel consumption, vehicle mileage and total fuel expenses for your journey.</p></div>

            <div className="mb-6"><span className="mb-3 block text-sm font-bold text-slate-800">Choose Trip Type</span><div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{[{ id: "oneway", label: "One-Way Trip", description: "Calculate a single journey" }, { id: "round", label: "Round Trip", description: "Calculate onward and return journey" }].map((item) => { const active = tripType === item.id; return <button key={item.id} type="button" onClick={() => { setTripType(item.id); setNotice(""); }} className={`flex min-h-16 flex-col items-start justify-center rounded-xl border px-3 py-3 text-left transition ${active ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}><span className="text-xs font-bold">{item.label}</span><span className={`mt-1 text-[10px] leading-4 ${active ? "text-blue-100" : "text-slate-400"}`}>{item.description}</span></button>; })}</div></div>

            <div className="mb-7 space-y-4"><p className="text-sm font-bold text-slate-800">Enter Your Vehicle & Trip Details</p>
              <div className="grid grid-cols-[1fr_118px] gap-3"><Field label="Trip Distance" value={distance} onChange={(v) => { setDistance(v); setNotice(""); }} placeholder="e.g. 300" /><label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">Distance Unit</span><select value={distanceUnit} onChange={(e) => setDistanceUnit(e.target.value)} className={inputClass}><option value="km">Kilometres</option><option value="miles">Miles</option></select></label></div>
              <div className="grid grid-cols-[1fr_118px] gap-3"><Field label="Vehicle Mileage" value={mileage} onChange={(v) => { setMileage(v); setNotice(""); }} placeholder="e.g. 15" /><label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">Mileage Unit</span><select value={mileageUnit} onChange={(e) => setMileageUnit(e.target.value)} className={inputClass}><option value="kmpl">km/L</option><option value="mpg-us">US MPG</option><option value="mpg-uk">UK MPG</option></select></label></div>
              <div className="grid grid-cols-[1fr_118px] gap-3"><Field label={`Fuel Price (₹ per ${fuelUnit})`} value={fuelPrice} onChange={(v) => { setFuelPrice(v); setNotice(""); }} placeholder="e.g. 105" /><label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">Fuel Unit</span><select value={fuelUnit} onChange={(e) => changeFuelUnit(e.target.value)} className={inputClass}><option value="litre">Litre</option><option value="kg">Kilogram</option></select></label></div>
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><Fuel className="mt-0.5 shrink-0 text-blue-600" size={20} /><p className="text-sm leading-6 text-blue-800"><strong>Quick tip:</strong> For petrol or diesel, use price per litre and mileage in km/L. For CNG, use price per kg and mileage in km/kg.</p></div></div>
            </div>
            {notice && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}
            {!result && (distance !== "" || mileage !== "" || fuelPrice !== "") && <div className="mb-5 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">Enter a valid non-negative distance and fuel price. Mileage must be greater than zero.</div>}
            <div className="grid grid-cols-2 gap-3"><button type="button" onClick={generate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"><Calculator size={19} /> Calculate Fuel Cost</button><button type="button" onClick={copyResult} disabled={!result} className={smallButton}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy Result"}</button><button type="button" onClick={clearForm} className={smallButton}><Icons.Trash2 size={15} /> Clear Form</button><button type="button" onClick={reset} className={`${smallButton} col-span-2`}><RefreshCw size={15} /> Reset Example</button></div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Fuel Cost Result</h2><span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{result ? "● Calculated" : "● Live Preview"}</span></div>
              <div className="mt-7 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white p-6 text-center"><div className="flex h-28 w-28 items-center justify-center rounded-full border-[9px] border-blue-100 bg-blue-50"><Fuel size={45} className="text-blue-600" /></div><p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Estimated Fuel Cost</p><p className="mt-1 break-all text-3xl font-extrabold tabular-nums text-slate-900">{formatResult()}</p><p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">{result ? `Estimated expense for ${number(result.totalDistance)} km journey.` : "Enter your trip and vehicle details to see the estimated fuel cost."}</p></div><p className="mt-4 text-center text-xs leading-5 text-blue-100">Results update as you enter valid values.</p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3"><Stat label="Trip Distance" value={result ? `${number(result.totalDistance)} km` : "—"} /><Stat label="Mileage" value={result ? `${number(result.kmPerUnit)} km/${fuelUnit}` : "—"} /><Stat label={`Fuel Required (${fuelUnit})`} value={result ? number(result.quantity) : "—"} /><Stat label="Fuel Cost / km" value={result ? money(result.costPerKm) : "—"} /></div>
            <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-sm font-bold text-slate-800">Trip Breakdown</p>{[["Distance entered", result ? `${number(result.distanceKm)} km` : "—"], ["Distance for calculation", result ? `${number(result.totalDistance)} km` : "—"], ["Fuel required", result ? `${number(result.quantity)} ${fuelUnit === "litre" ? "litres" : "kg"}` : "—"], ["Fuel price", result ? `${money(result.price)} / ${fuelUnit}` : "—"]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 text-sm"><span className="text-slate-600">{label}</span><span className="font-bold tabular-nums text-slate-800">{value}</span></div>)}<div className="border-t border-dashed border-slate-300 pt-3 flex justify-between gap-3"><span className="font-extrabold text-slate-900">Estimated Fuel Cost</span><span className="font-extrabold text-blue-700">{formatResult()}</span></div></div>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"><button type="button" onClick={downloadResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Download size={17} /> Download CSV</button><button type="button" onClick={copyResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"><Copy size={17} /> Copy Summary</button></div>
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} /><p className="text-sm leading-6 text-blue-800"><strong>Remember:</strong> This is an estimate based on the mileage and fuel price you enter. Real-world consumption can vary with driving and road conditions.</p></div></div>
            <div className="mt-7"><p className="mb-3 text-sm font-bold text-slate-800">Calculation Formula</p><div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600"><p>Fuel Required = Distance ÷ Mileage</p><p>Fuel Cost = Fuel Required × Fuel Price</p></div></div>
          </section>
        </div>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold text-slate-900">Recent Calculations</h2><p className="mt-2 text-sm text-slate-500">{history.length ? "Your recently calculated fuel cost estimates." : "Your fuel cost calculations will appear here."}</p></div>{history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}</div>
          {history.length ? <div className="grid gap-3 md:grid-cols-2">{history.map((item) => <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">Trip Estimate</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${number(item.totalDistance)} km: ${money(item.totalCost)}`); setNotice("Previous estimate copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous estimate"><Copy size={15} /></button></div><p className="mt-3 text-sm font-bold text-slate-800">{number(item.totalDistance)} km journey</p><p className="mt-1 text-sm text-slate-600">Fuel: {number(item.quantity)} units · Cost: <strong className="text-slate-900">{money(item.totalCost)}</strong></p></div>)}</div> : <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center"><Fuel size={30} className="text-blue-500" /><h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3><p className="mt-1 text-sm text-slate-500">Calculate a trip fuel cost and it will appear here during this session.</p></div>}
        </section>

        <section className="mt-12"><div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Fuel Cost & Mileage</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Mileage describes how far a vehicle can travel using a given quantity of fuel. Estimating fuel consumption before a journey can help you plan travel expenses and compare vehicle efficiency.</p></div>
          <div className="grid gap-6 md:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">What Is Vehicle Mileage?</h3><p className="mt-3 text-sm leading-7 text-slate-600">In India, vehicle mileage is commonly expressed in kilometres per litre (km/L). It indicates the distance a vehicle can travel using one litre of fuel. Actual mileage can vary from the manufacturer's claimed figure.</p></article><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">Fuel Cost Calculation Formula</h3><div className="mt-3 space-y-3 text-sm leading-6 text-slate-600"><p><strong>Fuel required:</strong> Trip distance ÷ Vehicle mileage</p><p><strong>Fuel cost:</strong> Fuel required × Fuel price per unit</p><p><strong>Cost per km:</strong> Total fuel cost ÷ Total distance</p></div></article><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2"><h3 className="text-xl font-bold text-slate-900">Tips to Improve Fuel Efficiency</h3><div className="mt-4 grid gap-4 sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Maintain Tyre Pressure</h4><p className="mt-2 text-sm leading-6 text-slate-600">Check tyre pressure regularly according to your vehicle's recommended levels.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Drive Smoothly</h4><p className="mt-2 text-sm leading-6 text-slate-600">Avoid unnecessary rapid acceleration, harsh braking and prolonged idling.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Service Regularly</h4><p className="mt-2 text-sm leading-6 text-slate-600">Follow the recommended maintenance schedule and keep your vehicle in good condition.</p></div></div></article></div>
        </section>

        <RelatedTools />
        <div className="mt-12"><UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about vehicle mileage, fuel consumption and trip cost estimates." faqs={fuelFaqs} /></div>
      </div>
    </main>
    <Footer />
  </>;
}
