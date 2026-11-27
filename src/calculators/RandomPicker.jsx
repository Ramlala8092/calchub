import React, { useState } from "react";
import { Shuffle } from "lucide-react";
import ToolShell, { Field, Tabs, PrimaryButton, TextField, CopyButton, Note, num } from "../components/ToolShell";

const rnd = (n) => {
  const a = new Uint32Array(1);
  const limit = Math.floor(4294967296 / n) * n;
  do { crypto.getRandomValues(a); } while (a[0] >= limit);
  return a[0] % n;
};

const faqs = [
  { q: "Are the results truly random?", a: "The tool uses your browser's cryptographic random generator, which is far better than a basic random function and suitable for fair draws and games." },
  { q: "Can I pick numbers without repeats?", a: "Yes. Turn on unique numbers and the tool draws without repeating, as long as your range has enough numbers." },
  { q: "How does the name picker work?", a: "Type or paste one name per line, choose how many winners you need and press Pick. Each name has the same chance." },
  { q: "Can I roll more than one die?", a: "Yes. Choose how many dice and how many sides each has, from 4 to 100, and you will see each roll and the total." },
  { q: "Is it fair for a giveaway?", a: "Every entry has an equal chance. For public giveaways, show the list of names and the draw on screen so participants can see the process." },
  { q: "Does it remember my list?", a: "No. Nothing is stored or sent. Your names stay in your browser." },
];

export default function RandomPicker() {
  const [tab, setTab] = useState("number");
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("100");
  const [count, setCount] = useState("1");
  const [unique, setUnique] = useState(true);
  const [dice, setDice] = useState("2");
  const [sides, setSides] = useState("6");
  const [names, setNames] = useState("Aman\nRavi\nSneha\nPriya\nKaran");
  const [winners, setWinners] = useState("1");
  const [out, setOut] = useState(null);
  const [error, setError] = useState("");
  const [flip, setFlip] = useState("");

  const run = () => {
    setError("");
    if (tab === "number") {
      const lo = Math.ceil(num(min)), hi = Math.floor(num(max)), c = Math.round(num(count));
      if (hi < lo) return setError("Maximum must be greater than or equal to minimum.");
      if (c < 1 || c > 1000) return setError("Choose between 1 and 1000 numbers.");
      const span = hi - lo + 1;
      if (unique && c > span) return setError(`You asked for ${c} unique numbers but the range only has ${span}.`);
      const res = [], seen = new Set();
      while (res.length < c) {
        const v = lo + rnd(span);
        if (unique && seen.has(v)) continue;
        seen.add(v); res.push(v);
      }
      setOut({ kind: "number", items: res });
    } else if (tab === "dice") {
      const d = Math.round(num(dice)), s = Math.round(num(sides));
      if (d < 1 || d > 20 || s < 2 || s > 100) return setError("Use 1–20 dice with 2–100 sides.");
      const rolls = Array.from({ length: d }, () => 1 + rnd(s));
      setOut({ kind: "dice", items: rolls, total: rolls.reduce((a, b) => a + b, 0) });
    } else {
      const list = [...new Set(names.split("\n").map((n) => n.trim()).filter(Boolean))];
      const w = Math.round(num(winners));
      if (list.length < 1) return setError("Add at least one name.");
      if (w < 1 || w > list.length) return setError(`Pick between 1 and ${list.length} winners.`);
      const pool = [...list], res = [];
      while (res.length < w) res.push(pool.splice(rnd(pool.length), 1)[0]);
      setOut({ kind: "name", items: res });
    }
  };

  const toss = () => setFlip(rnd(2) === 0 ? "Heads" : "Tails");

  const left = (
    <div className="space-y-4">
      <Tabs value={tab} onChange={(t) => { setTab(t); setOut(null); setError(""); }} options={[{ value: "number", label: "Random number" }, { value: "dice", label: "Dice" }, { value: "name", label: "Name picker" }]} />
      {tab === "number" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Minimum" value={min} onChange={setMin} min="-1000000000" />
            <Field label="Maximum" value={max} onChange={setMax} min="-1000000000" />
          </div>
          <Field label="How many numbers" value={count} onChange={setCount} />
          <label className="flex items-center gap-3 text-sm font-semibold text-slate-700"><input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} className="h-4 w-4" /> No repeated numbers</label>
        </>
      )}
      {tab === "dice" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Number of dice" value={dice} onChange={setDice} />
          <Field label="Sides on each die" value={sides} onChange={setSides} />
        </div>
      )}
      {tab === "name" && (
        <>
          <TextField label="Names (one per line)" rows={7} value={names} onChange={setNames} />
          <Field label="Number of winners" value={winners} onChange={setWinners} />
        </>
      )}
      {error && <Note tone="red">{error}</Note>}
      <div className="grid grid-cols-2 gap-3">
        <PrimaryButton onClick={run}><Shuffle size={18} /> {tab === "name" ? "Pick" : tab === "dice" ? "Roll" : "Generate"}</PrimaryButton>
        <button type="button" onClick={toss} className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-slate-700 hover:border-blue-300 hover:text-blue-600">Flip a coin</button>
      </div>
    </div>
  );

  const right = (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold">Result</h2>
        <div className="mt-5 flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-white/20 bg-white p-6 text-center text-slate-900">
          {!out && <p className="text-sm text-slate-500">Press the button to see your result.</p>}
          {out?.kind === "number" && (out.items.length === 1 ? <p className="text-6xl font-extrabold tabular-nums">{out.items[0]}</p> : <div className="flex flex-wrap justify-center gap-2">{out.items.map((v, i) => <span key={i} className="rounded-lg bg-blue-50 px-3 py-2 text-lg font-extrabold tabular-nums text-blue-700">{v}</span>)}</div>)}
          {out?.kind === "dice" && (<><div className="flex flex-wrap justify-center gap-3">{out.items.map((v, i) => <span key={i} className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-blue-200 bg-blue-50 text-2xl font-extrabold text-blue-700">{v}</span>)}</div><p className="mt-4 text-sm font-bold text-slate-600">Total: {out.total}</p></>)}
          {out?.kind === "name" && <div className="space-y-2">{out.items.map((n, i) => <p key={i} className="rounded-xl bg-blue-50 px-6 py-3 text-2xl font-extrabold text-blue-700">{n}</p>)}</div>}
        </div>
      </div>
      {out && <div className="mt-4"><CopyButton label="Copy result" text={out.items.join(", ")} /></div>}
      {flip && <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center"><p className="text-xs font-bold text-slate-500">Coin flip</p><p className="text-3xl font-extrabold text-slate-900">{flip}</p></div>}
    </>
  );

  return (
    <ToolShell
      badge="RANDOM NUMBER, DICE & NAME PICKER TOOL"
      title="Random Number, Dice & Name Picker"
      subtitle="Draw random numbers, roll dice, flip a coin or pick winners from a list of names."
      left={left}
      right={right}
      aboutHeading="About Random Pickers"
      about={[
        { title: "Fair and unbiased", body: "Each result uses secure random values from your browser and avoids the bias that simple methods can introduce, so every number and name has the same chance." },
        { title: "Handy for everyday decisions", body: "Use it for classroom turns, raffle draws, board games, lucky numbers or settling who pays for lunch." },
      ]}
      faqs={faqs}
    />
  );
}
