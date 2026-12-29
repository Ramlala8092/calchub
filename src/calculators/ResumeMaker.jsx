// import React, { useEffect, useState } from "react";
// import { Download, Printer, Sparkles, Trash2, ArrowUp, ArrowDown, Plus } from "lucide-react";
// import { Document, Packer, Paragraph, HeadingLevel, TextRun } from "docx";
// import ToolShell, { Card, TextField, SelectField, Tabs, PrimaryButton, SmallButton, Note, downloadBlob } from "../components/ToolShell";

// const list = (s) => s.split(",").map((x) => x.trim()).filter(Boolean);
// // [department fields, roles]; role-specific fields follow "|"
// const DEPTS = {
//   "IT & Software": ["Programming Languages, Databases, Development Tools, Cloud, Git/GitHub, Coding Platforms, Open Source",
//     { "Frontend Developer": "React/Angular, HTML/CSS, JavaScript/TypeScript, Redux, Responsive Design, API Integration", "Backend Developer": "Node.js/Express, Java/Python, REST APIs, Authentication, Database Design, Server Architecture", "Full Stack Developer": "Frontend Stack, Backend Stack, REST APIs, Deployment", "React Developer": "React, Redux, TypeScript, API Integration", "Angular Developer": "Angular, TypeScript, RxJS", "Node.js Developer": "Node.js, Express, Authentication", "Software Engineer": "DSA, System Design", "Java Developer": "Core Java, Spring Boot", "Python Developer": "Python Frameworks, APIs", "Data Analyst": "SQL, Excel, Python, Power BI/Tableau, Data Visualization, Statistics", "Data Scientist": "Machine Learning, Statistics, ML Libraries", "QA Tester": "Manual Testing, Automation Tools", "DevOps Engineer": "CI/CD, Docker/Kubernetes, Monitoring", "UI/UX Designer": "Figma, Wireframing, Prototyping, Portfolio", "Cybersecurity Analyst": "Security Tools, Network Security", "Mobile App Developer": "Android/iOS, Flutter/React Native" }],
//   "Engineering": ["Specialization, Engineering Software, Industrial Training, Site Experience, Equipment Knowledge, Safety Knowledge",
//     { "Civil Engineer": "AutoCAD, Site Execution, Estimation/BOQ", "Mechanical Engineer": "SolidWorks, AutoCAD, Manufacturing", "Electrical Engineer": "Power Systems, MATLAB", "Electronics Engineer": "PCB, Embedded Systems", "Chemical Engineer": "Process Design", "Automobile Engineer": "Vehicle Systems", "Industrial Engineer": "Lean/Six Sigma", "Production Engineer": "Production Planning", "Quality Engineer": "QA/QC Standards", "Structural Engineer": "Structural Analysis Software" }],
//   "Marketing": ["Tools (GA4, Ahrefs, Canva...), Campaign Objective, Campaign Budget (optional), Real Campaign Results, Portfolio Links",
//     { "Digital Marketing Executive": "SEO, Social Media, Email, Lead Generation", "SEO Specialist": "Keyword Research, Organic Traffic Growth, Rankings", "Social Media Manager": "Platforms, Engagement Rate", "Google Ads Specialist": "Ad Budget, CPC, CTR, Conversions, ROAS", "Performance Marketing Executive": "Google/Meta Ads, ROAS, Conversion Rate", "Content Marketing Manager": "Content Strategy", "Email Marketing Specialist": "Email Platforms, Open Rate", "Brand Manager": "Brand Management", "Marketing Analyst": "Market Research, Analytics", "Marketing Manager": "Team and Budget Handled, Leads" }],
//   "Banking & Finance": ["Financial Qualifications, Advanced Excel, Tally/SAP, Financial Reporting, Relevant Projects",
//     { "Accountant": "GST, Income Tax, Bookkeeping", "Financial Analyst": "Budgeting, Financial Analysis", "Banking Executive": "Banking Operations", "Investment Analyst": "Portfolio Management", "Auditor": "Audit Experience", "Tax Consultant": "GST, Income Tax", "Loan Officer": "Loan Processing", "Credit Analyst": "Risk Management", "Finance Manager": "Budget Handled, Team", "Financial Advisor": "Client Portfolio" }],
//   "Medical & Healthcare": ["Medical Qualification, University, Registration Council and Number (only if you have one), Clinical/Hospital Experience, Patient Care, Continuing Education",
//     { "Doctor": "Specialization, Residency, Research", "General Physician": "Clinical Skills, Residency", "Staff Nurse": "Nursing Qualification, Wards, Clinical Skills", "Pharmacist": "Dispensing, Drug Knowledge", "Medical Lab Technician": "Lab Skills, Equipment", "Physiotherapist": "Therapy Techniques", "Dentist": "Dental Procedures", "Radiology Technician": "Imaging Equipment", "Healthcare Administrator": "Hospital Operations", "Medical Representative": "Territory, Sales Targets" }],
//   "Teaching & Education": ["Teaching Subject, B.Ed/M.Ed, CTET/STET/TET (if any), Classes Taught, Board Experience, Teaching Methodology, Online Tools, Student Results",
//     Object.fromEntries(["Primary Teacher", "Secondary Teacher", "PGT Teacher", "TGT Teacher", "Mathematics Teacher", "Science Teacher", "English Teacher", "College Lecturer", "Professor", "Online Tutor", "Academic Coordinator", "Education Administrator"].map((r) => [r, /Lecturer|Professor/.test(r) ? "Research Publications" : /Coordinator|Admin/.test(r) ? "Staff Coordination" : "Classroom Management, Lesson Planning, Assessment"]))],
//   "Sales & Business Development": ["B2B/B2C Experience, CRM Software, Revenue Generated, Target Achievement %, Conversion Rate, Sales Achievements",
//     Object.fromEntries(["Sales Executive", "Sales Manager", "Business Development Executive", "Business Development Manager", "Account Executive", "Relationship Manager", "Inside Sales Executive", "Field Sales Executive", "Territory Sales Manager", "Key Account Manager"].map((r) => [r, /Manager/.test(r) ? "Team/Territory, Client Retention, Key Clients" : "Lead Generation, Client Acquisition, Negotiation"]))],
//   "Human Resources": ["HRMS/ATS Software, HR Policies, Labour Law Knowledge, Employees Managed, HR Achievements",
//     { "HR Executive": "Onboarding, HR Operations", "HR Generalist": "HR Operations, Engagement", "HR Manager": "Performance Management, Team", "Talent Acquisition Specialist": "Hiring Metrics, Sourcing", "Recruiter": "Recruitment Experience, Sourcing", "HR Business Partner": "Business Partnering", "Payroll Executive": "Payroll Management", "Training and Development Specialist": "Training Programs", "Employee Relations Executive": "Grievance Handling" }],
//   "Management & Administration": ["MS Office, ERP Software, Reporting, Team Size, Process Improvements, Leadership Achievements",
//     Object.fromEntries(["Operations Manager", "Administrative Executive", "Office Manager", "Project Manager", "Business Operations Analyst", "Operations Executive", "General Manager", "Program Coordinator", "Management Trainee"].map((r) => [r, /Project|Program/.test(r) ? "Projects Managed, Budget" : "Operations, Vendor Management"]))],
//   "Architecture & Design": ["Design Specialization, Design Software, Portfolio, Case Studies, Client Projects, Creative Achievements",
//     { "Architect": "AutoCAD, Revit, SketchUp", "Interior Designer": "AutoCAD, SketchUp, Space Planning", "Graphic Designer": "Photoshop, Illustrator, InDesign", "UI/UX Designer": "Figma, Wireframing, Prototyping", "Product Designer": "Figma, User Research", "Fashion Designer": "Collections, Textiles", "3D Designer": "Blender, 3D Modeling", "Motion Graphics Designer": "After Effects", "CAD Designer": "CAD Tools", "Visual Designer": "Visual Systems" }],
// };
// const GROUPS = {
//   Education: "Degree, Specialization, Institution, Years, CGPA/Percentage",
//   Experience: "Company, Job Title, Start - End, Responsibilities, Achievements",
//   Internship: "Organization, Role, Duration, Work Done",
//   Projects: "Project Name, Description, Your Role, Technologies, Results, URL",
//   Certifications: "Name, Issuer, Date, Credential URL",
// };
// const PERSONAL = "Full Name*, Email*, Phone*, City, State, Country, LinkedIn URL, Portfolio URL, GitHub URL";
// const EXTRA = "Career Objective, Years of Experience, Technical Skills, Soft Skills, Languages Known, Awards, Volunteer Work";
// const TEMPLATES = {
//   "Minimal ATS": { fontFamily: "Arial", h: "#000" },
//   "Classic": { fontFamily: "'Times New Roman'", h: "#000" },
//   "Modern": { fontFamily: "Calibri, Arial", h: "#1d4ed8" },
//   "Executive": { fontFamily: "Georgia", h: "#1e293b" },
//   "Technical": { fontFamily: "Verdana", h: "#065f46" },
// };
// const LEVELS = ["Fresher", "Student", "Internship", "Entry Level", "Experienced", "Senior Level", "Career Change"];
// const KEY = "calchub-resume-v1";
// const START = { dept: "IT & Software", role: "Frontend Developer", level: "Fresher", lang: "English", info: {}, groups: {}, jd: "", sections: [], template: "Minimal ATS", size: "11" };
// const STOP = new Set("and the for with you are our will have has this that from your who job work team role years experience required ability skills good strong looking candidate".split(" "));

// function load() { try { return { ...START, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return START; } }

// function atsCheck(d, text) {
//   const words = [...new Set((d.jd.toLowerCase().match(/[a-z][a-z0-9+#.]*[a-z0-9+#]/g) || []).filter((w) => w.length > 2 && !STOP.has(w)))].slice(0, 40);
//   const t = text.toLowerCase();
//   const missing = words.filter((w) => !t.includes(w));
//   const match = words.length ? Math.round(((words.length - missing.length) / words.length) * 100) : null;
//   const heads = d.sections.map((s) => s.h.toLowerCase()).join(" ");
//   const checks = [["Summary section", /summary|सारांश/.test(heads)], ["Skills section", /skill|कौशल/.test(heads)], ["Education section", /education|शिक्षा/.test(heads)], ["Email and phone", d.info["Email*"] && d.info["Phone*"]], ["Bullet points", /^- /m.test(text)], ["Job title present", t.includes(d.role.toLowerCase())]];
//   const format = (checks.filter((c) => c[1]).length / checks.length) * 100;
//   return { score: Math.round(match === null ? format : match * 0.6 + format * 0.4), match, missing: missing.slice(0, 15), fails: checks.filter((c) => !c[1]).map((c) => c[0]) };
// }

// export default function ResumeMaker() {
//   const [d, setD] = useState(load);
//   const [tab, setTab] = useState("role");
//   const [busy, setBusy] = useState("");
//   const [error, setError] = useState("");
//   const set = (patch) => setD((p) => ({ ...p, ...patch }));
//   useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage full */ } }, [d]);

//   const [common, roles] = DEPTS[d.dept] || DEPTS[START.dept];
//   const specific = list(`${roles[d.role] || ""}, ${common}`);
//   const fresher = ["Fresher", "Student", "Internship"].includes(d.level);
//   const groups = Object.keys(GROUPS).filter((g) => !(fresher && g === "Experience"));
//   const name = d.info["Full Name*"] || "Your Name";
//   const contact = ["Email*", "Phone*", "City", "State", "Country", "LinkedIn URL", "Portfolio URL", "GitHub URL"].map((k) => d.info[k]).filter(Boolean).join(" | ");
//   const text = [d.role, ...d.sections.map((s) => `${s.h}\n${s.body}`)].join("\n");
//   const ats = atsCheck(d, text);

//   const inputs = (fields) => (
//     <div className="grid gap-4 sm:grid-cols-2">
//       {fields.map((f) => <TextField key={f} label={f} value={d.info[f] || ""} onChange={(v) => set({ info: { ...d.info, [f]: v } })} />)}
//     </div>
//   );
//   const setGroup = (g, rows) => set({ groups: { ...d.groups, [g]: rows } });
//   const setSections = (sections) => set({ sections });
//   const editSection = (i, patch) => setD((p) => ({ ...p, sections: p.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
//   const move = (i, by) => { const a = [...d.sections]; if (!a[i + by]) return; [a[i], a[i + by]] = [a[i + by], a[i]]; setSections(a); };

//   async function callAI(payload) {
//     const res = await fetch("/api/resume", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
//     const json = await res.json().catch(() => ({}));
//     if (!res.ok) throw new Error(json.error || "AI server not reachable. Check the /api/resume setup.");
//     return json;
//   }
//   async function run(label, job) {
//     if (busy) return;
//     setBusy(label); setError("");
//     try { await job(); } catch (e) { setError(e.message); }
//     setBusy("");
//   }
//   const generate = () => {
//     const i = d.info;
//     if (!i["Full Name*"]?.trim() || !/^\S+@\S+\.\S+$/.test(i["Email*"] || "") || !/^[+\d][\d\s-]{8,}$/.test(i["Phone*"] || "")) return setError("Enter your name, a valid email and a valid phone number in the Details tab.");
//     const bad = Object.keys(i).find((k) => k.endsWith("URL") && i[k] && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+\S*$/.test(i[k]));
//     if (bad) return setError(`${bad} is not a valid link.`);
//     if (d.sections.length && !window.confirm("Replace the current resume, including your edits?")) return;
//     run("generate", async () => {
//       // Only fields relevant to this role are sent; contact details stay in the browser
//       const details = Object.fromEntries([...specific, ...list(EXTRA)].filter((k) => i[k]).map((k) => [k, i[k]]));
//       const entries = Object.fromEntries(groups.map((g) => [g, d.groups[g] || []]));
//       const out = await callAI({ mode: "generate", role: d.role, level: d.level, lang: d.lang, jd: d.jd, data: { ...details, ...entries } });
//       setSections(out.sections); setTab("resume");
//     });
//   };
//   const improve = (i) => run(`s${i}`, async () => {
//     const s = d.sections[i];
//     const out = await callAI({ mode: "rewrite", role: d.role, lang: d.lang, jd: d.jd, data: s });
//     editSection(i, { body: out.sections[0].body });
//   });

//   const docx = () => run("docx", async () => {
//     const children = [new Paragraph({ text: name, heading: HeadingLevel.TITLE }), new Paragraph(d.role), new Paragraph(contact)];
//     d.sections.forEach((s) => {
//       children.push(new Paragraph({ text: s.h, heading: HeadingLevel.HEADING_2 }));
//       s.body.split("\n").filter(Boolean).forEach((l) => children.push(l.startsWith("- ") ? new Paragraph({ text: l.slice(2), bullet: { level: 0 } }) : new Paragraph({ children: [new TextRun(l)] })));
//     });
//     const file = new Document({ styles: { default: { document: { run: { font: "Arial", size: Number(d.size) * 2 } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838 } } }, children }] });
//     downloadBlob(await Packer.toBlob(file), `${name}-resume.docx`);
//   });

//   const theme = TEMPLATES[d.template];

//   return (
//     <ToolShell full badge="AI Career Tool" title="AI Resume Maker" subtitle="Build an ATS-friendly resume for your job role. Your progress is saved on this device.">
//       <style>{`@media print { body * { visibility: hidden; } #resume, #resume * { visibility: visible; } #resume { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none; border: 0; padding: 0; } @page { size: A4; margin: 16mm; } }`}</style>
//       <Tabs value={tab} onChange={setTab} options={[["role", "1. Job role"], ["details", "2. Details"], ["history", "3. Education & work"], ["jd", "4. Job description"], ["resume", "5. Resume"]].map(([value, label]) => ({ value, label }))} />
//       {error && <div className="mb-4"><Note tone="red">{error}</Note></div>}

//       {tab === "role" && <Card><div className="grid gap-4 sm:grid-cols-2">
//         <SelectField label="Department" value={d.dept} options={Object.keys(DEPTS)} onChange={(v) => set({ dept: v, role: Object.keys(DEPTS[v][1])[0] })} />
//         <SelectField label="Job role" value={d.role} options={Object.keys(roles)} onChange={(v) => set({ role: v })} />
//         <SelectField label="Career level" value={d.level} options={LEVELS} onChange={(v) => set({ level: v })} />
//         <SelectField label="Resume language" value={d.lang} options={["English", "Hindi"]} onChange={(v) => set({ lang: v })} />
//       </div></Card>}

//       {tab === "details" && <div className="space-y-5">
//         <Card><h2 className="mb-4 font-bold">Personal information (* required)</h2>{inputs(list(PERSONAL))}</Card>
//         <Card><h2 className="mb-4 font-bold">{d.role} details (fill what applies)</h2>{inputs([...specific, ...list(EXTRA)])}</Card>
//       </div>}

//       {tab === "history" && <div className="space-y-5">{groups.map((g) => {
//         const rows = d.groups[g] || [];
//         return <Card key={g}><h2 className="mb-4 font-bold">{g}</h2>
//           {rows.map((row, i) => <div key={i} className="mb-5 grid gap-3 sm:grid-cols-2">
//             {list(GROUPS[g]).map((f) => <TextField key={f} label={f} value={row[f] || ""} onChange={(v) => setGroup(g, rows.map((r, j) => (j === i ? { ...r, [f]: v } : r)))} />)}
//             <SmallButton onClick={() => window.confirm("Delete this entry?") && setGroup(g, rows.filter((_, j) => j !== i))}><Trash2 size={14} /> Remove</SmallButton>
//           </div>)}
//           <SmallButton onClick={() => setGroup(g, [...rows, {}])}><Plus size={14} /> Add {g}</SmallButton>
//         </Card>;
//       })}</div>}

//       {tab === "jd" && <Card>
//         <TextField label="Target job description (optional)" rows={10} value={d.jd} onChange={(v) => set({ jd: v.slice(0, 5000) })} />
//         <PrimaryButton className="mt-4" disabled={!!busy} onClick={generate}><Sparkles size={16} /> {busy === "generate" ? "Generating..." : "Generate resume"}</PrimaryButton>
//       </Card>}

//       {tab === "resume" && (!d.sections.length ? <Note>Fill in your details, then generate the resume from tab 4.</Note> :
//         <div className="grid items-start gap-6 lg:grid-cols-2">
//           <Card>
//             <div className="mb-4 grid grid-cols-2 gap-3">
//               <SelectField label="Template" value={d.template} options={Object.keys(TEMPLATES)} onChange={(v) => set({ template: v })} />
//               <SelectField label="Font size" value={d.size} options={["10", "11", "12"]} onChange={(v) => set({ size: v })} />
//             </div>
//             {d.sections.map((s, i) => <div key={i} className="mb-5 space-y-2">
//               <TextField label="Heading" value={s.h} onChange={(v) => editSection(i, { h: v })} />
//               <TextField label="Content (start a bullet with '- ')" rows={5} value={s.body} onChange={(v) => editSection(i, { body: v })} />
//               <div className="flex flex-wrap gap-2">
//                 <SmallButton disabled={!!busy} onClick={() => improve(i)}><Sparkles size={14} /> {busy === `s${i}` ? "Working..." : "Improve with AI"}</SmallButton>
//                 <SmallButton title="Move up" onClick={() => move(i, -1)}><ArrowUp size={14} /></SmallButton>
//                 <SmallButton title="Move down" onClick={() => move(i, 1)}><ArrowDown size={14} /></SmallButton>
//                 <SmallButton title="Delete section" onClick={() => window.confirm("Delete this section?") && setSections(d.sections.filter((_, j) => j !== i))}><Trash2 size={14} /></SmallButton>
//               </div>
//             </div>)}
//             <SmallButton onClick={() => setSections([...d.sections, { h: "New Section", body: "" }])}><Plus size={14} /> Add section</SmallButton>
//           </Card>
//           <div className="space-y-4">
//             <Note><b>Estimated ATS compatibility: {ats.score}/100</b> (not a score from real ATS software)<br />
//               {ats.match === null ? "Add a job description to see keyword match." : `Keyword match: ${ats.match}%. Missing: ${ats.missing.join(", ") || "none"}. Add only the ones that are true for you.`}
//               {ats.fails.length > 0 && <><br />Fix: {ats.fails.join(", ")}</>}
//             </Note>
//             <div className="flex gap-3">
//               <PrimaryButton onClick={() => window.print()}><Printer size={16} /> Save as PDF</PrimaryButton>
//               <PrimaryButton disabled={!!busy} onClick={docx}><Download size={16} /> DOCX</PrimaryButton>
//             </div>
//             <div id="resume" className="break-words rounded-xl border border-slate-200 p-6 shadow-soft" style={{ background: "#fff", color: "#000", fontFamily: theme.fontFamily, fontSize: `${d.size}pt` }}>
//               <h1 style={{ fontSize: "2em", fontWeight: 700, color: theme.h }}>{name}</h1>
//               <p>{d.role}</p><p>{contact}</p>
//               {d.sections.map((s, i) => <section key={i} style={{ marginTop: "1em" }}>
//                 <h2 style={{ fontWeight: 700, color: theme.h, borderBottom: `1px solid ${theme.h}` }}>{s.h}</h2>
//                 {s.body.split("\n").filter(Boolean).map((l, j) => l.startsWith("- ") ? <li key={j} style={{ marginLeft: "1.2em" }}>{l.slice(2)}</li> : <p key={j}>{l}</p>)}
//               </section>)}
//             </div>
//           </div>
//         </div>)}
//     </ToolShell>
//   );
// }



import React, { useEffect, useState } from "react";
import { Download, Printer, Sparkles, Trash2, ArrowUp, ArrowDown, Plus } from "lucide-react";
import { Document, Packer, Paragraph, HeadingLevel, TextRun } from "docx";
import ToolShell, { Card, TextField, SelectField, Tabs, PrimaryButton, SmallButton, Note, downloadBlob } from "../components/ToolShell";

const list = (s) => s.split(",").map((x) => x.trim()).filter(Boolean);
// [department fields, roles]; role-specific fields follow "|"
const DEPTS = {
  "IT & Software": ["Programming Languages, Databases, Development Tools, Cloud, Git/GitHub, Coding Platforms, Open Source",
    { "Frontend Developer": "React/Angular, HTML/CSS, JavaScript/TypeScript, Redux, Responsive Design, API Integration", "Backend Developer": "Node.js/Express, Java/Python, REST APIs, Authentication, Database Design, Server Architecture", "Full Stack Developer": "Frontend Stack, Backend Stack, REST APIs, Deployment", "React Developer": "React, Redux, TypeScript, API Integration", "Angular Developer": "Angular, TypeScript, RxJS", "Node.js Developer": "Node.js, Express, Authentication", "Software Engineer": "DSA, System Design", "Java Developer": "Core Java, Spring Boot", "Python Developer": "Python Frameworks, APIs", "Data Analyst": "SQL, Excel, Python, Power BI/Tableau, Data Visualization, Statistics", "Data Scientist": "Machine Learning, Statistics, ML Libraries", "QA Tester": "Manual Testing, Automation Tools", "DevOps Engineer": "CI/CD, Docker/Kubernetes, Monitoring", "UI/UX Designer": "Figma, Wireframing, Prototyping, Portfolio", "Cybersecurity Analyst": "Security Tools, Network Security", "Mobile App Developer": "Android/iOS, Flutter/React Native" }],
  "Engineering": ["Specialization, Engineering Software, Industrial Training, Site Experience, Equipment Knowledge, Safety Knowledge",
    { "Civil Engineer": "AutoCAD, Site Execution, Estimation/BOQ", "Mechanical Engineer": "SolidWorks, AutoCAD, Manufacturing", "Electrical Engineer": "Power Systems, MATLAB", "Electronics Engineer": "PCB, Embedded Systems", "Chemical Engineer": "Process Design", "Automobile Engineer": "Vehicle Systems", "Industrial Engineer": "Lean/Six Sigma", "Production Engineer": "Production Planning", "Quality Engineer": "QA/QC Standards", "Structural Engineer": "Structural Analysis Software" }],
  "Marketing": ["Tools (GA4, Ahrefs, Canva...), Campaign Objective, Campaign Budget (optional), Real Campaign Results, Portfolio Links",
    { "Digital Marketing Executive": "SEO, Social Media, Email, Lead Generation", "SEO Specialist": "Keyword Research, Organic Traffic Growth, Rankings", "Social Media Manager": "Platforms, Engagement Rate", "Google Ads Specialist": "Ad Budget, CPC, CTR, Conversions, ROAS", "Performance Marketing Executive": "Google/Meta Ads, ROAS, Conversion Rate", "Content Marketing Manager": "Content Strategy", "Email Marketing Specialist": "Email Platforms, Open Rate", "Brand Manager": "Brand Management", "Marketing Analyst": "Market Research, Analytics", "Marketing Manager": "Team and Budget Handled, Leads" }],
  "Banking & Finance": ["Financial Qualifications, Advanced Excel, Tally/SAP, Financial Reporting, Relevant Projects",
    { "Accountant": "GST, Income Tax, Bookkeeping", "Financial Analyst": "Budgeting, Financial Analysis", "Banking Executive": "Banking Operations", "Investment Analyst": "Portfolio Management", "Auditor": "Audit Experience", "Tax Consultant": "GST, Income Tax", "Loan Officer": "Loan Processing", "Credit Analyst": "Risk Management", "Finance Manager": "Budget Handled, Team", "Financial Advisor": "Client Portfolio" }],
  "Medical & Healthcare": ["Medical Qualification, University, Registration Council and Number (only if you have one), Clinical/Hospital Experience, Patient Care, Continuing Education",
    { "Doctor": "Specialization, Residency, Research", "General Physician": "Clinical Skills, Residency", "Staff Nurse": "Nursing Qualification, Wards, Clinical Skills", "Pharmacist": "Dispensing, Drug Knowledge", "Medical Lab Technician": "Lab Skills, Equipment", "Physiotherapist": "Therapy Techniques", "Dentist": "Dental Procedures", "Radiology Technician": "Imaging Equipment", "Healthcare Administrator": "Hospital Operations", "Medical Representative": "Territory, Sales Targets" }],
  "Teaching & Education": ["Teaching Subject, B.Ed/M.Ed, CTET/STET/TET (if any), Classes Taught, Board Experience, Teaching Methodology, Online Tools, Student Results",
    Object.fromEntries(["Primary Teacher", "Secondary Teacher", "PGT Teacher", "TGT Teacher", "Mathematics Teacher", "Science Teacher", "English Teacher", "College Lecturer", "Professor", "Online Tutor", "Academic Coordinator", "Education Administrator"].map((r) => [r, /Lecturer|Professor/.test(r) ? "Research Publications" : /Coordinator|Admin/.test(r) ? "Staff Coordination" : "Classroom Management, Lesson Planning, Assessment"]))],
  "Sales & Business Development": ["B2B/B2C Experience, CRM Software, Revenue Generated, Target Achievement %, Conversion Rate, Sales Achievements",
    Object.fromEntries(["Sales Executive", "Sales Manager", "Business Development Executive", "Business Development Manager", "Account Executive", "Relationship Manager", "Inside Sales Executive", "Field Sales Executive", "Territory Sales Manager", "Key Account Manager"].map((r) => [r, /Manager/.test(r) ? "Team/Territory, Client Retention, Key Clients" : "Lead Generation, Client Acquisition, Negotiation"]))],
  "Human Resources": ["HRMS/ATS Software, HR Policies, Labour Law Knowledge, Employees Managed, HR Achievements",
    { "HR Executive": "Onboarding, HR Operations", "HR Generalist": "HR Operations, Engagement", "HR Manager": "Performance Management, Team", "Talent Acquisition Specialist": "Hiring Metrics, Sourcing", "Recruiter": "Recruitment Experience, Sourcing", "HR Business Partner": "Business Partnering", "Payroll Executive": "Payroll Management", "Training and Development Specialist": "Training Programs", "Employee Relations Executive": "Grievance Handling" }],
  "Management & Administration": ["MS Office, ERP Software, Reporting, Team Size, Process Improvements, Leadership Achievements",
    Object.fromEntries(["Operations Manager", "Administrative Executive", "Office Manager", "Project Manager", "Business Operations Analyst", "Operations Executive", "General Manager", "Program Coordinator", "Management Trainee"].map((r) => [r, /Project|Program/.test(r) ? "Projects Managed, Budget" : "Operations, Vendor Management"]))],
  "Architecture & Design": ["Design Specialization, Design Software, Portfolio, Case Studies, Client Projects, Creative Achievements",
    { "Architect": "AutoCAD, Revit, SketchUp", "Interior Designer": "AutoCAD, SketchUp, Space Planning", "Graphic Designer": "Photoshop, Illustrator, InDesign", "UI/UX Designer": "Figma, Wireframing, Prototyping", "Product Designer": "Figma, User Research", "Fashion Designer": "Collections, Textiles", "3D Designer": "Blender, 3D Modeling", "Motion Graphics Designer": "After Effects", "CAD Designer": "CAD Tools", "Visual Designer": "Visual Systems" }],
};
const GROUPS = {
  Education: "Degree, Specialization, Institution, Years, CGPA/Percentage",
  Experience: "Company, Job Title, Start - End, Responsibilities, Achievements",
  Internship: "Organization, Role, Duration, Work Done",
  Projects: "Project Name, Description, Your Role, Technologies, Results, URL",
  Certifications: "Name, Issuer, Date, Credential URL",
};
const PERSONAL = "Full Name*, Email*, Phone*, City, State, Country, LinkedIn URL, Portfolio URL, GitHub URL";
const EXTRA = "Career Objective, Years of Experience, Technical Skills, Soft Skills, Languages Known, Awards, Volunteer Work";
const TEMPLATES = {
  "Minimal ATS": { fontFamily: "Arial", h: "#000" },
  "Classic": { fontFamily: "'Times New Roman'", h: "#000" },
  "Modern": { fontFamily: "Calibri, Arial", h: "#1d4ed8" },
  "Executive": { fontFamily: "Georgia", h: "#1e293b" },
  "Technical": { fontFamily: "Verdana", h: "#065f46" },
};
const LEVELS = ["Fresher", "Student", "Internship", "Entry Level", "Experienced", "Senior Level", "Career Change"];
const KEY = "calchub-resume-v1";
const START = { dept: "IT & Software", role: "Frontend Developer", level: "Fresher", lang: "English", info: {}, groups: {}, jd: "", sections: [], template: "Minimal ATS", size: "11" };
const STOP = new Set("and the for with you are our will have has this that from your who job work team role years experience required ability skills good strong looking candidate".split(" "));

function load() { try { return { ...START, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return START; } }

function atsCheck(d, text) {
  const words = [...new Set((d.jd.toLowerCase().match(/[a-z][a-z0-9+#.]*[a-z0-9+#]/g) || []).filter((w) => w.length > 2 && !STOP.has(w)))].slice(0, 40);
  const t = text.toLowerCase();
  const missing = words.filter((w) => !t.includes(w));
  const match = words.length ? Math.round(((words.length - missing.length) / words.length) * 100) : null;
  const heads = d.sections.map((s) => s.h.toLowerCase()).join(" ");
  const checks = [["Summary section", /summary|सारांश/.test(heads)], ["Skills section", /skill|कौशल/.test(heads)], ["Education section", /education|शिक्षा/.test(heads)], ["Email and phone", d.info["Email*"] && d.info["Phone*"]], ["Bullet points", /^- /m.test(text)], ["Job title present", t.includes(d.role.toLowerCase())]];
  const format = (checks.filter((c) => c[1]).length / checks.length) * 100;
  return { score: Math.round(match === null ? format : match * 0.6 + format * 0.4), match, missing: missing.slice(0, 15), fails: checks.filter((c) => !c[1]).map((c) => c[0]) };
}

const FAQS = [
  { q: "Is the AI Resume Maker free to use?", a: "Yes, you can build, edit and download your resume on CalcHub without creating an account." },
  { q: "Can a fresher or student use it?", a: "Yes. Choose Fresher, Student or Internship as your career level, then add your education, projects and internships." },
  { q: "Will the AI add skills or experience I did not enter?", a: "It is instructed to use only the details you provide. AI can still make mistakes, so read every line before you apply." },
  { q: "What is the ATS compatibility score?", a: "It is an estimate based on keyword matching and basic structure checks. It is not a score from any employer's ATS and does not guarantee selection." },
  { q: "Can I make my resume in Hindi?", a: "Yes. Select Hindi as the resume language. Headings and content are generated in Hindi." },
  { q: "How do I download my resume?", a: "Press Save as PDF and choose Save as PDF in the print window, or press DOCX to get a Word file." },
  { q: "Is my information stored?", a: "Your progress is saved in this browser. When you use AI, your role details, education, work entries and job description are sent to Google's Gemini service. The personal information fields, such as your name, email and phone, are not sent." },
];

const ABOUT = [
  { title: "What this resume maker does", body: "Choose your department, job role and career level, then fill in your details. AI writes a resume from what you enter, which you can edit and save as PDF or DOCX." },
  { title: "Built for your job role", body: "It covers 10 departments. The detail fields change with the role you pick, so a nurse, a teacher and a React developer see different questions." },
  { title: "ATS check", body: "Paste a job description to see an estimated compatibility score, the keyword match and missing words. It is a guide only, not a score from any real ATS software." },
  { title: "Your data", body: "Progress is saved in your browser. When you use AI, your role details, education, work entries and job description are sent through our server to Google Gemini. The name, email, phone and link fields are not sent." },
];

export default function ResumeMaker() {
  const [d, setD] = useState(load);
  const [tab, setTab] = useState("role");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const set = (patch) => setD((p) => ({ ...p, ...patch }));
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage full */ } }, [d]);

  const [common, roles] = DEPTS[d.dept] || DEPTS[START.dept];
  const specific = list(`${roles[d.role] || ""}, ${common}`);
  const fresher = ["Fresher", "Student", "Internship"].includes(d.level);
  const groups = Object.keys(GROUPS).filter((g) => !(fresher && g === "Experience"));
  const name = d.info["Full Name*"] || "Your Name";
  const contact = ["Email*", "Phone*", "City", "State", "Country", "LinkedIn URL", "Portfolio URL", "GitHub URL"].map((k) => d.info[k]).filter(Boolean).join(" | ");
  const text = [d.role, ...d.sections.map((s) => `${s.h}\n${s.body}`)].join("\n");
  const ats = atsCheck(d, text);

  const inputs = (fields) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => <TextField key={f} label={f} value={d.info[f] || ""} onChange={(v) => set({ info: { ...d.info, [f]: v } })} />)}
    </div>
  );
  const setGroup = (g, rows) => set({ groups: { ...d.groups, [g]: rows } });
  const setSections = (sections) => set({ sections });
  const editSection = (i, patch) => setD((p) => ({ ...p, sections: p.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const move = (i, by) => { const a = [...d.sections]; if (!a[i + by]) return; [a[i], a[i + by]] = [a[i + by], a[i]]; setSections(a); };

  async function callAI(payload) {
    const res = await fetch("/api/resume", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "AI server not reachable. Check the /api/resume setup.");
    return json;
  }
  async function run(label, job) {
    if (busy) return;
    setBusy(label); setError("");
    try { await job(); } catch (e) { setError(e.message); }
    setBusy("");
  }
  const generate = () => {
    const i = d.info;
    if (!i["Full Name*"]?.trim() || !/^\S+@\S+\.\S+$/.test(i["Email*"] || "") || !/^[+\d][\d\s-]{8,}$/.test(i["Phone*"] || "")) return setError("Enter your name, a valid email and a valid phone number in the Details tab.");
    const bad = Object.keys(i).find((k) => k.endsWith("URL") && i[k] && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+\S*$/.test(i[k]));
    if (bad) return setError(`${bad} is not a valid link.`);
    if (d.sections.length && !window.confirm("Replace the current resume, including your edits?")) return;
    run("generate", async () => {
      // Only fields relevant to this role are sent; contact details stay in the browser
      const details = Object.fromEntries([...specific, ...list(EXTRA)].filter((k) => i[k]).map((k) => [k, i[k]]));
      const entries = Object.fromEntries(groups.map((g) => [g, d.groups[g] || []]));
      const out = await callAI({ mode: "generate", role: d.role, level: d.level, lang: d.lang, jd: d.jd, data: { ...details, ...entries } });
      setSections(out.sections); setTab("resume");
    });
  };
  const improve = (i) => run(`s${i}`, async () => {
    const s = d.sections[i];
    const out = await callAI({ mode: "rewrite", role: d.role, lang: d.lang, jd: d.jd, data: s });
    editSection(i, { body: out.sections[0].body });
  });

  const docx = () => run("docx", async () => {
    const children = [new Paragraph({ text: name, heading: HeadingLevel.TITLE }), new Paragraph(d.role), new Paragraph(contact)];
    d.sections.forEach((s) => {
      children.push(new Paragraph({ text: s.h, heading: HeadingLevel.HEADING_2 }));
      s.body.split("\n").filter(Boolean).forEach((l) => children.push(l.startsWith("- ") ? new Paragraph({ text: l.slice(2), bullet: { level: 0 } }) : new Paragraph({ children: [new TextRun(l)] })));
    });
    const file = new Document({ styles: { default: { document: { run: { font: "Arial", size: Number(d.size) * 2 } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838 } } }, children }] });
    downloadBlob(await Packer.toBlob(file), `${name}-resume.docx`);
  });

  const theme = TEMPLATES[d.template];

  return (
    <ToolShell full badge="AI Career Tool" title="AI Resume Maker" subtitle="Build an ATS-friendly resume for your job role. Your progress is saved on this device."
      aboutHeading="About AI Resume Maker" about={ABOUT} faqs={FAQS} faqDescription="Answers to common questions about making a resume online.">
      <style>{`@media print { body * { visibility: hidden; } #resume, #resume * { visibility: visible; } #resume { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none; border: 0; padding: 0; } @page { size: A4; margin: 16mm; } }`}</style>
      <Tabs value={tab} onChange={setTab} options={[["role", "1. Job role"], ["details", "2. Details"], ["history", "3. Education & work"], ["jd", "4. Job description"], ["resume", "5. Resume"]].map(([value, label]) => ({ value, label }))} />
      {error && <div className="mb-4"><Note tone="red">{error}</Note></div>}

      {tab === "role" && <Card><div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Department" value={d.dept} options={Object.keys(DEPTS)} onChange={(v) => set({ dept: v, role: Object.keys(DEPTS[v][1])[0] })} />
        <SelectField label="Job role" value={d.role} options={Object.keys(roles)} onChange={(v) => set({ role: v })} />
        <SelectField label="Career level" value={d.level} options={LEVELS} onChange={(v) => set({ level: v })} />
        <SelectField label="Resume language" value={d.lang} options={["English", "Hindi"]} onChange={(v) => set({ lang: v })} />
      </div></Card>}

      {tab === "details" && <div className="space-y-5">
        <Card><h2 className="mb-4 font-bold">Personal information (* required)</h2>{inputs(list(PERSONAL))}</Card>
        <Card><h2 className="mb-4 font-bold">{d.role} details (fill what applies)</h2>{inputs([...specific, ...list(EXTRA)])}</Card>
      </div>}

      {tab === "history" && <div className="space-y-5">{groups.map((g) => {
        const rows = d.groups[g] || [];
        return <Card key={g}><h2 className="mb-4 font-bold">{g}</h2>
          {rows.map((row, i) => <div key={i} className="mb-5 grid gap-3 sm:grid-cols-2">
            {list(GROUPS[g]).map((f) => <TextField key={f} label={f} value={row[f] || ""} onChange={(v) => setGroup(g, rows.map((r, j) => (j === i ? { ...r, [f]: v } : r)))} />)}
            <SmallButton onClick={() => window.confirm("Delete this entry?") && setGroup(g, rows.filter((_, j) => j !== i))}><Trash2 size={14} /> Remove</SmallButton>
          </div>)}
          <SmallButton onClick={() => setGroup(g, [...rows, {}])}><Plus size={14} /> Add {g}</SmallButton>
        </Card>;
      })}</div>}

      {tab === "jd" && <Card>
        <TextField label="Target job description (optional)" rows={10} value={d.jd} onChange={(v) => set({ jd: v.slice(0, 5000) })} />
        <PrimaryButton className="mt-4" disabled={!!busy} onClick={generate}><Sparkles size={16} /> {busy === "generate" ? "Generating..." : "Generate resume"}</PrimaryButton>
      </Card>}

      {tab === "resume" && (!d.sections.length ? <Note>Fill in your details, then generate the resume from tab 4.</Note> :
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Card>
            <div className="mb-4 grid grid-cols-2 gap-3">
              <SelectField label="Template" value={d.template} options={Object.keys(TEMPLATES)} onChange={(v) => set({ template: v })} />
              <SelectField label="Font size" value={d.size} options={["10", "11", "12"]} onChange={(v) => set({ size: v })} />
            </div>
            {d.sections.map((s, i) => <div key={i} className="mb-5 space-y-2">
              <TextField label="Heading" value={s.h} onChange={(v) => editSection(i, { h: v })} />
              <TextField label="Content (start a bullet with '- ')" rows={5} value={s.body} onChange={(v) => editSection(i, { body: v })} />
              <div className="flex flex-wrap gap-2">
                <SmallButton disabled={!!busy} onClick={() => improve(i)}><Sparkles size={14} /> {busy === `s${i}` ? "Working..." : "Improve with AI"}</SmallButton>
                <SmallButton title="Move up" onClick={() => move(i, -1)}><ArrowUp size={14} /></SmallButton>
                <SmallButton title="Move down" onClick={() => move(i, 1)}><ArrowDown size={14} /></SmallButton>
                <SmallButton title="Delete section" onClick={() => window.confirm("Delete this section?") && setSections(d.sections.filter((_, j) => j !== i))}><Trash2 size={14} /></SmallButton>
              </div>
            </div>)}
            <SmallButton onClick={() => setSections([...d.sections, { h: "New Section", body: "" }])}><Plus size={14} /> Add section</SmallButton>
          </Card>
          <div className="space-y-4">
            <Note><b>Estimated ATS compatibility: {ats.score}/100</b> (not a score from real ATS software)<br />
              {ats.match === null ? "Add a job description to see keyword match." : `Keyword match: ${ats.match}%. Missing: ${ats.missing.join(", ") || "none"}. Add only the ones that are true for you.`}
              {ats.fails.length > 0 && <><br />Fix: {ats.fails.join(", ")}</>}
            </Note>
            <div className="flex gap-3">
              <PrimaryButton onClick={() => window.print()}><Printer size={16} /> Save as PDF</PrimaryButton>
              <PrimaryButton disabled={!!busy} onClick={docx}><Download size={16} /> DOCX</PrimaryButton>
            </div>
            <div id="resume" className="break-words rounded-xl border border-slate-200 p-6 shadow-soft" style={{ background: "#fff", color: "#000", fontFamily: theme.fontFamily, fontSize: `${d.size}pt` }}>
              <h1 style={{ fontSize: "2em", fontWeight: 700, color: theme.h }}>{name}</h1>
              <p>{d.role}</p><p>{contact}</p>
              {d.sections.map((s, i) => <section key={i} style={{ marginTop: "1em" }}>
                <h2 style={{ fontWeight: 700, color: theme.h, borderBottom: `1px solid ${theme.h}` }}>{s.h}</h2>
                {s.body.split("\n").filter(Boolean).map((l, j) => l.startsWith("- ") ? <li key={j} style={{ marginLeft: "1.2em" }}>{l.slice(2)}</li> : <p key={j}>{l}</p>)}
              </section>)}
            </div>
          </div>
        </div>)}
    </ToolShell>
  );
}