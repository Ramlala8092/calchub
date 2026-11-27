import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward, Timer } from "lucide-react";
import ToolShell, { Field, Tabs, SmallButton, Stat, Note, inputClass, num } from "../components/ToolShell";

const faqs = [
  { q: "What is the Pomodoro technique?", a: "You work in focused blocks, usually 25 minutes, then take a short 5-minute break. After four blocks you take a longer break of 15–30 minutes." },
  { q: "Will the timer keep running if I switch tabs?", a: "Yes. The timer uses the clock, so it stays accurate even when the tab is in the background. Keep the page open until the session ends." },
  { q: "Can I change the focus and break lengths?", a: "Yes. Set your own minutes for focus, short break and long break, and how many sessions come before a long break." },
  { q: "How does the study planner work?", a: "Add your subjects with the hours you need for each, set your daily study hours and the number of days left. The planner divides your time and tells you how many Pomodoros each subject needs." },
  { q: "Will it make a sound?", a: "A short beep plays when a session ends. Your browser may block sound until you have interacted with the page, which pressing Start does." },
  { q: "Does it save my tasks?", a: "Your task list and plan stay only in this browser tab. They reset when you reload the page." },
];

const beep = () => {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    const ctx = new C();
    [0, 0.25, 0.5].forEach((t) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = 880; g.gain.value = 0.15;
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.15);
    });
  } catch { /* audio unavailable */ }
};
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function PomodoroStudyPlanner() {
  const [tab, setTab] = useState("timer");
  const [focus, setFocus] = useState("25");
  const [short, setShort] = useState("5");
  const [long, setLong] = useState("15");
  const [every, setEvery] = useState("4");
  const [mode, setMode] = useState("focus");
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(0);
  const [tasks, setTasks] = useState([{ id: 1, t: "Revise one chapter", ok: false }]);
  const [newTask, setNewTask] = useState("");
  const endRef = useRef(0);

  const [subjects, setSubjects] = useState([{ id: 1, name: "Maths", hours: "30" }, { id: 2, name: "Physics", hours: "24" }, { id: 3, name: "English", hours: "12" }]);
  const [daily, setDaily] = useState("4");
  const [days, setDays] = useState("30");

  const lengthFor = (m) => Math.max(1, Math.round(num(m === "focus" ? focus : m === "short" ? short : long))) * 60;

  useEffect(() => { if (!running) setLeft(lengthFor(mode)); }, [focus, short, long, mode]); // eslint-disable-line

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) finish();
    }, 250);
    return () => clearInterval(id);
  }); // eslint-disable-line

  const goTo = (m) => { setMode(m); setRunning(false); setLeft(lengthFor(m)); };
  const finish = () => {
    beep();
    setRunning(false);
    if (mode === "focus") {
      const n = done + 1;
      setDone(n);
      goTo(n % Math.max(1, Math.round(num(every))) === 0 ? "long" : "short");
    } else goTo("focus");
  };
  const start = () => { endRef.current = Date.now() + left * 1000; setRunning(true); };
  const pause = () => setRunning(false);

  useEffect(() => { document.title = running ? `${mmss(left)} · Pomodoro | CalcHub India` : document.title; }, [left, running]);

  const plan = useMemo(() => {
    const total = subjects.reduce((s, x) => s + num(x.hours), 0);
    const avail = num(daily) * num(days);
    if (total <= 0 || avail <= 0) return null;
    const scale = Math.min(1, avail / total);
    return { total, avail, enough: avail >= total, rows: subjects.map((s) => ({ ...s, perDay: (num(s.hours) * scale) / num(days), pomos: Math.ceil((num(s.hours) * 60) / Math.max(num(focus), 1)) })) };
  }, [subjects, daily, days, focus]);

  const MODES = [["focus", "Focus"], ["short", "Short break"], ["long", "Long break"]];
  const radius = 90, circ = 2 * Math.PI * radius;
  const frac = left / lengthFor(mode);

  const leftPane = (
    <div className="space-y-4">
      <Tabs value={tab} onChange={setTab} options={[{ value: "timer", label: "Pomodoro timer" }, { value: "plan", label: "Study planner" }]} />
      {tab === "timer" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Focus (minutes)" value={focus} onChange={setFocus} min="1" />
            <Field label="Short break (minutes)" value={short} onChange={setShort} min="1" />
            <Field label="Long break (minutes)" value={long} onChange={setLong} min="1" />
            <Field label="Sessions before long break" value={every} onChange={setEvery} min="1" />
          </div>
          <div>
            <p className="mb-2 text-sm font-bold text-slate-800">Today's tasks</p>
            <div className="space-y-2">
              {tasks.map((t) => (
                <label key={t.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={t.ok} onChange={() => setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, ok: !x.ok } : x)))} className="h-4 w-4" />
                  <span className={t.ok ? "line-through opacity-60" : ""}>{t.t}</span>
                </label>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input className={inputClass} value={newTask} placeholder="Add a task" onChange={(e) => setNewTask(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && newTask.trim()) { setTasks((t) => [...t, { id: Date.now(), t: newTask.trim(), ok: false }]); setNewTask(""); } }} />
              <SmallButton onClick={() => { if (newTask.trim()) { setTasks((t) => [...t, { id: Date.now(), t: newTask.trim(), ok: false }]); setNewTask(""); } }}>Add</SmallButton>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="space-y-2">
            <p className="text-sm font-bold text-slate-800">Subjects and hours needed</p>
            {subjects.map((s) => (
              <div key={s.id} className="grid grid-cols-[1fr_90px_auto] gap-2">
                <input className={inputClass} value={s.name} onChange={(e) => setSubjects((x) => x.map((y) => (y.id === s.id ? { ...y, name: e.target.value } : y)))} aria-label="Subject" />
                <input className={`${inputClass} px-2 text-center`} type="number" min="0" value={s.hours} onChange={(e) => setSubjects((x) => x.map((y) => (y.id === s.id ? { ...y, hours: e.target.value } : y)))} aria-label="Hours" />
                <button type="button" onClick={() => setSubjects((x) => x.filter((y) => y.id !== s.id))} className="rounded-xl border border-slate-200 px-3 text-sm font-bold text-slate-500 hover:text-red-600" aria-label="Remove subject">×</button>
              </div>
            ))}
            <SmallButton onClick={() => setSubjects((x) => [...x, { id: Date.now(), name: "New subject", hours: "10" }])}>+ Add subject</SmallButton>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Study hours per day" value={daily} onChange={setDaily} suffix="Hours" />
            <Field label="Days left" value={days} onChange={setDays} suffix="Days" />
          </div>
        </>
      )}
    </div>
  );

  const rightPane = tab === "timer" ? (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Pomodoro Timer</h2><Timer size={22} /></div>
        <div className="mt-5 flex flex-col items-center rounded-xl border border-white/20 bg-white p-6 text-slate-900">
          <div className="mb-4 flex gap-2">
            {MODES.map(([k, l]) => <button key={k} type="button" onClick={() => goTo(k)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${mode === k ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}>{l}</button>)}
          </div>
          <div className="relative h-52 w-52">
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
              <circle cx="100" cy="100" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
              <circle cx="100" cy="100" r={radius} fill="none" stroke={mode === "focus" ? "#2563eb" : "#10b981"} strokeWidth="10" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - frac)} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-extrabold tabular-nums" aria-live="off">{mmss(left)}</span>
              <span className="text-xs font-bold text-slate-500">{mode === "focus" ? "Time to focus" : "Take a break"}</span>
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            {running ? <SmallButton onClick={pause}><Pause size={16} /> Pause</SmallButton> : <button type="button" onClick={start} className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-700"><Play size={16} /> Start</button>}
            <SmallButton onClick={() => goTo(mode)}><RotateCcw size={15} /> Reset</SmallButton>
            <SmallButton onClick={finish}><SkipForward size={15} /> Skip</SmallButton>
          </div>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Stat label="Focus sessions done" value={done} />
        <Stat label="Focused time today" value={`${done * Math.round(num(focus))} min`} />
      </div>
    </>
  ) : (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold">Your Study Plan</h2>
        <div className="mt-5 rounded-xl border border-white/20 bg-white p-6 text-center text-slate-900">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Hours needed vs available</p>
          <p className="text-3xl font-extrabold tabular-nums">{plan ? `${plan.total}h / ${plan.avail}h` : "—"}</p>
        </div>
      </div>
      {plan && !plan.enough && <div className="mt-4"><Note tone="amber">You need more time than you have. The hours below are scaled down to fit. Add study hours or days to cover everything.</Note></div>}
      {plan && plan.enough && <div className="mt-4"><Note tone="green">Your time is enough. You will have {(plan.avail - plan.total).toFixed(0)} spare hours for revision.</Note></div>}
      {plan && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[380px] text-sm">
            <thead className="bg-slate-50 text-left text-xs font-bold text-slate-500"><tr><th className="p-3">Subject</th><th className="p-3 text-right">Per day</th><th className="p-3 text-right">Pomodoros needed</th></tr></thead>
            <tbody>{plan.rows.map((r) => <tr key={r.id} className="border-t border-slate-100"><td className="p-3 font-bold text-slate-800">{r.name}</td><td className="p-3 text-right tabular-nums">{r.perDay.toFixed(1)} h</td><td className="p-3 text-right tabular-nums">{r.pomos}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </>
  );

  return (
    <ToolShell
      badge="POMODORO TIMER & STUDY PLANNER TOOL"
      title="Pomodoro Timer & Study Planner"
      subtitle="Stay focused with timed study sessions and split your study hours across subjects."
      left={leftPane}
      right={rightPane}
      aboutHeading="About the Pomodoro Technique"
      about={[
        { title: "Short bursts, better focus", body: "Working in timed blocks makes big tasks feel manageable and builds a rhythm of focus and rest. Many students find they get more done in fewer hours." },
        { title: "Plan before you start", body: "The study planner turns your syllabus hours into daily targets and tells you how many Pomodoro sessions each subject needs, so you start each day knowing what to do." },
      ]}
      faqs={faqs}
    />
  );
}
