// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import * as Icons from "lucide-react";
// import {
//   Globe,
//   Zap,
//   ShieldCheck,
//   ArrowRight,
//   Grid2X2,
//   Search,
//   Calculator,
// } from "lucide-react";
// import { tools } from "../data/tools";
// import "../styles/Hero.css";

// const quickSearches = [
//   { label: "SIP", slug: "sip-calculator" },
//   { label: "GST", slug: "gst-calculator" },
//   { label: "Loan EMI", slug: "loan-emi-calculator" },
//   { label: "Income Tax", slug: "income-tax-calculator" },
//   { label: "BMI", slug: "bmi-calculator" },
//   { label: "QR Code", slug: "qr-generator" },
// ];

// export default function Hero() {
//   const navigate = useNavigate();
//   const wrapRef = useRef(null);
//   const [query, setQuery] = useState("");
//   const [open, setOpen] = useState(false);

//   const matches = useMemo(() => {
//     const q = query.trim().toLowerCase();
//     if (!q) return [];
//     return tools
//       .filter((t) => `${t.name} ${t.description} ${t.category}`.toLowerCase().includes(q))
//       .slice(0, 5);
//   }, [query]);

//   // close the suggestion list when clicking outside
//   useEffect(() => {
//     const onDown = (e) => {
//       if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
//     };
//     document.addEventListener("mousedown", onDown);
//     return () => document.removeEventListener("mousedown", onDown);
//   }, []);

//   const submit = (e) => {
//     e.preventDefault();
//     const q = query.trim();
//     navigate(q ? `/tools?search=${encodeURIComponent(q)}` : "/tools");
//   };

//   return (
//     <section className="calchub-hero">
//       <div className="hero-wrapper">
//         {/* LEFT CONTENT */}
//         <div className="hero-left">
//           <h1>
//             Calculate Anything
//             <br />
//             <span className="hero-blue">Instantly</span> &amp;{" "}
//             <span className="hero-green">Free</span>
//           </h1>

//           <p className="hero-description">
//             From SIP, EMI and GST to BMI, age and QR codes — CalcHub gives you
//             accurate, easy-to-use tools built for India. No signup, no
//             downloads, no hidden charges. Just type your numbers and get
//             results in seconds.
//           </p>

//           {/* QUICK TOOL SEARCH */}
//           {/* <div className="hero-search-wrap" ref={wrapRef}>
//             <form className="hero-search" onSubmit={submit} role="search">
//               <Search size={21} className="hero-search-icon" />
//               {/* <input
//                 type="search"
//                 value={query}
//                 onChange={(e) => {
//                   setQuery(e.target.value);
//                   setOpen(true);
//                 }}
//                 onFocus={() => setOpen(true)}
//                 onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
//                 placeholder="Search a tool — try “SIP” or “GST”"
//                 aria-label="Search calculators and tools"
//                 autoComplete="off"
//               /> *
//               <button type="submit" className="hero-search-btn">
//                 Search
//               </button>
//             </form>

//             {open && query.trim() && (
//               <ul className="hero-suggest">
//                 {matches.length > 0 ? (
//                   matches.map((tool) => {
//                     const Icon = Icons[tool.icon] || Calculator;
//                     return (
//                       <li key={tool.slug}>
//                         <Link to={`/${tool.slug}`} onClick={() => setOpen(false)}>
//                           <span className="hero-suggest-icon">
//                             <Icon size={18} />
//                           </span>
//                           <span className="hero-suggest-text">
//                             <strong>{tool.name}</strong>
//                             <small>{tool.category}</small>
//                           </span>
//                           <ArrowRight size={16} />
//                         </Link>
//                       </li>
//                     );
//                   })
//                 ) : (
//                   <li className="hero-suggest-empty">
//                     No tool found. Try “EMI”, “tax” or “BMI”.
//                   </li>
//                 )}
//               </ul>
//             )}
//           </div> */}

//           <div className="hero-quick">
//             <span>Popular</span>
//             {quickSearches.map((item) => (
//               <Link key={item.slug} to={`/${item.slug}`}>
//                 {item.label}
//               </Link>
//             ))}
//           </div>

//           {/* BUTTONS */}
//           <div className="hero-buttons">
//             <Link to="/tools" className="hero-btn-primary">
//               {/* <Zap size={20} /> */}
//               Explore All Tools
//               {/* <ArrowRight size={19} /> */}
//             </Link>

//             {/* <a href="#categories" className="hero-btn-secondary">
//               <Grid2X2 size={19} />
//               Browse Categories
//             </a> */}
//           </div>

//           {/* TRUST FEATURES */}
//           <div className="hero-trust">
//             <div className="trust-item">
//               <Zap size={23} />
//               <span>Fast &amp; Reliable</span>
//             </div>
//             <span className="trust-divider"></span>
//             <div className="trust-item">
//               <ShieldCheck size={23} />
//               <span>Privacy Friendly</span>
//             </div>
//             <span className="trust-divider"></span>
//             <div className="trust-item">
//               <Globe size={23} />
//               <span>100% Free</span>
//             </div>
//           </div>
//         </div>

//         {/* RIGHT IMAGE */}
//         <div className="hero-right">
//           <div className="hero-image-bg"></div>
//           <div className="hero-image-container">
//             <img
//               src={`${import.meta.env.BASE_URL}images/hero.png`}
//               alt="CalcHub online calculators and utility tools"
//               className="hero-main-image"
//               fetchPriority="high"
//             />
//           </div>
//         </div>
//       </div>

//       <div className="hero-bottom-shape"></div>
//     </section>
//   );
// }





import React from "react";
import { Link } from "react-router-dom";
import {
  Globe,
  Zap,
  ShieldCheck,
} from "lucide-react";
import "../styles/Hero.css";

const quickSearches = [
  { label: "SIP", slug: "sip-calculator" },
  { label: "GST", slug: "gst-calculator" },
  { label: "Loan EMI", slug: "loan-emi-calculator" },
  { label: "Income Tax", slug: "income-tax-calculator" },
  { label: "BMI", slug: "bmi-calculator" },
  { label: "QR Code", slug: "qr-generator" },
];

export default function Hero() {
  return (
    <section className="calchub-hero" aria-label="CalcHub online calculators">
      <div className="hero-wrapper">

        {/* LEFT CONTENT */}
        <div className="hero-left">

          <h1>
            Free Online
            <br />
            <span className="hero-blue">Calculators</span> &amp;{" "}
            <span className="hero-green">Tools</span>
          </h1>

          <p className="hero-description">
            Calculate anything instantly with CalcHub's free online
            calculators and utility tools. Calculate SIP returns, Loan EMI,
            GST, Income Tax, BMI, Age, Percentage and more. Easy-to-use,
            reliable tools designed for everyday needs in India.
            No signup, no downloads and no hidden charges.
          </p>

          {/* POPULAR CALCULATORS */}
          <div className="hero-quick">
            <span>Popular</span>

            {quickSearches.map((item) => (
              <Link key={item.slug} to={`/${item.slug}`}>
                {item.label}
              </Link>
            ))}
          </div>

          {/* MAIN BUTTON */}
          <div className="hero-buttons">
            <Link
              to="/tools"
              className="hero-btn-primary"
              aria-label="Explore all free online calculators and tools"
            >
              Explore All Tools
            </Link>
          </div>

          {/* TRUST FEATURES */}
          <div className="hero-trust">

            <div className="trust-item">
              <Zap size={23} />
              <span>Fast &amp; Reliable</span>
            </div>

            <span className="trust-divider"></span>

            <div className="trust-item">
              <ShieldCheck size={23} />
              <span>Privacy Friendly</span>
            </div>

            <span className="trust-divider"></span>

            <div className="trust-item">
              <Globe size={23} />
              <span>100% Free</span>
            </div>

          </div>
        </div>

        {/* RIGHT IMAGE */}
        <div className="hero-right">
          <div className="hero-image-bg"></div>

          <div className="hero-image-container">
            <img
              src={`${import.meta.env.BASE_URL}images/hero.png`}
              alt="CalcHub free online calculators including SIP, GST, EMI, BMI and daily utility tools"
              className="hero-main-image"
              fetchPriority="high"
            />
          </div>
        </div>

      </div>

      <div className="hero-bottom-shape"></div>
    </section>
  );
}
