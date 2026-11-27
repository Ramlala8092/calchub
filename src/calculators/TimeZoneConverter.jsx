import React, { useMemo, useState } from "react";
import { Clock } from "lucide-react";
import ToolShell, { Field, SelectField, Note, num } from "../components/ToolShell";

const ZONES = [
  ["Asia/Kolkata", "India (IST)"], ["America/New_York", "New York"], ["America/Chicago", "Chicago"], ["America/Denver", "Denver"],
  ["America/Los_Angeles", "Los Angeles"], ["America/Toronto", "Toronto"], ["Europe/London", "London"], ["Europe/Paris", "Paris / Berlin"],
  ["Asia/Dubai", "Dubai"], ["Asia/Riyadh", "Riyadh"], ["Asia/Singapore", "Singapore"], ["Asia/Hong_Kong", "Hong Kong"],
  ["Asia/Tokyo", "Tokyo"], ["Australia/Sydney", "Sydney"], ["Pacific/Auckland", "Auckland"],
];

const faqs = [
  { q: "How do I convert a meeting time between time zones?", a: "Pick the date and time in your zone, then choose the zones you want to compare. The table shows the matching local time and date for each, adjusted for daylight saving." },
  { q: "What does the working-hours bar show?", a: "Each hour of the day in your zone is coloured green if it falls inside working hours in both zones. Use it to find a time that is comfortable for everyone." },
  { q: "Does it handle daylight saving time?", a: "Yes. Your browser's time zone data is used, so changes such as US or UK daylight saving are included for the date you choose." },
  { q: "Can I change what counts as working hours?", a: "Yes. Set the start and end hour. The default is 9 to 18." },
  { q: "Why does the date sometimes change?", a: "When zones are far apart the same moment can fall on a different calendar day. The table marks these with the date." },
  { q: "Is my information sent anywhere?", a: "No. Conversions use your browser's built-in time zone support." },
];

function offsetMinutes(ts, zone) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ts));
  const g = (t) => Number(parts.find((p) => p.type === t).value);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  return (asUtc - Math.floor(ts / 1000) * 1000) / 60000;
}
// Turns a wall-clock time in `zone` into a real instant.
function zonedToInstant(dateStr, timeStr, zone) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let t = guess - offsetMinutes(guess, zone) * 60000;
  t = guess - offsetMinutes(t, zone) * 60000;
  return t;
}
const fmtTime = (ts, zone) => new Intl.DateTimeFormat("en-IN", { timeZone: zone, hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date(ts));
const fmtDate = (ts, zone) => new Intl.DateTimeFormat("en-IN", { timeZone: zone, weekday: "short", day: "numeric", month: "short" }).format(new Date(ts));
const hourIn = (ts, zone) => Number(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", hour: "2-digit" }).format(new Date(ts)));
const today = () => new Date().toISOString().slice(0, 10);

export default function TimeZoneConverter() {
  const [from, setFrom] = useState("Asia/Kolkata");
  const [date, setDate] = useState(today());
  const [time, setTime] = useState("10:00");
  const [targets, setTargets] = useState(["America/New_York", "Europe/London", "Asia/Dubai"]);
  const [start, setStart] = useState("9");
  const [end, setEnd] = useState("18");

  const toggle = (z) => setTargets((t) => (t.includes(z) ? t.filter((x) => x !== z) : [...t, z]));

  const data = useMemo(() => {
    if (!date || !time) return null;
    const instant = zonedToInstant(date, time, from);
    if (!Number.isFinite(instant)) return null;
    const s = num(start), e = num(end);
    const inWork = (ts, z) => { const h = hourIn(ts, z); return h >= s && h < e; };
    const rows = targets.map((z) => ({ z, label: ZONES.find((x) => x[0] === z)?.[1] || z, time: fmtTime(instant, z), date: fmtDate(instant, z), work: inWork(instant, z) }));
    const dayStart = zonedToInstant(date, "00:00", from);
    const bar = Array.from({ length: 24 }, (_, h) => {
      const ts = dayStart + h * 3600000;
      return { h, ok: inWork(ts, from) && targets.length > 0 && targets.every((z) => inWork(ts, z)) };
    });
    return { instant, rows, bar, fromWork: inWork(instant, from) };
  }, [from, date, time, targets, start, end]);

  const left = (
    <div className="space-y-4">
      <SelectField label="Your time zone" value={from} onChange={setFrom} options={ZONES.map(([v, l]) => ({ value: v, label: l }))} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date" type="date" value={date} onChange={setDate} />
        <Field label="Time" type="time" value={time} onChange={setTime} />
      </div>
      <div>
        <p className="mb-2 text-sm font-bold text-slate-800">Compare with</p>
        <div className="flex flex-wrap gap-2">
          {ZONES.filter(([z]) => z !== from).map(([z, l]) => (
            <button key={z} type="button" onClick={() => toggle(z)} className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${targets.includes(z) ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"}`}>{l}</button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Work starts (hour)" value={start} onChange={setStart} min="0" max="23" suffix="h" />
        <Field label="Work ends (hour)" value={end} onChange={setEnd} min="1" max="24" suffix="h" />
      </div>
    </div>
  );

  const right = (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Converted Times</h2><Clock size={22} /></div>
        <div className="mt-5 rounded-xl border border-white/20 bg-white p-4 text-slate-900">
          {data && (
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm">
              <span className="font-bold">{ZONES.find((z) => z[0] === from)?.[1]}</span>
              <span className="font-extrabold tabular-nums">{fmtTime(data.instant, from)} · {fmtDate(data.instant, from)}</span>
            </div>
          )}
          {data?.rows.length === 0 && <p className="py-4 text-sm text-slate-500">Select at least one zone to compare.</p>}
          {data?.rows.map((r) => (
            <div key={r.z} className="flex items-center justify-between border-b border-slate-100 py-3 text-sm last:border-0">
              <span className="font-bold">{r.label}</span>
              <span className="text-right"><span className="font-extrabold tabular-nums">{r.time}</span> <span className="text-slate-500">· {r.date}</span> <span className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold ${r.work ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{r.work ? "Working hours" : "Outside hours"}</span></span>
            </div>
          ))}
        </div>
      </div>
      {data && (
        <div className="mt-5">
          <p className="mb-2 text-sm font-bold text-slate-800">Hours when everyone is at work (in your time)</p>
          <div className="grid grid-cols-12 gap-1 sm:grid-cols-24" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
            {data.bar.map((b) => <div key={b.h} title={`${b.h}:00`} className={`h-8 rounded ${b.ok ? "bg-emerald-500" : "bg-slate-200"}`} />)}
          </div>
          <div className="mt-1 flex justify-between text-[11px] font-semibold text-slate-500"><span>12 am</span><span>6 am</span><span>12 pm</span><span>6 pm</span><span>11 pm</span></div>
          {!data.bar.some((b) => b.ok) && <div className="mt-3"><Note tone="amber">These zones have no shared working hours on this day. Widen the working hours or try fewer zones.</Note></div>}
        </div>
      )}
    </>
  );

  return (
    <ToolShell
      badge="TIME ZONE & WORK-HOURS CONVERTER TOOL"
      title="Time Zone & Work-Hours Converter"
      subtitle="Find a meeting time that works across countries when you work remotely."
      left={left}
      right={right}
      aboutHeading="About Time Zone Conversion"
      about={[
        { title: "Plan meetings across countries", body: "Enter the time in your own zone and see the local time for each teammate at once. The green bar shows the hours when all of you are inside working hours." },
        { title: "Daylight saving made simple", body: "Offsets change during the year in many countries. The converter reads the offset for the exact date you pick, so the result stays right across clock changes." },
      ]}
      faqs={faqs}
    />
  );
}
