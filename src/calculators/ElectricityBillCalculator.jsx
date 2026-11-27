import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator, Copy, Download, RefreshCw, Check, Zap, ShieldCheck, TrendingUp, FileText } from "lucide-react";
import { tools } from "../data/tools";

const electricityFaqs = [
  { q: "How do I calculate my electricity bill?", a: "Multiply the units consumed by the applicable per-unit tariff, then add fixed charges, electricity duty and other applicable charges. If your provider uses slabs, calculate the charge for each slab separately." },
  { q: "What is one unit of electricity?", a: "One unit of electricity is one kilowatt-hour (1 kWh). For example, a 1,000-watt appliance running for one hour uses approximately one unit." },
  { q: "What is a slab-wise electricity tariff?", a: "A slab tariff charges different rates for different ranges of electricity consumption. The rate may increase as usage moves into higher slabs. The exact slabs depend on your electricity provider and consumer category." },
  { q: "Are the default rates in this calculator official?", a: "No. The default slab rates are sample values for demonstration. Replace them with the current tariff published by your electricity distribution company (DISCOM)." },
  { q: "Does this calculator include every charge on my electricity bill?", a: "It estimates energy charges, fixed charges, electricity duty and other charges that you enter. Your actual bill may also include meter rent, fuel adjustment, demand charges, arrears, rebates, subsidies or minimum charges." },
  { q: "Why is my actual bill different from the estimate?", a: "Electricity tariffs and billing rules vary by state, DISCOM, consumer type, sanctioned load and billing period. Meter readings, taxes, subsidies and adjustments can also change the final amount." }
];

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const smallButton = "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";
const defaultSlabs = [
  { label: "First 100 units", limit: 100, rate: "3.50" },
  { label: "Next 100 units", limit: 200, rate: "5.00" },
  { label: "Next 100 units", limit: 300, rate: "6.50" },
  { label: "Above 300 units", limit: Infinity, rate: "7.50" }
];

function Field({ label, value, onChange, placeholder, suffix }) {
  return <label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">{label}</span><div className="relative"><input type="number" min="0" step="any" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${inputClass} ${suffix ? "pr-16" : ""}`} />{suffix && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">{suffix}</span>}</div></label>;
}
function Stat({ label, value }) {
  return <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p></div>;
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
}
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

function calculateSlabCharge(units, slabs) {
  let remaining = units;
  let previousLimit = 0;
  let total = 0;
  for (const slab of slabs) {
    if (remaining <= 0) break;
    const capacity = slab.limit === Infinity ? remaining : Math.max(0, slab.limit - previousLimit);
    const consumed = Math.min(remaining, capacity);
    total += consumed * Math.max(0, Number(slab.rate) || 0);
    remaining -= consumed;
    previousLimit = slab.limit;
  }
  return total;
}

export default function ElectricityBillCalculator() {
  const [units, setUnits] = useState("250");
  const [mode, setMode] = useState("slab");
  const [flatRate, setFlatRate] = useState("6");
  const [slabs, setSlabs] = useState(defaultSlabs);
  const [fixedCharge, setFixedCharge] = useState("50");
  const [dutyPercent, setDutyPercent] = useState("5");
  const [otherCharges, setOtherCharges] = useState("0");
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (units.trim() === "" || fixedCharge.trim() === "" || dutyPercent.trim() === "" || otherCharges.trim() === "") return null;
    const consumed = Number(units), fixed = Number(fixedCharge), dutyRate = Number(dutyPercent), other = Number(otherCharges);
    if (![consumed, fixed, dutyRate, other].every(Number.isFinite) || consumed < 0 || fixed < 0 || dutyRate < 0 || other < 0) return null;
    if (mode === "flat") {
      if (flatRate.trim() === "" || !Number.isFinite(Number(flatRate)) || Number(flatRate) < 0) return null;
    } else if (slabs.some((slab) => slab.rate === "" || !Number.isFinite(Number(slab.rate)) || Number(slab.rate) < 0)) return null;

    const energyCharge = mode === "flat" ? consumed * Number(flatRate) : calculateSlabCharge(consumed, slabs);
    const dutyAmount = energyCharge * dutyRate / 100;
    const total = energyCharge + fixed + dutyAmount + other;
    return { units: consumed, fixed, dutyRate, other, energyCharge, dutyAmount, total, average: consumed > 0 ? total / consumed : 0, mode };
  }, [units, mode, flatRate, slabs, fixedCharge, dutyPercent, otherCharges]);

  const formatResult = (item = result) => item ? money(item.total) : "—";
  const generate = () => {
    if (!result) { setNotice("Please enter valid non-negative values for all fields and tariff rates."); return; }
    setHistory((items) => [{ id: `${Date.now()}-${items.length}`, ...result }, ...items].slice(0, 8));
    setNotice("Your electricity bill estimate is ready.");
  };
  const resultText = () => result ? [
    "Electricity Bill Estimate",
    `Units consumed: ${result.units} kWh`,
    `Tariff type: ${mode === "slab" ? "Slab-wise" : "Flat rate"}`,
    `Energy charges: ${money(result.energyCharge)}`,
    `Fixed charges: ${money(result.fixed)}`,
    `Electricity duty (${result.dutyRate}%): ${money(result.dutyAmount)}`,
    `Other charges: ${money(result.other)}`,
    `Estimated total: ${money(result.total)}`,
    `Average cost per unit: ${money(result.average)}`
  ].join("\n") : "";
  const copyResult = async () => {
    if (!result) return;
    try { await navigator.clipboard.writeText(resultText()); setCopied(true); setNotice("Bill estimate copied."); setTimeout(() => setCopied(false), 1600); }
    catch { setNotice("Copy was blocked by your browser. Please copy the result manually."); }
  };
  const downloadResult = () => {
    if (!result) return;
    const rows = [
      ["Metric", "Value"], ["Units consumed (kWh)", result.units],
      ["Tariff type", mode === "slab" ? "Slab-wise" : "Flat rate"],
      ["Energy charges (INR)", result.energyCharge.toFixed(2)],
      ["Fixed charges (INR)", result.fixed.toFixed(2)],
      [`Electricity duty (${result.dutyRate}%)`, result.dutyAmount.toFixed(2)],
      ["Other charges (INR)", result.other.toFixed(2)],
      ["Estimated total (INR)", result.total.toFixed(2)],
      ["Average cost per unit (INR)", result.average.toFixed(2)]
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }), "calchub-electricity-bill-result.csv");
  };
  const clearForm = () => { setUnits(""); setFixedCharge(""); setDutyPercent(""); setOtherCharges(""); setNotice(""); setCopied(false); };
  const reset = () => { setUnits("250"); setMode("slab"); setFlatRate("6"); setSlabs(defaultSlabs); setFixedCharge("50"); setDutyPercent("5"); setOtherCharges("0"); setNotice(""); setCopied(false); };
  const changeMode = (next) => { setMode(next); setNotice(""); setCopied(false); };

  return <>
    <Header />
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-8"><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">ELECTRICITY BILL CALCULATOR TOOL</span><h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Electricity Bill Calculator</h1><p className="mt-2 text-sm leading-6 text-slate-500">Estimate your electricity bill using units consumed, tariff rates, fixed charges and applicable duty.</p></div>

            <div className="mb-6"><span className="mb-3 block text-sm font-bold text-slate-800">Choose Tariff Type</span><div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{[{ id: "slab", label: "Slab-wise Tariff", description: "Different rates for usage ranges" }, { id: "flat", label: "Flat Rate", description: "One rate for every unit" }].map((item) => { const active = mode === item.id; return <button key={item.id} type="button" onClick={() => changeMode(item.id)} className={`flex min-h-16 flex-col items-start justify-center rounded-xl border px-3 py-3 text-left transition ${active ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}><span className="text-xs font-bold">{item.label}</span><span className={`mt-1 text-[10px] leading-4 ${active ? "text-blue-100" : "text-slate-400"}`}>{item.description}</span></button>; })}</div></div>

            <div className="mb-7 space-y-4">
              <p className="text-sm font-bold text-slate-800">Enter Your Electricity Details</p>
              <Field label="Units Consumed (kWh)" value={units} onChange={(v) => { setUnits(v); setNotice(""); }} placeholder="e.g. 250" suffix="Units" />
              {mode === "flat" ? <Field label="Rate Per Unit (₹)" value={flatRate} onChange={(v) => { setFlatRate(v); setNotice(""); }} placeholder="e.g. 6" suffix="₹ / unit" /> :
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="mb-3"><p className="text-sm font-bold text-slate-800">Slab-wise Unit Rates</p><p className="mt-1 text-xs leading-5 text-slate-500">Sample rates only. Edit them according to your electricity provider's tariff.</p></div><div className="space-y-3">{slabs.map((slab, index) => <label key={index} className="grid grid-cols-[1fr_112px] items-center gap-3"><span className="text-xs font-semibold text-slate-600">{slab.label}</span><div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">₹</span><input aria-label={`${slab.label} rate per unit`} type="number" min="0" step="any" value={slab.rate} onChange={(e) => { setSlabs((items) => items.map((item, i) => i === index ? { ...item, rate: e.target.value } : item)); setNotice(""); }} className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-7 pr-2 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></div></label>)}</div></div>}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Field label="Fixed Charges (₹)" value={fixedCharge} onChange={(v) => { setFixedCharge(v); setNotice(""); }} placeholder="e.g. 50" /><Field label="Electricity Duty (%)" value={dutyPercent} onChange={(v) => { setDutyPercent(v); setNotice(""); }} placeholder="e.g. 5" /></div>
              <Field label="Other Charges (₹)" value={otherCharges} onChange={(v) => { setOtherCharges(v); setNotice(""); }} placeholder="e.g. 0" />
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><Zap className="mt-0.5 shrink-0 text-blue-600" size={20} /><p className="text-sm leading-6 text-blue-800"><strong>Note:</strong> Default slab rates are examples, not official tariffs. Use your latest DISCOM tariff schedule for a more accurate estimate.</p></div></div>
            </div>
            {notice && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}
            {!result && (units !== "" || fixedCharge !== "" || dutyPercent !== "" || otherCharges !== "") && <div className="mb-5 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">Enter valid non-negative numbers. All charge fields and tariff rates are required.</div>}
            <div className="grid grid-cols-2 gap-3"><button type="button" onClick={generate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"><Calculator size={19} /> Calculate Electricity Bill</button><button type="button" onClick={copyResult} disabled={!result} className={smallButton}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy Result"}</button><button type="button" onClick={clearForm} className={smallButton}><Icons.Trash2 size={15} /> Clear Form</button><button type="button" onClick={reset} className={`${smallButton} col-span-2`}><RefreshCw size={15} /> Reset Example</button></div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Electricity Bill Result</h2><span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{result ? "● Calculated" : "● Live Preview"}</span></div>
              <div className="mt-7 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white p-6 text-center"><div className="flex h-28 w-28 items-center justify-center rounded-full border-[9px] border-blue-100 bg-blue-50"><Zap size={45} className="text-blue-600" /></div><p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Estimated Bill Amount</p><p className="mt-1 break-all text-3xl font-extrabold tabular-nums text-slate-900">{formatResult()}</p><p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">{result ? `Estimated charges for ${result.units.toLocaleString("en-IN")} electricity units.` : "Enter your consumption and tariff details to see your estimated bill."}</p></div><p className="mt-4 text-center text-xs leading-5 text-blue-100">The estimate updates as you enter valid values.</p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3"><Stat label="Units Consumed" value={result ? `${result.units.toLocaleString("en-IN")} kWh` : "—"} /><Stat label="Tariff Type" value={result ? (mode === "slab" ? "Slab-wise" : "Flat Rate") : "—"} /><Stat label="Energy Charges" value={result ? money(result.energyCharge) : "—"} /><Stat label="Average Cost / Unit" value={result ? money(result.average) : "—"} /></div>
            <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-sm font-bold text-slate-800">Bill Breakdown</p>{[["Energy Charges", result?.energyCharge], ["Fixed Charges", result?.fixed], [`Electricity Duty (${result?.dutyRate ?? 0}%)`, result?.dutyAmount], ["Other Charges", result?.other]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 text-sm"><span className="text-slate-600">{label}</span><span className="font-bold tabular-nums text-slate-800">{value === undefined ? "—" : money(value)}</span></div>)}<div className="border-t border-dashed border-slate-300 pt-3 flex justify-between gap-3"><span className="font-extrabold text-slate-900">Estimated Total</span><span className="font-extrabold text-blue-700">{formatResult()}</span></div></div>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"><button type="button" onClick={downloadResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Download size={17} /> Download CSV</button><button type="button" onClick={copyResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"><Copy size={17} /> Copy Summary</button></div>
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} /><p className="text-sm leading-6 text-blue-800"><strong>Important:</strong> Actual bills may include additional taxes, meter rent, fuel adjustment, subsidies, rebates or arrears not included here.</p></div></div>
            <div className="mt-7"><p className="mb-3 text-sm font-bold text-slate-800">Calculation Formula</p><div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600">Total Bill = Energy Charges + Fixed Charges + Electricity Duty + Other Charges</div></div>
          </section>
        </div>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold text-slate-900">Recent Calculations</h2><p className="mt-2 text-sm text-slate-500">{history.length ? "Your recently calculated electricity bill estimates." : "Your electricity bill estimates will appear here."}</p></div>{history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}</div>
          {history.length ? <div className="grid gap-3 md:grid-cols-2">{history.map((item) => <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{item.mode === "slab" ? "Slab-wise Tariff" : "Flat Rate"}</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${item.units} units: ${money(item.total)}`); setNotice("Previous estimate copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous estimate"><Copy size={15} /></button></div><p className="mt-3 text-sm font-bold text-slate-800">{item.units.toLocaleString("en-IN")} units consumed</p><p className="mt-1 text-sm text-slate-600">Estimated bill: <strong className="text-slate-900">{money(item.total)}</strong></p></div>)}</div> : <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center"><Zap size={30} className="text-blue-500" /><h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3><p className="mt-1 text-sm text-slate-500">Calculate an electricity bill and it will appear here during this session.</p></div>}
        </section>

        <section className="mt-12"><div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Electricity Bills</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">An electricity bill records the electrical energy used during a billing period along with applicable service charges, duties and adjustments. Understanding units and tariff rates can help you estimate household electricity expenses.</p></div>
          <div className="grid gap-6 md:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">What Is One Unit of Electricity?</h3><p className="mt-3 text-sm leading-7 text-slate-600">One unit is equal to one kilowatt-hour (kWh). A 1,000-watt appliance running for one hour uses approximately one unit of electricity. Actual appliance consumption depends on its power draw and usage time.</p></article><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">How Is an Electricity Bill Calculated?</h3><div className="mt-3 space-y-3 text-sm leading-6 text-slate-600"><p><strong>Energy charges:</strong> Units consumed multiplied by the applicable tariff rate or slab rates.</p><p><strong>Fixed charges:</strong> A provider-defined charge for the connection or sanctioned load.</p><p><strong>Other charges:</strong> Applicable duty, adjustments, taxes or fees.</p></div></article><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2"><h3 className="text-xl font-bold text-slate-900">Ways to Manage Electricity Consumption</h3><div className="mt-4 grid gap-4 sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Use Efficient Lighting</h4><p className="mt-2 text-sm leading-6 text-slate-600">Choose LED bulbs and switch off lights when they are not needed.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Monitor Appliances</h4><p className="mt-2 text-sm leading-6 text-slate-600">Check high-consumption appliances and avoid unnecessary standby use.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Track Monthly Units</h4><p className="mt-2 text-sm leading-6 text-slate-600">Compare meter readings and bills to understand changes in usage.</p></div></div></article></div>
        </section>

        <RelatedTools />
        <div className="mt-12"><UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about electricity units, tariff slabs and bill estimates." faqs={electricityFaqs} /></div>
      </div>
    </main>
    <Footer />
  </>;
}
