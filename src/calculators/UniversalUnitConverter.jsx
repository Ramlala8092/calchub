import React, { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import ToolShell, { Field, SelectField, Tabs, SmallButton, num, fmt } from "../components/ToolShell";

// Each unit: factor = how many base units in 1 of this unit.
const CATS = {
  length: { label: "Length", base: "m", units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, foot: 0.3048, yard: 0.9144, mile: 1609.344 } },
  weight: { label: "Weight", base: "kg", units: { mg: 0.000001, g: 0.001, kg: 1, quintal: 100, tonne: 1000, ounce: 0.0283495, pound: 0.45359237, tola: 0.0116638 } },
  area: { label: "Area", base: "sq m", units: { "sq cm": 0.0001, "sq m": 1, "sq ft": 0.09290304, "sq yard": 0.83612736, acre: 4046.8564224, hectare: 10000, "sq km": 1000000, "sq mile": 2589988.110336 } },
  speed: { label: "Speed", base: "m/s", units: { "m/s": 1, "km/h": 1 / 3.6, mph: 0.44704, knot: 0.514444, "ft/s": 0.3048 } },
  volume: { label: "Volume", base: "litre", units: { ml: 0.001, litre: 1, "cubic m": 1000, gallon: 3.785411784, "cup (US)": 0.2365882365, "fl oz (US)": 0.0295735296 } },
  time: { label: "Time", base: "second", units: { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, year: 31557600 } },
  data: { label: "Data", base: "byte", units: { bit: 0.125, byte: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 } },
  temperature: { label: "Temperature", units: { "°C": 0, "°F": 0, K: 0 } },
};

function convertTemp(v, a, b) {
  const c = a === "°C" ? v : a === "°F" ? ((v - 32) * 5) / 9 : v - 273.15;
  return b === "°C" ? c : b === "°F" ? (c * 9) / 5 + 32 : c + 273.15;
}

const faqs = [
  { q: "Which units can I convert?", a: "Length, weight, area, speed, volume, time, data size and temperature. Each group has the common metric and imperial units used in India." },
  { q: "How do I convert between Celsius and Fahrenheit?", a: "Multiply Celsius by 9/5 and add 32 to get Fahrenheit. The converter does this for you and also supports Kelvin." },
  { q: "Where can I convert bigha, kattha and biswa?", a: "Use the Indian Land & Unit Converter, which has bigha, kattha, biswa, dismil and other land units that differ from state to state." },
  { q: "How accurate are the results?", a: "Conversions use exact or internationally agreed factors and are shown with up to six significant decimals." },
  { q: "What is a tola?", a: "A tola is a traditional Indian unit for gold and silver. It is about 11.66 grams." },
  { q: "Does the converter work offline?", a: "Yes. All calculations happen in your browser, so nothing is sent anywhere." },
];

export default function UniversalUnitConverter() {
  const [cat, setCat] = useState("length");
  const [value, setValue] = useState("1");
  const keys = Object.keys(CATS[cat].units);
  const [from, setFrom] = useState("m");
  const [to, setTo] = useState("foot");

  const pick = (c) => {
    const k = Object.keys(CATS[c].units);
    setCat(c); setFrom(k[1] ?? k[0]); setTo(k[2] ?? k[0]);
  };

  const result = useMemo(() => {
    const v = num(value);
    if (cat === "temperature") return convertTemp(v, from, to);
    const u = CATS[cat].units;
    return (v * u[from]) / u[to];
  }, [cat, value, from, to]);

  const table = useMemo(() => {
    const v = num(value);
    return keys.map((k) => [k, cat === "temperature" ? convertTemp(v, from, k) : (v * CATS[cat].units[from]) / CATS[cat].units[k]]);
  }, [cat, value, from]); // eslint-disable-line

  const left = (
    <div className="space-y-4">
      <Tabs value={cat} onChange={pick} options={Object.entries(CATS).map(([value, c]) => ({ value, label: c.label }))} />
      <Field label="Value" value={value} onChange={setValue} min="-1000000000000" />
      <SelectField label="From" value={from} onChange={setFrom} options={keys} />
      <div className="flex justify-center"><SmallButton onClick={() => { setFrom(to); setTo(from); }}><ArrowLeftRight size={15} /> Swap units</SmallButton></div>
      <SelectField label="To" value={to} onChange={setTo} options={keys} />
    </div>
  );

  const right = (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold">{CATS[cat].label} Result</h2>
        <div className="mt-6 rounded-xl border border-white/20 bg-white p-6 text-center">
          <p className="text-sm font-bold text-slate-500">{fmt(num(value), 6)} {from} =</p>
          <p className="mt-2 break-words text-4xl font-extrabold tabular-nums text-slate-900">{fmt(result, 6)} <span className="text-xl text-blue-600">{to}</span></p>
        </div>
      </div>
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
        <p className="bg-slate-50 p-3 text-sm font-bold text-slate-800">{fmt(num(value), 6)} {from} in every {CATS[cat].label.toLowerCase()} unit</p>
        {table.map(([k, v]) => (
          <div key={k} className="flex justify-between border-t border-slate-100 p-3 text-sm">
            <span className="text-slate-600">{k}</span>
            <span className="font-bold tabular-nums text-slate-900">{fmt(v, 6)}</span>
          </div>
        ))}
      </div>
    </>
  );

  return (
    <ToolShell
      badge="UNIT CONVERTER TOOL"
      title="Unit Converter"
      subtitle="Convert length, weight, area, speed, volume, time, data and temperature in one place."
      left={left}
      right={right}
      aboutHeading="About Unit Conversion"
      about={[
        { title: "One tool for everyday units", body: "Switch between categories with one tap and see the value in every unit of that category at once, so you rarely need a second conversion." },
        { title: "Metric and imperial", body: "India mostly uses metric units, but feet, inches, miles and pounds still appear in property, travel and online shopping. The converter handles both." },
      ]}
      faqs={faqs}
    />
  );
}
