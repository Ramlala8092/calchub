import React, { useMemo, useState } from "react";
import { Plus, Trash2, UsersRound } from "lucide-react";
import ToolShell, { Field, SelectField, SmallButton, Note, CopyButton, CsvButton, inputClass, money, num } from "../components/ToolShell";

let uid = 10;
const nextId = () => `id${uid++}`;

const faqs = [
  { q: "How does uneven splitting work?", a: "Each expense gives every person a share weight. Equal split means everyone has weight 1. If one roommate should pay double, give them weight 2. A weight of 0 leaves a person out of that expense." },
  { q: "How are rent and electricity split fairly?", a: "Add rent as one expense with weights based on room size, and add electricity with weights based on meter units or number of AC hours. Each expense has its own weights." },
  { q: "What does the settlement list show?", a: "It shows the smallest number of payments needed so that everyone ends up even. People who paid more than their share receive money, and others pay them." },
  { q: "Can one person pay for several expenses?", a: "Yes. Choose who paid for each expense. The tool adds up what each person paid and what each person owes." },
  { q: "Are the amounts rounded?", a: "Amounts are shown to the nearest rupee. A difference of a rupee or two may remain when a total cannot divide evenly." },
  { q: "Is my data saved?", a: "No. Everything stays in your browser and is cleared when you close or refresh the page." },
];

export default function GroupExpenseSplitter() {
  const [people, setPeople] = useState([{ id: "p1", name: "Aman" }, { id: "p2", name: "Ravi" }, { id: "p3", name: "Sneha" }]);
  const [expenses, setExpenses] = useState([
    { id: "e1", title: "Rent", amount: "30000", payer: "p1", w: { p1: "1.2", p2: "1", p3: "0.8" } },
    { id: "e2", title: "Electricity", amount: "3200", payer: "p2", w: { p1: "1", p2: "2", p3: "1" } },
  ]);

  const addPerson = () => setPeople((p) => [...p, { id: nextId(), name: `Person ${p.length + 1}` }]);
  const removePerson = (id) => {
    if (people.length <= 2) return;
    setPeople((p) => p.filter((x) => x.id !== id));
    setExpenses((ex) => ex.map((e) => ({ ...e, payer: e.payer === id ? people.find((x) => x.id !== id).id : e.payer })));
  };
  const addExpense = () => setExpenses((e) => [...e, { id: nextId(), title: "New expense", amount: "", payer: people[0].id, w: {} }]);
  const upd = (id, patch) => setExpenses((ex) => ex.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const setWeight = (id, pid, v) => setExpenses((ex) => ex.map((e) => (e.id === id ? { ...e, w: { ...e.w, [pid]: v } } : e)));

  const calc = useMemo(() => {
    const paid = {}, owed = {};
    people.forEach((p) => { paid[p.id] = 0; owed[p.id] = 0; });
    expenses.forEach((e) => {
      const amt = num(e.amount);
      if (amt <= 0) return;
      const ws = people.map((p) => [p.id, e.w[p.id] === undefined || e.w[p.id] === "" ? 1 : Math.max(num(e.w[p.id]), 0)]);
      const total = ws.reduce((s, [, w]) => s + w, 0);
      if (total <= 0) return;
      if (paid[e.payer] !== undefined) paid[e.payer] += amt;
      ws.forEach(([id, w]) => { owed[id] += (amt * w) / total; });
    });
    const net = people.map((p) => ({ ...p, paid: paid[p.id], owed: owed[p.id], bal: paid[p.id] - owed[p.id] }));
    const cred = net.filter((n) => n.bal > 0.5).map((n) => ({ ...n, left: n.bal })).sort((a, b) => b.left - a.left);
    const debt = net.filter((n) => n.bal < -0.5).map((n) => ({ ...n, left: -n.bal })).sort((a, b) => b.left - a.left);
    const pay = [];
    let i = 0, j = 0;
    while (i < debt.length && j < cred.length) {
      const x = Math.min(debt[i].left, cred[j].left);
      if (x > 0.5) pay.push({ from: debt[i].name, to: cred[j].name, amt: x });
      debt[i].left -= x; cred[j].left -= x;
      if (debt[i].left < 0.5) i++;
      if (cred[j].left < 0.5) j++;
    }
    return { net, pay, total: expenses.reduce((s, e) => s + num(e.amount), 0) };
  }, [people, expenses]);

  const summary = () => ["Group expenses", ...calc.pay.map((p) => `${p.from} pays ${p.to} ${money(p.amt)}`)].join("\n");

  const left = (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-bold text-slate-800">People</p>
        <div className="space-y-2">
          {people.map((p) => (
            <div key={p.id} className="flex gap-2">
              <input className={inputClass} value={p.name} onChange={(e) => setPeople((ps) => ps.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)))} />
              <SmallButton onClick={() => removePerson(p.id)} disabled={people.length <= 2} title="Remove person"><Trash2 size={15} /></SmallButton>
            </div>
          ))}
        </div>
        <div className="mt-3"><SmallButton onClick={addPerson}><Plus size={15} /> Add person</SmallButton></div>
      </div>
      <div className="space-y-4">
        <p className="text-sm font-bold text-slate-800">Expenses</p>
        {expenses.map((e) => (
          <div key={e.id} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex gap-2">
              <input className={inputClass} value={e.title} onChange={(ev) => upd(e.id, { title: ev.target.value })} />
              <SmallButton onClick={() => setExpenses((ex) => ex.filter((x) => x.id !== e.id))} title="Remove expense"><Trash2 size={15} /></SmallButton>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Amount (₹)" value={e.amount} onChange={(v) => upd(e.id, { amount: v })} suffix="INR" />
              <SelectField label="Paid by" value={e.payer} onChange={(v) => upd(e.id, { payer: v })} options={people.map((p) => ({ value: p.id, label: p.name }))} />
            </div>
            <p className="text-xs font-bold text-slate-600">Share weight per person (1 = normal, 0 = not involved)</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {people.map((p) => (
                <label key={p.id} className="text-xs font-semibold text-slate-600">
                  {p.name}
                  <input type="number" min="0" step="any" className={`${inputClass} mt-1 py-2`} value={e.w[p.id] ?? "1"} onChange={(ev) => setWeight(e.id, p.id, ev.target.value)} />
                </label>
              ))}
            </div>
          </div>
        ))}
        <SmallButton onClick={addExpense}><Plus size={15} /> Add expense</SmallButton>
      </div>
    </div>
  );

  const right = (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Who Pays Whom</h2>
          <UsersRound size={22} />
        </div>
        <div className="mt-5 rounded-xl border border-white/20 bg-white p-5 text-slate-900">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Total expenses</p>
          <p className="text-3xl font-extrabold tabular-nums">{money(calc.total)}</p>
          <div className="mt-4 space-y-2">
            {calc.pay.length === 0 ? <p className="text-sm text-slate-500">Everyone is settled up.</p> : calc.pay.map((p, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2.5 text-sm">
                <span><strong>{p.from}</strong> pays <strong>{p.to}</strong></span>
                <span className="font-extrabold tabular-nums text-blue-700">{money(p.amt)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[420px] text-sm">
          <thead className="bg-slate-50 text-left text-xs font-bold text-slate-500">
            <tr><th className="p-3">Person</th><th className="p-3 text-right">Paid</th><th className="p-3 text-right">Share</th><th className="p-3 text-right">Balance</th></tr>
          </thead>
          <tbody>
            {calc.net.map((n) => (
              <tr key={n.id} className="border-t border-slate-100">
                <td className="p-3 font-bold text-slate-800">{n.name}</td>
                <td className="p-3 text-right tabular-nums">{money(n.paid)}</td>
                <td className="p-3 text-right tabular-nums">{money(n.owed)}</td>
                <td className={`p-3 text-right font-bold tabular-nums ${n.bal >= 0 ? "text-emerald-600" : "text-red-600"}`}>{n.bal >= 0 ? "+" : "−"}{money(Math.abs(n.bal))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4"><Note>A positive balance means the person should receive money. A negative balance means they should pay.</Note></div>
      <div className="mt-5 flex flex-wrap gap-3">
        <CopyButton label="Copy settlement" text={summary} />
        <CsvButton filename="calchub-group-expenses.csv" rows={[["Person", "Paid", "Share", "Balance"], ...calc.net.map((n) => [n.name, n.paid.toFixed(0), n.owed.toFixed(0), n.bal.toFixed(0)])]} />
      </div>
    </>
  );

  return (
    <ToolShell
      badge="GROUP EXPENSE SPLITTER TOOL"
      title="Group Expense Splitter"
      subtitle="Split rent, electricity and trip costs between roommates or friends when the shares are not equal."
      left={left}
      right={right}
      aboutHeading="About Splitting Group Expenses"
      about={[
        { title: "Fair shares, not equal shares", body: "A bigger room or a heavier electricity user should pay more. Share weights let you reflect that for each expense instead of dividing everything the same way." },
        { title: "Fewer payments to settle", body: "Instead of everyone paying everyone, the tool nets out what each person paid against what they owe and shows the smallest set of transfers." },
      ]}
      faqs={faqs}
    />
  );
}
