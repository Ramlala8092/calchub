import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, RefreshCw } from "lucide-react";
import ToolShell, { Field, SelectField, SmallButton, Note, num, fmt } from "../components/ToolShell";

const CURRENCIES = [
  ["INR", "Indian Rupee"], ["USD", "US Dollar"], ["EUR", "Euro"], ["GBP", "British Pound"], ["AED", "UAE Dirham"], ["SAR", "Saudi Riyal"],
  ["QAR", "Qatari Riyal"], ["KWD", "Kuwaiti Dinar"], ["OMR", "Omani Rial"], ["BHD", "Bahraini Dinar"], ["SGD", "Singapore Dollar"],
  ["AUD", "Australian Dollar"], ["CAD", "Canadian Dollar"], ["JPY", "Japanese Yen"], ["CNY", "Chinese Yuan"],
];
// Approximate rupees per unit. Used only if live rates cannot be loaded.
const OFFLINE_INR_PER = { INR: 1, USD: 88, EUR: 102, GBP: 117, AED: 24, SAR: 23.5, QAR: 24.2, KWD: 287, OMR: 229, BHD: 234, SGD: 68, AUD: 58, CAD: 63, JPY: 0.58, CNY: 12.3 };

const faqs = [
  { q: "Where do the live rates come from?", a: "The tool loads mid-market exchange rates from a free public rates service when you open the page and when you press Refresh. If the service cannot be reached, it shows approximate offline rates and tells you so." },
  { q: "Are these the rates my bank will give me?", a: "No. Banks and money changers add a margin to the mid-market rate. Use this tool as a guide and check the final rate before you transact." },
  { q: "Which currencies are supported?", a: "The Indian rupee, US dollar, euro, pound, UAE dirham, Saudi riyal, Qatari riyal, Kuwaiti dinar, Omani rial, Bahraini dinar, Singapore dollar, Australian dollar, Canadian dollar, Japanese yen and Chinese yuan." },
  { q: "How often do rates update?", a: "Rates update when the source publishes them, usually once a day for free services. The update time is shown under the result." },
  { q: "Why does the tool show an offline warning?", a: "Your browser could not reach the rates service, for example because you are offline or a network blocks it. The offline numbers are rough, so refresh when you are back online." },
  { q: "Can I convert between two foreign currencies?", a: "Yes. Pick any two currencies. The tool converts through the rupee, so every pair is supported." },
];

export default function CurrencyConverter() {
  const [amount, setAmount] = useState("1000");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [rates, setRates] = useState(null); // units of currency per 1 INR
  const [status, setStatus] = useState("loading");
  const [updated, setUpdated] = useState("");

  const load = async () => {
    setStatus("loading");
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/INR");
      const data = await res.json();
      if (data.result !== "success" || !data.rates) throw new Error("bad response");
      setRates(data.rates);
      setUpdated(data.time_last_update_utc || "");
      setStatus("live");
    } catch {
      const r = {};
      Object.entries(OFFLINE_INR_PER).forEach(([k, v]) => (r[k] = 1 / v));
      setRates(r);
      setStatus("offline");
    }
  };
  useEffect(() => { load(); }, []);

  const convert = (amt, a, b) => (rates && rates[a] && rates[b] ? (amt / rates[a]) * rates[b] : 0);
  const result = useMemo(() => convert(num(amount), from, to), [amount, from, to, rates]); // eslint-disable-line
  const unit = useMemo(() => convert(1, from, to), [from, to, rates]); // eslint-disable-line
  const options = CURRENCIES.map(([c, n]) => ({ value: c, label: `${c} — ${n}` }));
  const quick = ["INR", "USD", "EUR", "AED", "GBP", "SAR"].filter((c) => c !== from);

  const left = (
    <div className="space-y-4">
      <Field label="Amount" value={amount} onChange={setAmount} />
      <SelectField label="From" value={from} onChange={setFrom} options={options} />
      <div className="flex justify-center">
        <SmallButton onClick={() => { setFrom(to); setTo(from); }}><ArrowLeftRight size={15} /> Swap currencies</SmallButton>
      </div>
      <SelectField label="To" value={to} onChange={setTo} options={options} />
      <SmallButton onClick={load} disabled={status === "loading"}><RefreshCw size={15} className={status === "loading" ? "animate-spin" : ""} /> Refresh live rates</SmallButton>
    </div>
  );

  const right = (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Converted Amount</h2>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{status === "live" ? "● Live rates" : status === "loading" ? "● Loading…" : "● Offline estimate"}</span>
        </div>
        <div className="mt-6 rounded-xl border border-white/20 bg-white p-6 text-center">
          <p className="text-sm font-bold text-slate-500">{fmt(num(amount), 2)} {from} =</p>
          <p className="mt-2 break-words text-4xl font-extrabold tabular-nums text-slate-900">{fmt(result, 4)} <span className="text-xl text-blue-600">{to}</span></p>
          <p className="mt-3 text-sm text-slate-500">1 {from} = {fmt(unit, 4)} {to}</p>
        </div>
      </div>
      {status === "offline" && <div className="mt-4"><Note tone="amber">Live rates could not be loaded, so approximate offline rates are shown. Refresh when you are online.</Note></div>}
      {updated && status === "live" && <p className="mt-3 text-xs text-slate-500">Rates last updated: {updated}</p>}
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
        <p className="bg-slate-50 p-3 text-sm font-bold text-slate-800">{fmt(num(amount), 2)} {from} in other currencies</p>
        {quick.map((c) => (
          <div key={c} className="flex justify-between border-t border-slate-100 p-3 text-sm">
            <span className="text-slate-600">{c}</span>
            <span className="font-bold tabular-nums text-slate-900">{fmt(convert(num(amount), from, c), 2)}</span>
          </div>
        ))}
      </div>
    </>
  );

  return (
    <ToolShell
      badge="CURRENCY CONVERTER TOOL"
      title="Currency Converter"
      subtitle="Convert the Indian rupee, US dollar, euro, pound and Gulf currencies with live exchange rates."
      left={left}
      right={right}
      aboutHeading="About Currency Conversion"
      about={[
        { title: "Mid-market rates", body: "The rate shown is the mid-market rate, halfway between what buyers and sellers pay. It is the fairest reference when you compare quotes from banks, cards and money transfer services." },
        { title: "Sending money abroad", body: "Compare the total amount the recipient gets, not just the headline rate. Fees and rate margins can make the same transfer cost very different amounts." },
      ]}
      faqs={faqs}
    />
  );
}
