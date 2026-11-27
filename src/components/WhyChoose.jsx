// import React from "react";
// import { Link } from "react-router-dom";
// import {
//   BadgeIndianRupee,
//   Gift,
//   Gauge,
//   ShieldCheck,
//   Smartphone,
//   UserX,
//   Target,
//   ArrowRight,
// } from "lucide-react";

// const features = [
//   {
//     icon: Gift,
//     title: "100% Free, Forever",
//     text: "Every calculator and utility on CalcHub is free to use. No premium plans, no trial limits and no hidden charges.",
//   },
//   {
//     icon: UserX,
//     title: "No Signup Required",
//     text: "Open a tool and start calculating. We never ask for an account, an email address or a phone number.",
//   },
//   {
//     icon: Gauge,
//     title: "Fast & Instant Results",
//     text: "Results update as you type. There are no page reloads, no waiting and no unnecessary clutter.",
//   },
//   {
//     icon: Target,
//     title: "Accurate Calculations",
//     text: "Our tools use standard, transparent formulas so you can trust the numbers and understand how they are reached.",
//   },
//   {
//     icon: ShieldCheck,
//     title: "Privacy-Focused",
//     text: "Your inputs stay in your browser. We do not ask for personal details to run a calculation.",
//   },
//   {
//     icon: BadgeIndianRupee,
//     title: "Built for India",
//     text: "Rupee formatting, GST with CGST/SGST split, Indian tax regimes and land units, made for how India calculates.",
//   },
// ];

// export default function WhyChoose() {
//   return (
//     <section className="ch-section ch-section-alt" id="about">
//       <div className="ch-container">
//         <div className="ch-section-head">
//           {/* <span className="ch-eyebrow">
//             <ShieldCheck size={15} /> Why CalcHub
//           </span> */}
//           <h2>
//             Why Choose Our <span className="hero-green">Free Tools</span>
//           </h2>
//           <p>
//             CalcHub brings the calculators you need into one clean, ad-light place.
//             Here is what makes our tools simple to trust and easy to use every day.
//           </p>
//         </div>

//         <div className="ch-feature-grid">
//           {features.map(({ icon: Icon, title, text }) => (
//             <div key={title} className="ch-feature-card">
//               <span className="ch-feature-icon">
//                 <Icon size={24} />
//               </span>
//               <h3>{title}</h3>
//               <p>{text}</p>
//             </div>
//           ))}
//         </div>

//         {/* <p className="ch-note">
//           <Smartphone size={17} />
//           Works smoothly on mobile, tablet and desktop.
//           <Link to="/tools">
//             Try a tool now <ArrowRight size={15} />
//           </Link>
//         </p> */}
//       </div>
//     </section>
//   );
// }



import React from "react";
import { Link } from "react-router-dom";
import {
  Gift,
  Gauge,
  ShieldCheck,
  Smartphone,
  UserX,
  Target,
  ArrowRight,
  RefreshCw,
  Layers,
  MousePointerClick,
} from "lucide-react";

const features = [
  {
    icon: Gift,
    title: "100% Free, Forever",
    text: "Every calculator and utility on CalcHub is free to use. No premium plans, no trial limits and no hidden charges.",
  },
  {
    icon: UserX,
    title: "No Signup Required",
    text: "Open a tool and start calculating. We never ask for an account, an email address or a phone number.",
  },
  {
    icon: Gauge,
    title: "Fast & Instant Results",
    text: "Results update as you type. There are no page reloads, no waiting and no unnecessary clutter.",
  },
  {
    icon: Target,
    title: "Accurate Calculations",
    text: "Our tools use standard, transparent formulas so you can trust the numbers and understand how they are reached.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy-Focused",
    text: "Your inputs stay in your browser. We do not ask for personal details to run a calculation.",
  },
  {
    icon: RefreshCw,
    title: "Regularly Updated",
    text: "We continuously improve our tools to provide a smooth, reliable and better calculation experience.",
  },
  {
    icon: Layers,
    title: "Multiple Categories",
    text: "Explore finance, business, education, health and everyday utility tools in one convenient place.",
  },
  {
    icon: MousePointerClick,
    title: "Simple & Easy to Use",
    text: "Clear inputs, simple layouts and instant results make every calculation quick and effortless.",
  },
];

export default function WhyChoose() {
  return (
    <section className="ch-section ch-section-alt" id="about">
      <div className="ch-container">
        <div className="ch-section-head">
          

          <h2>
            Why Choose Our <span className="hero-green">Free Tools</span>
          </h2>

          <p>
            CalcHub brings the calculators you need into one clean, ad-light place.
            Here is what makes our tools simple to trust and easy to use every day.
          </p>
        </div>

        <div className="ch-feature-grid">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="ch-feature-card">
              <span className="ch-feature-icon">
                <Icon size={24} />
              </span>

              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>

        
      </div>
    </section>
  );
}
