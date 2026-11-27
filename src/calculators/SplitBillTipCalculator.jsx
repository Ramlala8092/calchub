import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import UniversalFAQ from "../components/UniversalFAQ";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator, Copy, Download, RefreshCw, Check, Receipt, ShieldCheck, Users, Percent } from "lucide-react";
import { tools } from "../data/tools";

const splitBillFaqs = [
  { q: "How do I split a bill equally between people?", a: "Add the bill amount and the number of people. The calculator divides the total by the number of people to show each person's equal share." },
  { q: "How is the tip calculated?", a: "The tip is calculated by multiplying the bill amount by the tip percentage and dividing by 100. You can then add the tip to the bill before splitting the total." },
  { q: "Is the tip included before or after splitting?", a: "This calculator adds the tip to the bill first and then divides the combined amount by the number of people. It also shows the bill share and tip share separately." },
  { q: "Can I add tax or service charges?", a: "Yes. Enter the applicable tax or service charge percentage. The calculator adds that amount to the bill along with the tip before calculating each person's share." },
  { q: "What if the total cannot be divided equally?", a: "The calculator displays each share rounded to two decimal places. Depending on the amount, a small rounding difference may remain when everyone pays separately." },
  { q: "Can I split a bill among different numbers of people?", a: "Yes. Change the number of people at any time. The result updates to show the new amount each person should pay." }
];

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const smallButton = "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Field({ label, value, onChange, placeholder, suffix, min = "0" }) {
  return <label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">{label}</span><div className="relative"><input type="number" min={min} step="any" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${inputClass} ${suffix ? "pr-16" : ""}`} />{suffix && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">{suffix}</span>}</div></label>;
}
function Stat({ label, value }) {
  return <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">{value}</p></div>;
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
}

export default function SplitBillTipCalculator() {
  const [billAmount, setBillAmount] = useState("2000");
  const [people, setPeople] = useState("4");
  const [tipPercent, setTipPercent] = useState("10");
  const [taxPercent, setTaxPercent] = useState("0");
  const [customTip, setCustomTip] = useState(false);
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if ([billAmount, people, tipPercent, taxPercent].some((v) => v.trim() === "")) return null;
    const bill = Number(billAmount), count = Number(people), tipRate = Number(tipPercent), taxRate = Number(taxPercent);
    if (![bill, count, tipRate, taxRate].every(Number.isFinite) || bill < 0 || count <= 0 || !Number.isInteger(count) || tipRate < 0 || taxRate < 0) return null;
    const taxAmount = bill * taxRate / 100;
    const tipAmount = bill * tipRate / 100;
    const grandTotal = bill + taxAmount + tipAmount;
    return {
      bill, count, tipRate, taxRate, taxAmount, tipAmount, grandTotal,
      billPerPerson: bill / count,
      taxPerPerson: taxAmount / count,
      tipPerPerson: tipAmount / count,
      perPerson: grandTotal / count
    };
  }, [billAmount, people, tipPercent, taxPercent]);

  const formatResult = (item = result) => item ? money(item.perPerson) : "—";
  const generate = () => {
    if (!result) { setNotice("Please enter a valid bill amount, a whole number of people, and non-negative tip and tax percentages."); return; }
    setHistory((items) => [{ id: `${Date.now()}-${items.length}`, ...result }, ...items].slice(0, 8));
    setNotice("Your bill split calculation is ready.");
  };
  const resultText = () => result ? [
    "Split Bill & Tip Summary",
    `Bill amount: ${money(result.bill)}`,
    `Number of people: ${result.count}`,
    `Tip (${result.tipRate}%): ${money(result.tipAmount)}`,
    `Tax / service charge (${result.taxRate}%): ${money(result.taxAmount)}`,
    `Grand total: ${money(result.grandTotal)}`,
    `Amount per person: ${money(result.perPerson)}`
  ].join("\n") : "";
  const copyResult = async () => {
    if (!result) return;
    try { await navigator.clipboard.writeText(resultText()); setCopied(true); setNotice("Bill split summary copied."); setTimeout(() => setCopied(false), 1600); }
    catch { setNotice("Copy was blocked by your browser. Please copy the result manually."); }
  };
  const downloadResult = () => {
    if (!result) return;
    const rows = [
      ["Metric", "Value"],
      ["Original bill (INR)", result.bill.toFixed(2)],
      ["Number of people", result.count],
      [`Tip (${result.tipRate}%) (INR)`, result.tipAmount.toFixed(2)],
      [`Tax / service charge (${result.taxRate}%) (INR)`, result.taxAmount.toFixed(2)],
      ["Grand total (INR)", result.grandTotal.toFixed(2)],
      ["Bill per person (INR)", result.billPerPerson.toFixed(2)],
      ["Tip per person (INR)", result.tipPerPerson.toFixed(2)],
      ["Tax per person (INR)", result.taxPerPerson.toFixed(2)],
      ["Total per person (INR)", result.perPerson.toFixed(2)]
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }), "calchub-split-bill-tip-result.csv");
  };
  const clearForm = () => { setBillAmount(""); setPeople(""); setTipPercent(""); setTaxPercent(""); setNotice(""); setCopied(false); };
  const reset = () => { setBillAmount("2000"); setPeople("4"); setTipPercent("10"); setTaxPercent("0"); setNotice(""); setCopied(false); setCustomTip(false); };
  const chooseTip = (value) => { setTipPercent(String(value)); setCustomTip(value === "custom"); setNotice(""); };

  return <>
    <Header />
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-8"><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">SPLIT BILL & TIP CALCULATOR TOOL</span><h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">Split Bill & Tip Calculator</h1><p className="mt-2 text-sm leading-6 text-slate-500">Split a restaurant bill among friends and calculate tip, tax and each person's share in seconds.</p></div>

            <div className="mb-7 space-y-4">
              <p className="text-sm font-bold text-slate-800">Enter Your Bill Details</p>
              <Field label="Total Bill Amount (₹)" value={billAmount} onChange={(v) => { setBillAmount(v); setNotice(""); }} placeholder="e.g. 2000" suffix="INR" />
              <Field label="Number of People" value={people} onChange={(v) => { setPeople(v); setNotice(""); }} placeholder="e.g. 4" suffix="People" min="1" />
              <div><span className="mb-3 block text-sm font-bold text-slate-800">Choose Tip Percentage</span><div className="grid grid-cols-4 gap-2">{[0, 5, 10, 15, 20].map((value) => <button key={value} type="button" onClick={() => chooseTip(String(value))} className={`rounded-xl border px-2 py-3 text-sm font-bold transition ${tipPercent === String(value) && !customTip ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}>{value}%</button>)}<button type="button" onClick={() => { setCustomTip(true); setNotice(""); }} className={`rounded-xl border px-2 py-3 text-xs font-bold transition ${customTip ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"}`}>Custom</button></div></div>
              <Field label="Tip Percentage (%)" value={tipPercent} onChange={(v) => { setTipPercent(v); setCustomTip(true); setNotice(""); }} placeholder="e.g. 10" suffix="%" />
              <Field label="Tax / Service Charge (%)" value={taxPercent} onChange={(v) => { setTaxPercent(v); setNotice(""); }} placeholder="e.g. 0" suffix="%" />
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><Receipt className="mt-0.5 shrink-0 text-blue-600" size={20} /><p className="text-sm leading-6 text-blue-800"><strong>How it works:</strong> Tax and tip are added to the original bill first. The combined total is then divided equally among everyone.</p></div></div>
            </div>
            {notice && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">{notice}</div>}
            {!result && (billAmount !== "" || people !== "" || tipPercent !== "" || taxPercent !== "") && <div className="mb-5 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">Enter a valid non-negative bill and percentages. Number of people must be a positive whole number.</div>}
            <div className="grid grid-cols-2 gap-3"><button type="button" onClick={generate} className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"><Calculator size={19} /> Split Bill & Calculate Tip</button><button type="button" onClick={copyResult} disabled={!result} className={smallButton}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy Result"}</button><button type="button" onClick={clearForm} className={smallButton}><Icons.Trash2 size={15} /> Clear Form</button><button type="button" onClick={reset} className={`${smallButton} col-span-2`}><RefreshCw size={15} /> Reset Example</button></div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Bill Split Result</h2><span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{result ? "● Calculated" : "● Live Preview"}</span></div>
              <div className="mt-7 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white p-6 text-center"><div className="flex h-28 w-28 items-center justify-center rounded-full border-[9px] border-blue-100 bg-blue-50"><Users size={45} className="text-blue-600" /></div><p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Each Person Pays</p><p className="mt-1 break-all text-3xl font-extrabold tabular-nums text-slate-900">{formatResult()}</p><p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">{result ? `Total bill shared equally among ${result.count} people, including tip and tax.` : "Enter your bill details to see each person's share."}</p></div><p className="mt-4 text-center text-xs leading-5 text-blue-100">Your share updates as you enter valid values.</p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3"><Stat label="People" value={result ? result.count : "—"} /><Stat label="Original Bill" value={result ? money(result.bill) : "—"} /><Stat label="Tip Amount" value={result ? money(result.tipAmount) : "—"} /><Stat label="Tax / Service" value={result ? money(result.taxAmount) : "—"} /></div>
            <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-sm font-bold text-slate-800">Bill Breakdown</p>{[["Original Bill", result?.bill], ["Tip Amount", result?.tipAmount], ["Tax / Service Charge", result?.taxAmount]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 text-sm"><span className="text-slate-600">{label}</span><span className="font-bold tabular-nums text-slate-800">{value === undefined ? "—" : money(value)}</span></div>)}<div className="border-t border-dashed border-slate-300 pt-3 flex justify-between gap-3"><span className="font-extrabold text-slate-900">Grand Total</span><span className="font-extrabold text-blue-700">{result ? money(result.grandTotal) : "—"}</span></div><div className="mt-2 rounded-lg bg-white p-3"><p className="text-xs font-bold text-slate-500">PER PERSON</p><div className="mt-2 space-y-2 text-sm"><div className="flex justify-between"><span className="text-slate-600">Bill share</span><strong>{result ? money(result.billPerPerson) : "—"}</strong></div><div className="flex justify-between"><span className="text-slate-600">Tip share</span><strong>{result ? money(result.tipPerPerson) : "—"}</strong></div><div className="flex justify-between"><span className="text-slate-600">Tax share</span><strong>{result ? money(result.taxPerPerson) : "—"}</strong></div><div className="flex justify-between border-t border-slate-100 pt-2"><span className="font-bold text-slate-900">Each person pays</span><strong className="text-blue-700">{formatResult()}</strong></div></div></div></div>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"><button type="button" onClick={downloadResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Download size={17} /> Download CSV</button><button type="button" onClick={copyResult} disabled={!result} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"><Copy size={17} /> Copy Summary</button></div>
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4"><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} /><p className="text-sm leading-6 text-blue-800"><strong>Rounding note:</strong> Each person's share is displayed to two decimal places. A tiny rounding difference may occur when the total cannot be divided evenly.</p></div></div>
            <div className="mt-7"><p className="mb-3 text-sm font-bold text-slate-800">Calculation Formula</p><div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600"><p>Tip = Bill × Tip Percentage ÷ 100</p><p>Tax = Bill × Tax Percentage ÷ 100</p><p>Each Person Pays = (Bill + Tip + Tax) ÷ Number of People</p></div></div>
          </section>
        </div>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold text-slate-900">Recent Calculations</h2><p className="mt-2 text-sm text-slate-500">{history.length ? "Your recently calculated bill splits." : "Your bill split calculations will appear here."}</p></div>{history.length > 0 && <button type="button" onClick={() => setHistory([])} className={smallButton}><Icons.Trash2 size={15} /> Clear History</button>}</div>
          {history.length ? <div className="grid gap-3 md:grid-cols-2">{history.map((item) => <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{item.count} People</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${item.count} people: ${money(item.perPerson)} each`); setNotice("Previous bill split copied."); } catch { setNotice("Copy was blocked by your browser."); } }} className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:border-blue-300" aria-label="Copy previous bill split"><Copy size={15} /></button></div><p className="mt-3 text-sm font-bold text-slate-800">Bill: {money(item.bill)} · Total: {money(item.grandTotal)}</p><p className="mt-1 text-sm text-slate-600">Each person pays: <strong className="text-slate-900">{money(item.perPerson)}</strong></p></div>)}</div> : <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center"><Users size={30} className="text-blue-500" /><h3 className="mt-3 font-bold text-slate-800">No calculations yet</h3><p className="mt-1 text-sm text-slate-500">Split a bill and it will appear here during this session.</p></div>}
        </section>

        <section className="mt-12"><div className="mb-8"><h2 className="text-3xl font-extrabold text-slate-900">Everything You Need to Know <span className="text-blue-600">About Splitting Bills & Tips</span></h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">Splitting a bill helps a group share expenses fairly when dining out, travelling or enjoying activities together. Adding a tip and applicable tax before dividing the total makes it easier to see each person's share.</p></div>
          <div className="grid gap-6 md:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">What Is a Bill Split Calculator?</h3><p className="mt-3 text-sm leading-7 text-slate-600">A bill split calculator divides a shared expense among a selected number of people. It can include extra amounts such as a tip or service charge so everyone can see an estimated equal contribution.</p></article><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-slate-900">How Is Tip Calculated?</h3><div className="mt-3 space-y-3 text-sm leading-6 text-slate-600"><p><strong>Tip amount:</strong> Bill amount × Tip percentage ÷ 100</p><p><strong>Tax amount:</strong> Bill amount × Tax percentage ÷ 100</p><p><strong>Share per person:</strong> (Bill + Tip + Tax) ÷ People</p></div></article><article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2"><h3 className="text-xl font-bold text-slate-900">When Can You Use This Calculator?</h3><div className="mt-4 grid gap-4 sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Dining With Friends</h4><p className="mt-2 text-sm leading-6 text-slate-600">Divide restaurant bills and calculate a shared tip.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Group Travel</h4><p className="mt-2 text-sm leading-6 text-slate-600">Work out equal contributions for shared meals and expenses.</p></div><div className="rounded-xl bg-slate-50 p-5"><h4 className="font-bold text-slate-900">Parties & Events</h4><p className="mt-2 text-sm leading-6 text-slate-600">Estimate how much each guest should contribute to a common bill.</p></div></div></article></div>
        </section>

        <RelatedTools />
        <div className="mt-12"><UniversalFAQ title="Frequently Asked Questions" description="Find answers to common questions about splitting bills, tips, taxes and per-person payments." faqs={splitBillFaqs} /></div>
      </div>
    </main>
    <Footer />
  </>;
}
