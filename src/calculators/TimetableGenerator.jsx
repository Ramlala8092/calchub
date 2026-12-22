// import React, { useMemo, useState } from "react";
// import Header from "../components/Header";
// import { Link } from "react-router-dom";
// import * as Icons from "lucide-react";
// import { ArrowUpRight, Calculator } from "lucide-react";
// import { tools } from "../data/tools";
// import UniversalFAQ from "../components/UniversalFAQ";
// import Footer from "../components/Footer";
// import RelatedTools from "../components/RelatedTools";

// const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// const timetableFaqs = [
//   {
//     q: "What is a timetable generator?",
//     a: "A timetable generator helps you create an organised weekly schedule by arranging subjects into time slots across the days you select.",
//   },
//   {
//     q: "How do I create my timetable?",
//     a: "Enter your subjects, choose the days, set your start time and class duration, and select how many periods you want each day. Then generate your timetable.",
//   },
//   {
//     q: "Can I edit the subjects after generating the timetable?",
//     a: "Yes. You can change the subject assigned to any generated time slot using its dropdown menu.",
//   },
//   {
//     q: "Can I create a timetable for fewer than six days?",
//     a: "Yes. Select only the days you need. The timetable will include the selected days and leave the other days out.",
//   },
//   {
//     q: "Can I download or print my timetable?",
//     a: "Yes. Use the Download CSV button to save the timetable as a spreadsheet-compatible file. You can open it in Excel or Google Sheets and print it.",
//   },
//   {
//     q: "Does the generator automatically balance my subjects?",
//     a: "It distributes the subjects in the order you enter them, repeating the list when needed. You can then manually adjust individual time slots to suit your study plan.",
//   },
// ];

// function toMinutes(time) {
//   const [hours, minutes] = time.split(":").map(Number);
//   return hours * 60 + minutes;
// }

// function toTime(minutes) {
//   const safeMinutes = ((minutes % 1440) + 1440) % 1440;
//   const hours = Math.floor(safeMinutes / 60);
//   const mins = safeMinutes % 60;
//   const period = hours >= 12 ? "PM" : "AM";
//   const displayHour = hours % 12 || 12;
//   return `${displayHour}:${String(mins).padStart(2, "0")} ${period}`;
// }

// function downloadCsv(rows, days) {
//   const header = ["Time", ...days];
//   const csvRows = [
//     header,
//     ...rows.map((row) => [row.time, ...days.map((day) => row.slots[day] || "")]),
//   ];
//   const csv = csvRows
//     .map((row) =>
//       row
//         .map((value) => `"${String(value).replace(/"/g, '""')}"`)
//         .join(",")
//     )
//     .join("\r\n");

//   const blob = new Blob(["\uFEFF" + csv], {
//     type: "text/csv;charset=utf-8;",
//   });
//   const url = URL.createObjectURL(blob);
//   const link = document.createElement("a");
//   link.href = url;
//   link.download = "CalcHub-Weekly-Timetable.csv";
//   document.body.appendChild(link);
//   link.click();
//   link.remove();
//   setTimeout(() => URL.revokeObjectURL(url), 1000);
// }

// export default function TimetableGenerator() {
//   const [subjectInput, setSubjectInput] = useState(
//     "Mathematics, English, Science, Social Studies, Computer"
//   );
//   const [selectedDays, setSelectedDays] = useState([
//     "Monday",
//     "Tuesday",
//     "Wednesday",
//     "Thursday",
//     "Friday",
//   ]);
//   const [startTime, setStartTime] = useState("08:00");
//   const [periodCount, setPeriodCount] = useState("6");
//   const [periodDuration, setPeriodDuration] = useState("45");
//   const [breakAfter, setBreakAfter] = useState("3");
//   const [breakDuration, setBreakDuration] = useState("15");
//   const [generated, setGenerated] = useState(false);
//   const [schedule, setSchedule] = useState([]);

//   const subjects = useMemo(
//     () =>
//       subjectInput
//         .split(",")
//         .map((subject) => subject.trim())
//         .filter(Boolean),
//     [subjectInput]
//   );

//   const periods = Number(periodCount);
//   const duration = Number(periodDuration);
//   const breakPeriod = Number(breakAfter);
//   const pause = Number(breakDuration);
//   const valid =
//     subjects.length > 0 &&
//     selectedDays.length > 0 &&
//     Number.isInteger(periods) &&
//     periods >= 1 &&
//     periods <= 12 &&
//     Number.isFinite(duration) &&
//     duration >= 10 &&
//     duration <= 180 &&
//     Number.isInteger(breakPeriod) &&
//     breakPeriod >= 0 &&
//     breakPeriod <= periods &&
//     Number.isFinite(pause) &&
//     pause >= 0 &&
//     pause <= 120;

//   const generateTimetable = () => {
//     if (!valid) return;

//     let subjectIndex = 0;
//     let currentTime = toMinutes(startTime);
//     const rows = [];

//     for (let period = 1; period <= periods; period++) {
//       const endTime = currentTime + duration;
//       const slots = {};

//       selectedDays.forEach((day) => {
//         slots[day] = subjects[subjectIndex % subjects.length];
//         subjectIndex += 1;
//       });

//       rows.push({
//         id: `period-${period}`,
//         label: `Period ${period}`,
//         time: `${toTime(currentTime)} - ${toTime(endTime)}`,
//         slots,
//       });

//       currentTime = endTime;

//       if (breakPeriod === period && pause > 0 && period < periods) {
//         const breakEnd = currentTime + pause;
//         rows.push({
//           id: "break",
//           label: "Break",
//           time: `${toTime(currentTime)} - ${toTime(breakEnd)}`,
//           slots: Object.fromEntries(selectedDays.map((day) => [day, "Break"])),
//           isBreak: true,
//         });
//         currentTime = breakEnd;
//       }
//     }

//     setSchedule(rows);
//     setGenerated(true);
//   };

//   const updateSlot = (rowId, day, value) => {
//     setSchedule((current) =>
//       current.map((row) =>
//         row.id === rowId
//           ? { ...row, slots: { ...row.slots, [day]: value } }
//           : row
//       )
//     );
//   };

//   const toggleDay = (day) => {
//     setSelectedDays((current) =>
//       current.includes(day)
//         ? current.filter((item) => item !== day)
//         : [...DAYS.filter((item) => current.includes(item) || item === day)]
//     );
//   };

//   return (
//     <>
//       <Header />

//       <main className="min-h-screen bg-slate-50">
//         <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
//           <div className="grid items-start gap-6 lg:grid-cols-2">
//             <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
//               <div className="mb-8">

//                 <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
//                   Timetable Generator
//                 </h1>
//                 <p className="mt-2 text-sm leading-6 text-slate-500">
//                   Create a clear weekly class or study timetable by choosing
//                   your subjects, days and time slots.
//                 </p>
//               </div>

//               <div className="mb-7">
//                 <label htmlFor="timetableSubjects" className="mb-2 block text-sm font-bold text-slate-800">
//                   Subjects
//                 </label>
//                 <textarea
//                   id="timetableSubjects"
//                   rows={3}
//                   value={subjectInput}
//                   onChange={(e) => setSubjectInput(e.target.value)}
//                   placeholder="Example: Mathematics, English, Science"
//                   className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                 />
//                 <p className="mt-2 text-xs text-slate-500">
//                   Separate each subject with a comma. {subjects.length} subject(s) detected.
//                 </p>
//               </div>

//               <div className="mb-7">
//                 <span className="mb-3 block text-sm font-bold text-slate-800">
//                   Select Days
//                 </span>
//                 <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
//                   {DAYS.map((day) => {
//                     const active = selectedDays.includes(day);
//                     return (
//                       <button
//                         key={day}
//                         type="button"
//                         onClick={() => toggleDay(day)}
//                         className={`rounded-lg border px-2 py-2.5 text-xs font-bold transition ${
//                           active
//                             ? "border-blue-600 bg-blue-600 text-white"
//                             : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
//                         }`}
//                       >
//                         {day.slice(0, 3)}
//                       </button>
//                     );
//                   })}
//                 </div>
//                 <p className="mt-2 text-xs text-slate-500">
//                   Choose at least one day for your timetable.
//                 </p>
//               </div>

//               <div className="mb-7 grid gap-5 sm:grid-cols-2">
//                 <div>
//                   <label htmlFor="timetableStart" className="mb-2 block text-sm font-bold text-slate-800">
//                     Start Time
//                   </label>
//                   <input
//                     id="timetableStart"
//                     type="time"
//                     value={startTime}
//                     onChange={(e) => setStartTime(e.target.value)}
//                     className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                   />
//                 </div>
//                 <div>
//                   <label htmlFor="timetablePeriods" className="mb-2 block text-sm font-bold text-slate-800">
//                     Periods Per Day
//                   </label>
//                   <input
//                     id="timetablePeriods"
//                     type="number"
//                     min="1"
//                     max="12"
//                     value={periodCount}
//                     onChange={(e) => setPeriodCount(e.target.value)}
//                     className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                   />
//                 </div>
//                 <div>
//                   <label htmlFor="periodDuration" className="mb-2 block text-sm font-bold text-slate-800">
//                     Period Duration (Minutes)
//                   </label>
//                   <input
//                     id="periodDuration"
//                     type="number"
//                     min="10"
//                     max="180"
//                     value={periodDuration}
//                     onChange={(e) => setPeriodDuration(e.target.value)}
//                     className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                   />
//                 </div>
//                 <div>
//                   <label htmlFor="breakAfter" className="mb-2 block text-sm font-bold text-slate-800">
//                     Break After Period
//                   </label>
//                   <select
//                     id="breakAfter"
//                     value={breakAfter}
//                     onChange={(e) => setBreakAfter(e.target.value)}
//                     className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                   >
//                     <option value="0">No break</option>
//                     {Array.from({ length: Math.max(0, periods - 1) }, (_, i) => i + 1).map((number) => (
//                       <option key={number} value={number}>After period {number}</option>
//                     ))}
//                   </select>
//                 </div>
//                 <div className="sm:col-span-2">
//                   <label htmlFor="breakDuration" className="mb-2 block text-sm font-bold text-slate-800">
//                     Break Duration (Minutes)
//                   </label>
//                   <input
//                     id="breakDuration"
//                     type="number"
//                     min="0"
//                     max="120"
//                     value={breakDuration}
//                     onChange={(e) => setBreakDuration(e.target.value)}
//                     className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                   />
//                 </div>
//               </div>

//               {!valid && (
//                 <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
//                   Add at least one subject and one day. Use 1–12 periods, a
//                   period duration of 10–180 minutes, and valid break settings.
//                 </div>
//               )}

//               <button
//                 type="button"
//                 onClick={generateTimetable}
//                 disabled={!valid}
//                 className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
//               >
//                 <Icons.CalendarDays size={19} />
//                 Generate Timetable
//               </button>
//             </section>

//             <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
//               <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
//                 <div className="flex flex-wrap items-center justify-between gap-3">
//                   <h2 className="text-xl font-bold">Your Weekly Schedule</h2>
//                   <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
//                     {generated ? "● Generated" : "● Ready to Create"}
//                   </span>
//                 </div>
//                 <p className="mt-7 text-sm text-blue-100">Schedule Overview</p>
//                 <p className="mt-2 text-3xl font-extrabold md:text-4xl">
//                   {generated ? `${selectedDays.length} Days · ${periods} Periods` : "Build Your Week"}
//                 </p>
//                 <p className="mt-3 text-sm leading-6 text-blue-100">
//                   {generated
//                     ? "Your timetable is ready. You can edit individual subjects in the table below."
//                     : "Choose your subjects and timings, then generate a timetable for your week."}
//                 </p>
//               </div>

//               <div className="mt-5 grid grid-cols-2 gap-3">
//                 <Stat label="Subjects Added" value={subjects.length} />
//                 <Stat label="Selected Days" value={selectedDays.length} />
//                 <Stat label="Periods Per Day" value={periods || "—"} />
//                 <Stat label="Period Length" value={`${duration || "—"} min`} />
//               </div>

//               <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
//                 <div className="flex items-start gap-3">
//                   <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
//                   <p className="text-sm leading-6 text-blue-800">
//                     <strong>Tip:</strong> Add your most important subjects and
//                     spread them across the week. After generating, use the
//                     dropdowns to customise any time slot.
//                   </p>
//                 </div>
//               </div>

//               <div className="mt-7 flex flex-col gap-3 sm:flex-row">
//                 <button
//                   type="button"
//                   onClick={() => downloadCsv(schedule, selectedDays)}
//                   disabled={!generated || schedule.length === 0}
//                   className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
//                 >
//                   <Icons.Download size={18} />
//                   Download Timetable (CSV)
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => window.print()}
//                   disabled={!generated}
//                   className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
//                 >
//                   <Icons.Printer size={18} />
//                   Print
//                 </button>
//               </div>
//             </section>
//           </div>

//           <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
//             <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
//               <div>
//                 <h2 className="text-xl font-extrabold text-slate-900">
//                   Weekly Timetable
//                 </h2>
//                 <p className="mt-2 text-sm text-slate-500">
//                   {generated
//                     ? "Change any subject using the dropdowns. Your edits are included in the downloaded file."
//                     : "Your generated timetable will appear here."}
//                 </p>
//               </div>
//               {generated && (
//                 <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
//                   {schedule.filter((row) => !row.isBreak).length} periods created
//                 </span>
//               )}
//             </div>

//             {generated ? (
//               <div className="overflow-x-auto">
//                 <table className="w-full min-w-[760px] border-collapse text-left text-sm">
//                   <thead>
//                     <tr className="bg-slate-50 text-slate-600">
//                       <th className="border-b border-slate-200 px-4 py-4 font-bold">Time</th>
//                       {selectedDays.map((day) => (
//                         <th key={day} className="border-b border-slate-200 px-4 py-4 font-bold">{day}</th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {schedule.map((row) => (
//                       <tr key={row.id} className={row.isBreak ? "bg-blue-50" : "hover:bg-slate-50"}>
//                         <td className="whitespace-nowrap border-b border-slate-100 px-4 py-4">
//                           <p className={`font-bold ${row.isBreak ? "text-blue-700" : "text-slate-800"}`}>{row.label}</p>
//                           <p className="mt-1 text-xs text-slate-500">{row.time}</p>
//                         </td>
//                         {selectedDays.map((day) => (
//                           <td key={day} className="border-b border-slate-100 px-3 py-3">
//                             {row.isBreak ? (
//                               <span className="font-bold text-blue-700">Break</span>
//                             ) : (
//                               <select
//                                 aria-label={`${day} ${row.label}`}
//                                 value={row.slots[day]}
//                                 onChange={(e) => updateSlot(row.id, day, e.target.value)}
//                                 className="w-full min-w-[125px] rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                               >
//                                 {subjects.map((subject) => (
//                                   <option key={subject} value={subject}>{subject}</option>
//                                 ))}
//                               </select>
//                             )}
//                           </td>
//                         ))}
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             ) : (
//               <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
//                 <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
//                   <Icons.CalendarDays size={27} />
//                 </span>
//                 <h3 className="mt-4 font-bold text-slate-800">No timetable generated yet</h3>
//                 <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
//                   Add your subjects, choose your days and click Generate Timetable to see your weekly schedule here.
//                 </p>
//               </div>
//             )}
//           </section>

//           <section className="mt-12">
//             <div className="mb-8">
//               <h2 className="text-3xl font-extrabold text-slate-900">
//                 Everything You Need to Know{" "}
//                 <span className="text-blue-600">About Timetables</span>
//               </h2>
//               <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
//                 A well-planned timetable helps you organise classes, study
//                 sessions and breaks so you can use your time more effectively.
//               </p>
//             </div>

//             <div className="grid gap-6 md:grid-cols-2">
//               <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//                 <h3 className="text-xl font-bold text-slate-900">Why Is a Timetable Useful?</h3>
//                 <p className="mt-3 text-sm leading-7 text-slate-600">
//                   A timetable gives each subject or activity a planned time.
//                   It can make your week easier to follow, help reduce last-minute
//                   planning and create a better balance between focused work and
//                   breaks.
//                 </p>
//               </article>
//               <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//                 <h3 className="text-xl font-bold text-slate-900">How Should You Plan Study Periods?</h3>
//                 <p className="mt-3 text-sm leading-7 text-slate-600">
//                   Start by listing your subjects and fixed commitments. Give
//                   challenging topics focused time, rotate subjects to avoid
//                   monotony, and include short breaks. Review the plan regularly
//                   and adjust it when your priorities change.
//                 </p>
//               </article>
//               <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
//                 <h3 className="text-xl font-bold text-slate-900">Tips for a Practical Weekly Timetable</h3>
//                 <div className="mt-4 grid gap-4 sm:grid-cols-3">
//                   <div className="rounded-xl bg-slate-50 p-5">
//                     <h4 className="font-bold text-slate-900">Set Realistic Slots</h4>
//                     <p className="mt-2 text-sm leading-6 text-slate-600">Choose session lengths you can comfortably maintain.</p>
//                   </div>
//                   <div className="rounded-xl bg-slate-50 p-5">
//                     <h4 className="font-bold text-slate-900">Add Breaks</h4>
//                     <p className="mt-2 text-sm leading-6 text-slate-600">Include breaks to rest and return to the next subject refreshed.</p>
//                   </div>
//                   <div className="rounded-xl bg-slate-50 p-5">
//                     <h4 className="font-bold text-slate-900">Review Weekly</h4>
//                     <p className="mt-2 text-sm leading-6 text-slate-600">Update your schedule as your classes, tasks or goals change.</p>
//                   </div>
//                 </div>
//               </article>
//             </div>
//           </section>

//           <RelatedTools />

//           <UniversalFAQ
//             title="Frequently Asked Questions"
//             description="Find answers to common questions about creating, editing, and downloading a weekly timetable."
//             faqs={timetableFaqs}
//           />
//         </div>
//       </main>

//       <Footer />
//     </>
//   );
// }

// function Stat({ label, value }) {
//   return (
//     <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
//       <p className="text-xs font-medium text-slate-500">{label}</p>
//       <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">
//         {value}
//       </p>
//     </div>
//   );
// }




import React, { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import * as Icons from "lucide-react";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const PAGE_TITLE = "Free Timetable Maker Online – Time Table Generator | CalcHub";
const PAGE_DESCRIPTION =
  "Make a weekly school, college or study time table online for free. Add subjects and timings, edit any slot, then print or download CSV.";

// Prints only the timetable, without changing the on-screen UI
const PRINT_CSS = `
@media print {
  @page { size: landscape; margin: 10mm; }
  body * { visibility: hidden; }
  #timetablePrint, #timetablePrint * { visibility: visible; }
  #timetablePrint {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    border: 0;
    box-shadow: none;
  }
  #timetablePrint table { min-width: 0; }
  #timetablePrint select {
    min-width: 0;
    border: 0;
    padding: 0;
    appearance: none;
    -webkit-appearance: none;
  }
}
`;

const timetableFaqs = [
  {
    q: "What is a timetable generator?",
    a: "A timetable generator helps you create an organised weekly schedule by arranging subjects into time slots across the days you select.",
  },
  {
    q: "How do I create my timetable?",
    a: "Enter your subjects, choose the days, set your start time and class duration, and select how many periods you want each day. Then generate your timetable.",
  },
  {
    q: "Is this time table maker free to use online?",
    a: "Yes. You can create a weekly time table in your browser for free, then print it or download it as a CSV file.",
  },
  {
    q: "Can I use it as a study schedule maker?",
    a: "Yes. Enter your study subjects, pick your days and set session and break lengths to build a weekly study schedule.",
  },
  {
    q: "Can I edit the subjects after generating the timetable?",
    a: "Yes. You can change the subject assigned to any generated time slot using its dropdown menu.",
  },
  {
    q: "Can I create a timetable for fewer than six days?",
    a: "Yes. Select only the days you need. The timetable will include the selected days and leave the other days out.",
  },
  {
    q: "Can I download or print my timetable?",
    a: "Yes. Use the Print button, or use the Download CSV button to save a spreadsheet-compatible file that opens in Excel or Google Sheets.",
  },
  {
    q: "Does the generator automatically balance my subjects?",
    a: "It rotates the subjects in the order you enter them, so each day starts with a different one. You can then manually adjust individual time slots to suit your study plan.",
  },
];

function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(minutes) {
  const safeMinutes = ((minutes % 1440) + 1440) % 1440;
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(mins).padStart(2, "0")} ${period}`;
}

function downloadCsv(rows, days) {
  const header = ["Time", ...days];
  const csvRows = [
    header,
    ...rows.map((row) => [row.time, ...days.map((day) => row.slots[day] || "")]),
  ];
  const csv = csvRows
    .map((row) =>
      row
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CalcHub-Weekly-Timetable.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function TimetableGenerator() {
  const [subjectInput, setSubjectInput] = useState(
    "Mathematics, English, Science, Social Studies, Computer"
  );
  const [selectedDays, setSelectedDays] = useState([
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ]);
  const [startTime, setStartTime] = useState("08:00");
  const [periodCount, setPeriodCount] = useState("6");
  const [periodDuration, setPeriodDuration] = useState("45");
  const [breakAfter, setBreakAfter] = useState("3");
  const [breakDuration, setBreakDuration] = useState("15");
  const [generated, setGenerated] = useState(false);
  const [schedule, setSchedule] = useState([]);

  useEffect(() => {
    document.title = PAGE_TITLE;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", PAGE_DESCRIPTION);
  }, []);

  const subjects = useMemo(
    () =>
      [
        ...new Set(
          subjectInput
            .split(",")
            .map((subject) => subject.trim())
            .filter(Boolean)
        ),
      ],
    [subjectInput]
  );

  const periods = Number(periodCount);
  const duration = Number(periodDuration);
  const breakPeriod = Number(breakAfter);
  const pause = Number(breakDuration);
  const valid =
    Boolean(startTime) &&
    subjects.length > 0 &&
    selectedDays.length > 0 &&
    Number.isInteger(periods) &&
    periods >= 1 &&
    periods <= 12 &&
    Number.isFinite(duration) &&
    duration >= 10 &&
    duration <= 180 &&
    Number.isInteger(breakPeriod) &&
    breakPeriod >= 0 &&
    breakPeriod <= periods &&
    Number.isFinite(pause) &&
    pause >= 0 &&
    pause <= 120;

  const generateTimetable = () => {
    if (!valid) return;

    let currentTime = toMinutes(startTime);
    const rows = [];

    for (let period = 1; period <= periods; period++) {
      const endTime = currentTime + duration;
      const slots = {};

      selectedDays.forEach((day, dayIndex) => {
        slots[day] = subjects[(dayIndex + period - 1) % subjects.length];
      });

      rows.push({
        id: `period-${period}`,
        label: `Period ${period}`,
        time: `${toTime(currentTime)} - ${toTime(endTime)}`,
        slots,
      });

      currentTime = endTime;

      if (breakPeriod === period && pause > 0 && period < periods) {
        const breakEnd = currentTime + pause;
        rows.push({
          id: "break",
          label: "Break",
          time: `${toTime(currentTime)} - ${toTime(breakEnd)}`,
          slots: Object.fromEntries(selectedDays.map((day) => [day, "Break"])),
          isBreak: true,
        });
        currentTime = breakEnd;
      }
    }

    setSchedule(rows);
    setGenerated(true);
  };

  const updateSlot = (rowId, day, value) => {
    setSchedule((current) =>
      current.map((row) =>
        row.id === rowId
          ? { ...row, slots: { ...row.slots, [day]: value } }
          : row
      )
    );
  };

  const toggleDay = (day) => {
    setGenerated(false);
    setSelectedDays((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : DAYS.filter((item) => current.includes(item) || item === day)
    );
  };

  return (
    <>
      <style>{PRINT_CSS}</style>
      <Header />

      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Timetable Generator
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Create a clear weekly class or study timetable by choosing
                  your subjects, days and time slots.
                </p>
              </div>

              <div className="mb-7">
                <label htmlFor="timetableSubjects" className="mb-2 block text-sm font-bold text-slate-800">
                  Subjects
                </label>
                <textarea
                  id="timetableSubjects"
                  rows={3}
                  value={subjectInput}
                  onChange={(e) => {
                    setSubjectInput(e.target.value);
                    setGenerated(false);
                  }}
                  placeholder="Example: Mathematics, English, Science"
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Separate each subject with a comma. {subjects.length} subject(s) detected.
                </p>
              </div>

              <div className="mb-7">
                <span className="mb-3 block text-sm font-bold text-slate-800">
                  Select Days
                </span>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
                  {DAYS.map((day) => {
                    const active = selectedDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`rounded-lg border px-2 py-2.5 text-xs font-bold transition ${active
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                          }`}
                      >
                        {day.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Choose at least one day for your timetable.
                </p>
              </div>

              <div className="mb-7 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="timetableStart" className="mb-2 block text-sm font-bold text-slate-800">
                    Start Time
                  </label>
                  <input
                    id="timetableStart"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label htmlFor="timetablePeriods" className="mb-2 block text-sm font-bold text-slate-800">
                    Periods Per Day
                  </label>
                  <input
                    id="timetablePeriods"
                    type="number"
                    min="1"
                    max="12"
                    value={periodCount}
                    onChange={(e) => setPeriodCount(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label htmlFor="periodDuration" className="mb-2 block text-sm font-bold text-slate-800">
                    Period Duration (Minutes)
                  </label>
                  <input
                    id="periodDuration"
                    type="number"
                    min="10"
                    max="180"
                    value={periodDuration}
                    onChange={(e) => setPeriodDuration(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label htmlFor="breakAfter" className="mb-2 block text-sm font-bold text-slate-800">
                    Break After Period
                  </label>
                  <select
                    id="breakAfter"
                    value={breakAfter}
                    onChange={(e) => setBreakAfter(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="0">No break</option>
                    {Array.from({ length: Math.max(0, periods - 1) }, (_, i) => i + 1).map((number) => (
                      <option key={number} value={number}>After period {number}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="breakDuration" className="mb-2 block text-sm font-bold text-slate-800">
                    Break Duration (Minutes)
                  </label>
                  <input
                    id="breakDuration"
                    type="number"
                    min="0"
                    max="120"
                    value={breakDuration}
                    onChange={(e) => setBreakDuration(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {!valid && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Add at least one subject, one day and a start time. Use 1–12
                  periods, a period duration of 10–180 minutes, and valid break
                  settings.
                </div>
              )}

              <button
                type="button"
                onClick={generateTimetable}
                disabled={!valid}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icons.CalendarDays size={19} />
                Generate Timetable
              </button>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Your Weekly Schedule</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {generated ? "● Generated" : "● Ready to Create"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Schedule Overview</p>
                <p className="mt-2 text-3xl font-extrabold md:text-4xl">
                  {generated ? `${selectedDays.length} Days · ${periods} Periods` : "Build Your Week"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {generated
                    ? "Your timetable is ready. You can edit individual subjects in the table below."
                    : "Choose your subjects and timings, then generate a timetable for your week."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Subjects Added" value={subjects.length} />
                <Stat label="Selected Days" value={selectedDays.length} />
                <Stat label="Periods Per Day" value={periods || "—"} />
                <Stat label="Period Length" value={`${duration || "—"} min`} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> Add your most important subjects and
                    spread them across the week. After generating, use the
                    dropdowns to customise any time slot.
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => downloadCsv(schedule, selectedDays)}
                  disabled={!generated || schedule.length === 0}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Icons.Download size={18} />
                  Download Timetable (CSV)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  disabled={!generated}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Icons.Printer size={18} />
                  Print
                </button>
              </div>
            </section>
          </div>

          <section id="timetablePrint" className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Weekly Timetable
                </h2>
                <p className="mt-2 text-sm text-slate-500 print:hidden">
                  {generated
                    ? "Change any subject using the dropdowns. Your edits are included in the downloaded file."
                    : "Your generated timetable will appear here."}
                </p>
              </div>
              {generated && (
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 print:hidden">
                  {schedule.filter((row) => !row.isBreak).length} periods created
                </span>
              )}
            </div>

            {generated ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="border-b border-slate-200 px-4 py-4 font-bold">Time</th>
                      {selectedDays.map((day) => (
                        <th key={day} className="border-b border-slate-200 px-4 py-4 font-bold">{day}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {schedule.map((row) => (
                      <tr key={row.id} className={row.isBreak ? "bg-blue-50" : "hover:bg-slate-50"}>
                        <td className="whitespace-nowrap border-b border-slate-100 px-4 py-4">
                          <p className={`font-bold ${row.isBreak ? "text-blue-700" : "text-slate-800"}`}>{row.label}</p>
                          <p className="mt-1 text-xs text-slate-500">{row.time}</p>
                        </td>
                        {selectedDays.map((day) => (
                          <td key={day} className="border-b border-slate-100 px-3 py-3">
                            {row.isBreak ? (
                              <span className="font-bold text-blue-700">Break</span>
                            ) : (
                              <select
                                aria-label={`${day} ${row.label}`}
                                value={row.slots[day]}
                                onChange={(e) => updateSlot(row.id, day, e.target.value)}
                                className="w-full min-w-[125px] rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                              >
                                {subjects.map((subject) => (
                                  <option key={subject} value={subject}>{subject}</option>
                                ))}
                              </select>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.CalendarDays size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No timetable generated yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Add your subjects, choose your days and click Generate Timetable to see your weekly schedule here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Timetables</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                A free online time table maker helps you organise classes, study
                sessions and breaks. Use it as a school timetable generator, a
                college class planner or a study schedule maker.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Why Is a Timetable Useful?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  A timetable gives each subject or activity a planned time.
                  It can make your week easier to follow, help reduce last-minute
                  planning and create a better balance between focused work and
                  breaks.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">How Should You Plan Study Periods?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Start by listing your subjects and fixed commitments. Give
                  challenging topics focused time, rotate subjects to avoid
                  monotony, and include short breaks. Review the plan regularly
                  and adjust it when your priorities change.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Tips for a Practical Weekly Timetable</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Set Realistic Slots</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Choose session lengths you can comfortably maintain.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Add Breaks</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Include breaks to rest and return to the next subject refreshed.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Review Weekly</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Update your schedule as your classes, tasks or goals change.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about creating, editing, and downloading a weekly timetable."
            faqs={timetableFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">
        {value}
      </p>
    </div>
  );
}