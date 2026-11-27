import React, { useMemo, useState } from "react";
import { PartyPopper } from "lucide-react";
import ToolShell, { Field, SelectField, Stat, Note, CsvButton, inputClass, money, num } from "../components/ToolShell";

const PRESETS = {
  Wedding: [["Venue & rooms", 22], ["Catering", 30], ["Decoration", 10], ["Photo & video", 7], ["Clothes & jewellery", 14], ["Entertainment & music", 4], ["Invitations & gifts", 4], ["Travel & stay", 5], ["Emergency fund", 4]],
  Engagement: [["Venue", 20], ["Catering", 35], ["Decoration", 10], ["Photo & video", 8], ["Clothes & jewellery", 15], ["Invitations & gifts", 5], ["Emergency fund", 7]],
  Birthday: [["Venue", 20], ["Food & cake", 40], ["Decoration", 15], ["Entertainment", 12], ["Return gifts", 8], ["Photography", 5]],
  "Corporate event": [["Venue", 30], ["Catering", 25], ["Speakers & entertainment", 15], ["Marketing & invites", 10], ["Audio-visual", 10], ["Travel & stay", 5], ["Contingency", 5]],
  "Puja / festival": [["Puja items", 25], ["Priest & rituals", 10], ["Catering / prasad", 35], ["Decoration", 15], ["Guests & gifts", 10], ["Miscellaneous", 5]],
};

const faqs = [
  { q: "How should I split a wedding budget?", a: "Food and venue usually take over half the money. A common starting point is around 20–25% for venue, 30% for catering and the rest for decoration, photography, clothes, jewellery and an emergency fund. Adjust the percentages to match your priorities." },
  { q: "Why keep an emergency fund?", a: "Events almost always cost more than planned. Setting aside 4–10% for surprises avoids stress and last-minute borrowing." },
  { q: "How is cost per guest worked out?", a: "Total budget divided by the number of guests. It helps you compare caterers and venues quickly." },
  { q: "Can I track what I actually spend?", a: "Yes. Enter the amount spent in each row. The tool shows what is left and highlights any category that is over budget." },
  { q: "Can I add my own categories?", a: "Yes. Edit the names, add new rows or remove rows. Percentages do not have to add up to 100, and the tool tells you if they do not." },
  { q: "Is my data stored?", a: "No. Everything stays in your browser. Download the CSV if you want to keep a copy." },
];

let rid = 100;

export default function EventBudgetPlanner() {
  const [type, setType] = useState("Wedding");
  const [total, setTotal] = useState("1500000");
  const [guests, setGuests] = useState("300");
  const [rows, setRows] = useState(PRESETS.Wedding.map(([name, pct], i) => ({ id: i, name, pct: String(pct), spent: "" })));

  const choose = (t) => {
    setType(t);
    setRows(PRESETS[t].map(([name, pct]) => ({ id: rid++, name, pct: String(pct), spent: "" })));
  };
  const upd = (id, patch) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const calc = useMemo(() => {
    const t = num(total);
    const items = rows.map((r) => ({ ...r, planned: (t * num(r.pct)) / 100, spentN: num(r.spent) }));
    const pctSum = rows.reduce((s, r) => s + num(r.pct), 0);
    const spent = items.reduce((s, r) => s + r.spentN, 0);
    return { items, pctSum, spent, left: t - spent, perGuest: num(guests) > 0 ? t / num(guests) : 0 };
  }, [rows, total, guests]);

  const left = (
    <div className="space-y-4">
      <SelectField label="Event type" value={type} onChange={choose} options={Object.keys(PRESETS)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Total budget (₹)" value={total} onChange={setTotal} suffix="INR" />
        <Field label="Number of guests" value={guests} onChange={setGuests} suffix="Guests" />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-bold text-slate-800">Categories</p>
        {rows.map((r) => (
          <div key={r.id} className="grid grid-cols-[1fr_72px_auto] gap-2">
            <input className={inputClass} value={r.name} onChange={(e) => upd(r.id, { name: e.target.value })} aria-label="Category name" />
            <input className={`${inputClass} px-2 text-center`} type="number" min="0" value={r.pct} onChange={(e) => upd(r.id, { pct: e.target.value })} aria-label="Percent" />
            <button type="button" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} className="rounded-xl border border-slate-200 px-3 text-sm font-bold text-slate-500 hover:border-red-300 hover:text-red-600" aria-label="Remove category">×</button>
          </div>
        ))}
        <button type="button" onClick={() => setRows((rs) => [...rs, { id: rid++, name: "New category", pct: "0", spent: "" }])} className="rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-600 hover:border-blue-400 hover:text-blue-600">+ Add category</button>
      </div>
      {Math.abs(calc.pctSum - 100) > 0.01 && <Note tone="amber">Your percentages add up to {calc.pctSum.toFixed(1)}%, not 100%.</Note>}
    </div>
  );

  const right = (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{type} Budget</h2><PartyPopper size={22} /></div>
        <div className="mt-5 rounded-xl border border-white/20 bg-white p-6 text-center text-slate-900">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Cost per guest</p>
          <p className="text-3xl font-extrabold tabular-nums">{money(calc.perGuest)}</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Stat label="Total budget" value={money(num(total))} />
        <Stat label="Spent so far" value={money(calc.spent)} />
        <Stat label={calc.left >= 0 ? "Remaining" : "Over budget by"} value={money(Math.abs(calc.left))} />
        <Stat label="Categories" value={rows.length} />
      </div>
      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[460px] text-sm">
          <thead className="bg-slate-50 text-left text-xs font-bold text-slate-500">
            <tr><th className="p-3">Category</th><th className="p-3 text-right">Planned</th><th className="p-3 text-right">Spent (₹)</th><th className="p-3 text-right">Left</th></tr>
          </thead>
          <tbody>
            {calc.items.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="p-3 text-slate-700">{r.name}</td>
                <td className="p-3 text-right font-bold tabular-nums">{money(r.planned)}</td>
                <td className="p-2 text-right"><input type="number" min="0" value={rows.find((x) => x.id === r.id).spent} onChange={(e) => upd(r.id, { spent: e.target.value })} className="w-24 rounded-lg border border-slate-200 px-2 py-1.5 text-right text-sm" aria-label={`Spent on ${r.name}`} /></td>
                <td className={`p-3 text-right font-bold tabular-nums ${r.planned - r.spentN < 0 ? "text-red-600" : "text-emerald-600"}`}>{money(r.planned - r.spentN)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5"><CsvButton filename="calchub-event-budget.csv" rows={[["Category", "Percent", "Planned", "Spent"], ...calc.items.map((r) => [r.name, r.pct, r.planned.toFixed(0), r.spentN])]} /></div>
    </>
  );

  return (
    <ToolShell
      badge="WEDDING & EVENT BUDGET PLANNER TOOL"
      title="Wedding & Event Budget Planner"
      subtitle="Divide your budget across venue, food, decor and more, then track what you actually spend."
      left={left}
      right={right}
      aboutHeading="About Event Budgeting"
      about={[
        { title: "Start with a split, then adjust", body: "Pick an event type to load a sensible starting split. Change the percentages to match your priorities and the amounts update immediately." },
        { title: "Track spending as you go", body: "Enter what you pay in each row. Categories that go over their plan turn red so you can shift money before it is too late." },
      ]}
      faqs={faqs}
    />
  );
}
