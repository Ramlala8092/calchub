import React, { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import ToolShell, { Card, Field, SelectField, Tabs, PrimaryButton, SmallButton, CopyButton, Note, Stat } from "../components/ToolShell";
import { RULES, findMuhurat } from "../astrology/rules";
import { clock } from "../astrology/panchang";

const CITIES = { Patna: [25.5941, 85.1376], Delhi: [28.6139, 77.209], Mumbai: [19.076, 72.8777], Kolkata: [22.5726, 88.3639], Bengaluru: [12.9716, 77.5946], Hyderabad: [17.385, 78.4867], Chennai: [13.0827, 80.2707], Lucknow: [26.8467, 80.9462], Jaipur: [26.9124, 75.7873], Pune: [18.5204, 73.8567], Ahmedabad: [23.0225, 72.5714], Varanasi: [25.3176, 82.9739] };
const isoIn = (months) => { const d = new Date(); d.setMonth(d.getMonth() + months); return d.toLocaleDateString("en-CA"); };
const dateText = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

export default function PersonalMuhuratFinder() {
  const [occasion, setOccasion] = useState("marriage");
  const [city, setCity] = useState("Patna");
  const [custom, setCustom] = useState({ lat: "", lon: "" });
  const [start, setStart] = useState(isoIn(0));
  const [end, setEnd] = useState(isoIn(3));
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [slot, setSlot] = useState("all");
  const [sort, setSort] = useState("date");

  useEffect(() => {
    document.title = "Personal Muhurat Finder – Free Panchang & Auspicious Timing Calculator | CalcHub";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "Find auspicious timings for marriage, Griha Pravesh, business opening, vehicle purchase, Bhumi Pujan and other occasions using Panchang-based calculations.");
  }, []);
  useEffect(() => setRes(null), [occasion, city, custom, start, end]);

  const search = () => {
    const [lat, lon] = city === "Custom" ? [parseFloat(custom.lat), parseFloat(custom.lon)] : CITIES[city];
    if (!(Math.abs(lat) <= 66 && Math.abs(lon) <= 180)) return setError("Enter a latitude (-66 to 66) and longitude (-180 to 180).");
    const span = (Date.parse(end) - Date.parse(start)) / 86400000;
    if (!(span >= 0 && span <= 190)) return setError("Choose an end date after the start date, within 6 months.");
    setError("");
    setBusy(true);
    const place = { lat, lon, tz: "Asia/Kolkata" };
    setTimeout(() => {
      try { setRes({ ...findMuhurat(start, end, place, occasion), city, tz: place.tz }); }
      catch { setError("Calculation failed. Check your inputs and try again."); }
      setBusy(false);
    }, 30);
  };

  const hour = (d) => +d.toLocaleString("en-GB", { timeZone: res.tz, hour: "2-digit", hourCycle: "h23" });
  const list = (res?.out || [])
    .filter((w) => slot === "all" || (hour(w.start) < 12 ? "am" : hour(w.start) < 16 ? "noon" : "eve") === slot)
    .sort((a, b) => (sort === "score" ? b.score - a.score : a.start - b.start));
  const range = (x) => (x ? `${clock(x.start, res.tz)} – ${clock(x.end, res.tz)}` : "Not observed");
  const line = (w) => `${dateText(w.info.iso)}, ${range(w)} | ${w.status} (${w.score}/100) | ${w.p.paksha} ${w.p.tithi}, ${w.p.nakshatra}`;
  const report = () => [`${res.rule.label} Muhurat, ${res.city}`, ...list.map(line), `Not checked: ${res.rule.missing.join(", ") || "none"}`, "Confirm with a qualified pandit."];
  const pdf = () => {
    const doc = new jsPDF();
    let y = 16;
    doc.setFontSize(10);
    report().flatMap((t) => doc.splitTextToSize(t.replace(/[–]/g, "-"), 180)).forEach((t) => {
      if (y > 280) { doc.addPage(); y = 16; }
      doc.text(t, 14, y);
      y += 7;
    });
    doc.save("muhurat.pdf");
  };

  return (
    <ToolShell full badge="Astrology" title="Advanced Personal Muhurat Finder" subtitle="General Panchang-based daytime timings for your city. These are not personalised to a birth chart."
      faqs={[
        { question: "How accurate is this?", answer: "Sun and Moon positions come from astronomy-engine with Lahiri ayanamsha. Timings can differ by a few minutes from printed Panchangs. Traditional rules vary by region." },
        { question: "What does the score mean?", answer: "It only ranks results by the listed checks. It is not a measure of auspiciousness." },
      ]}>
      <Card>
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField label="Occasion" value={occasion} onChange={setOccasion} options={Object.entries(RULES).map(([value, x]) => ({ value, label: x.label }))} />
          <SelectField label="City" value={city} onChange={setCity} options={[...Object.keys(CITIES), "Custom"]} hint="Times are shown in IST." />
          {city === "Custom" && ["lat", "lon"].map((k) => <Field key={k} label={k === "lat" ? "Latitude" : "Longitude"} min="-180" value={custom[k]} onChange={(v) => setCustom({ ...custom, [k]: v })} />)}
          <Field label="Start date" type="date" value={start} onChange={setStart} />
          <Field label="End date" type="date" value={end} onChange={setEnd} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[1, 3, 6].map((m) => <SmallButton key={m} onClick={() => { setStart(isoIn(0)); setEnd(isoIn(m)); }}>{m} month{m > 1 && "s"}</SmallButton>)}
          <SmallButton onClick={() => { setOccasion("marriage"); setCity("Patna"); setStart(isoIn(0)); setEnd(isoIn(3)); }}>Reset</SmallButton>
        </div>
        <PrimaryButton className="mt-5 w-full" onClick={search} disabled={busy}>{busy ? "Calculating…" : "Find Muhurat"}</PrimaryButton>
        {error && <div className="mt-4"><Note tone="red">{error}</Note></div>}
      </Card>

      {res && (
        <Card className="mt-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Dates checked" value={res.days} />
            <Stat label="Recommended" value={res.out.filter((w) => w.status === "Recommended").length} />
            <Stat label="Conditional" value={res.out.filter((w) => w.status === "Conditional").length} />
          </div>
          {res.rule.missing.length > 0 && <div className="mt-4"><Note tone="amber">Not checked: {res.rule.missing.join(", ")}. So results stay Conditional. Confirm with a pandit.</Note></div>}
          <div className="mt-5">
            <Tabs value={slot} onChange={setSlot} options={[["all", "All day"], ["am", "Morning"], ["noon", "Afternoon"], ["eve", "Evening"]].map(([value, label]) => ({ value, label }))} />
            <Tabs value={sort} onChange={setSort} options={[{ value: "date", label: "Earliest date" }, { value: "score", label: "Highest score" }]} />
          </div>
          <div className="mb-4 flex gap-2">
            <CopyButton text={() => report().join("\n")} />
            <SmallButton onClick={pdf} disabled={!list.length}>Download PDF</SmallButton>
          </div>
          {!list.length && <Note>No suitable window found. Try a longer date range or another time of day.</Note>}
          <div className="grid items-start gap-4 md:grid-cols-2">
            {list.map((w) => (
              <details key={w.info.iso} className="rounded-xl border border-slate-200 p-4">
                <summary className="cursor-pointer">
                  <span className="font-extrabold text-slate-900">{dateText(w.info.iso)}</span>
                  <span className={`ml-2 text-xs font-bold ${w.status === "Recommended" ? "text-emerald-600" : "text-amber-600"}`}>{w.status}, {w.score}/100</span>
                  <span className="mt-1 block text-sm font-semibold text-blue-600">{range(w)} ({w.name})</span>
                </summary>
                <dl className="mt-3 space-y-1 text-sm text-slate-600">
                  {[["Tithi", `${w.p.paksha} ${w.p.tithi}`], ["Nakshatra", `${w.p.nakshatra}, pada ${w.p.pada}`], ["Yoga", w.p.yoga], ["Karana", w.p.karana],
                    ["Sunrise / Sunset", `${clock(w.info.rise, res.tz)} / ${clock(w.info.set, res.tz)}`], ["Moonrise / Moonset", `${clock(w.info.moonrise, res.tz)} / ${clock(w.info.moonset, res.tz)}`],
                    ["Rahu Kaal", range(w.info.rahu)], ["Yamaganda", range(w.info.yama)], ["Gulika", range(w.info.gulika)], ["Abhijit", range(w.info.abhijit)], ["Brahma Muhurat", range(w.info.brahma)],
                    ...w.checks.map(([n, ok]) => [n, ok ? "Pass" : "Fail"]),
                    ...w.info.night.map((c, i) => [`Night Choghadiya ${i + 1}: ${c.name}`, range(c)])].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3"><dt>{k}</dt><dd className="text-right font-bold text-slate-900">{v}</dd></div>
                  ))}
                </dl>
              </details>
            ))}
          </div>
        </Card>
      )}
    </ToolShell>
  );
}