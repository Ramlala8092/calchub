import React, { useMemo, useState } from "react";
import { Hourglass } from "lucide-react";
import ToolShell, { Field, Stat, ResultHero, BreakdownTable, Note, CsvButton, money, num } from "../components/ToolShell";

const faqs = [
  { q: "How does the EPF corpus grow?", a: "You and your employer contribute every month and the balance earns the EPF interest rate declared each year. This calculator assumes a constant rate and compounds it monthly on your running balance." },
  { q: "Is the whole employer contribution added to EPF?", a: "No. Of the employer's 12%, 8.33% of wages (up to a ₹15,000 wage ceiling) goes to the pension scheme (EPS). The rest goes to your EPF account. This tool applies that split." },
  { q: "What is the NPS lump sum and annuity rule?", a: "At retirement you can withdraw up to 60% of the NPS corpus tax-free and must use at least 40% to buy an annuity that pays a monthly pension. Rules can change, so check PFRDA's latest guidelines." },
  { q: "What return should I assume for NPS?", a: "Returns depend on your equity and debt mix. Long-term balanced mixes have often returned around 9–11%, but nothing is guaranteed. Try a lower figure to see a conservative case." },
  { q: "Is the result in today's money?", a: "No. The figures are future rupee values. Because of inflation, a large future number buys less than the same number today." },
  { q: "Does this include EPS pension?", a: "No. This tool covers the EPF balance and NPS only. EPS pension is a separate monthly benefit paid by EPFO." },
];

export default function EpfNpsCalculator() {
  const [age, setAge] = useState("30");
  const [retire, setRetire] = useState("60");
  const [basic, setBasic] = useState("40000");
  const [growth, setGrowth] = useState("6");
  const [epfNow, setEpfNow] = useState("0");
  const [epfRate, setEpfRate] = useState("8.25");
  const [npsSelf, setNpsSelf] = useState("5000");
  const [npsEmp, setNpsEmp] = useState("0");
  const [npsNow, setNpsNow] = useState("0");
  const [npsRate, setNpsRate] = useState("10");
  const [annuityPct, setAnnuityPct] = useState("40");
  const [annuityRate, setAnnuityRate] = useState("6");

  const r = useMemo(() => {
    const years = Math.round(num(retire) - num(age));
    if (years <= 0 || years > 50 || num(basic) <= 0) return null;
    let epf = num(epfNow), nps = num(npsNow), salary = num(basic), selfNps = num(npsSelf), empNps = num(npsEmp);
    let invEpf = num(epfNow), invNps = num(npsNow);
    const er = num(epfRate) / 1200, nr = num(npsRate) / 1200;
    for (let y = 0; y < years; y++) {
      const emp = salary * 0.12;
      const eps = 0.0833 * Math.min(salary, 15000);
      const epfMonthly = emp + (emp - eps);
      for (let m = 0; m < 12; m++) {
        epf = (epf + epfMonthly) * (1 + er);
        nps = (nps + selfNps + empNps) * (1 + nr);
      }
      invEpf += epfMonthly * 12;
      invNps += (selfNps + empNps) * 12;
      salary *= 1 + num(growth) / 100;
      selfNps *= 1 + num(growth) / 100;
      empNps *= 1 + num(growth) / 100;
    }
    const ap = Math.min(Math.max(num(annuityPct), 40), 100) / 100;
    const annuity = nps * ap;
    const lump = nps - annuity;
    const pension = (annuity * num(annuityRate)) / 1200;
    return { years, epf, nps, total: epf + nps, invEpf, invNps, annuity, lump, pension };
  }, [age, retire, basic, growth, epfNow, epfRate, npsSelf, npsEmp, npsNow, npsRate, annuityPct, annuityRate]);

  const left = (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Current age" value={age} onChange={setAge} suffix="Years" />
        <Field label="Retirement age" value={retire} onChange={setRetire} suffix="Years" />
      </div>
      <p className="pt-1 text-sm font-extrabold text-slate-900">EPF</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Basic + DA per month (₹)" value={basic} onChange={setBasic} suffix="INR" />
        <Field label="Yearly salary growth" value={growth} onChange={setGrowth} suffix="%" />
        <Field label="Current EPF balance (₹)" value={epfNow} onChange={setEpfNow} suffix="INR" />
        <Field label="EPF interest rate" value={epfRate} onChange={setEpfRate} suffix="%" />
      </div>
      <p className="pt-1 text-sm font-extrabold text-slate-900">NPS</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your NPS per month (₹)" value={npsSelf} onChange={setNpsSelf} suffix="INR" />
        <Field label="Employer NPS per month (₹)" value={npsEmp} onChange={setNpsEmp} suffix="INR" />
        <Field label="Current NPS balance (₹)" value={npsNow} onChange={setNpsNow} suffix="INR" />
        <Field label="Expected NPS return" value={npsRate} onChange={setNpsRate} suffix="%" />
        <Field label="Corpus used for annuity" value={annuityPct} onChange={setAnnuityPct} suffix="%" hint="Minimum 40%." />
        <Field label="Annuity rate" value={annuityRate} onChange={setAnnuityRate} suffix="%" />
      </div>
    </div>
  );

  const right = (
    <>
      <ResultHero title="Retirement Corpus" icon={Hourglass} badge={r ? "● Calculated" : "● Live Preview"} label="EPF + NPS at retirement" value={r ? money(r.total) : "—"} sub={r ? `after ${r.years} years of saving` : "Enter your age and salary"} />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Stat label="EPF corpus" value={r ? money(r.epf) : "—"} />
        <Stat label="NPS corpus" value={r ? money(r.nps) : "—"} />
        <Stat label="NPS tax-free lump sum" value={r ? money(r.lump) : "—"} />
        <Stat label="Monthly pension (NPS)" value={r ? money(r.pension) : "—"} />
      </div>
      <BreakdownTable rows={r ? [["EPF you and employer add", money(r.invEpf)], ["NPS you and employer add", money(r.invNps)], ["Growth on investments", money(r.total - r.invEpf - r.invNps)], ["Annuity purchase amount", money(r.annuity)], ["Total corpus", money(r.total), true]] : []} />
      <div className="mt-4"><Note>Figures are in future rupees and are estimates. Actual EPF rates and NPS returns will vary.</Note></div>
      {r && <div className="mt-5"><CsvButton filename="calchub-epf-nps.csv" rows={[["Item", "Value (INR)"], ["EPF corpus", r.epf.toFixed(0)], ["NPS corpus", r.nps.toFixed(0)], ["Total", r.total.toFixed(0)], ["NPS lump sum", r.lump.toFixed(0)], ["Monthly pension", r.pension.toFixed(0)]]} /></div>}
    </>
  );

  return (
    <ToolShell
      badge="EPF & NPS RETIREMENT CALCULATOR TOOL"
      title="EPF & NPS Retirement Calculator"
      subtitle="Estimate the retirement corpus you can build from your provident fund and National Pension System."
      left={left}
      right={right}
      aboutHeading="About EPF and NPS Planning"
      about={[
        { title: "Two pillars of retirement saving", body: "EPF gives steady, government-declared returns. NPS can earn more through equity but is market-linked, and part of it must become a pension. Using both gives you stability and growth." },
        { title: "Start early", body: "Because both grow by compounding, every extra year of saving adds more than the year before. Try a lower retirement age or higher NPS contribution to see the effect." },
      ]}
      faqs={faqs}
    />
  );
}
