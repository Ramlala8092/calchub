


// import React from "react";
// import { Link } from "react-router-dom";
// import {
//   Gift,
//   Gauge,
//   ShieldCheck,
//   Smartphone,
//   UserX,
//   Target,
//   ArrowRight,
//   RefreshCw,
//   Layers,
//   MousePointerClick,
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
//     icon: RefreshCw,
//     title: "Regularly Updated",
//     text: "We continuously improve our tools to provide a smooth, reliable and better calculation experience.",
//   },
//   {
//     icon: Layers,
//     title: "Multiple Categories",
//     text: "Explore finance, business, education, health and everyday utility tools in one convenient place.",
//   },
//   {
//     icon: MousePointerClick,
//     title: "Simple & Easy to Use",
//     text: "Clear inputs, simple layouts and instant results make every calculation quick and effortless.",
//   },
// ];

// export default function WhyChoose() {
//   return (
//     <section className="ch-section ch-section-alt" id="about">
//       <div className="ch-container">
//         <div className="ch-section-head">
          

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

        
//       </div>
//     </section>
//   );
// }




import React from "react";
import {
  Gift,
  Gauge,
  ShieldCheck,
  UserX,
  Target,
  RefreshCw,
  Layers,
  MousePointerClick,
} from "lucide-react";

const features = [
  {
    icon: Gift,
    title: "100% Free Online Calculators",
    text: "Use every CalcHub calculator and utility tool for free. Calculate SIP returns, loan EMI, GST, BMI and more without premium plans or hidden charges.",
  },
  {
    icon: UserX,
    title: "No Signup or Registration",
    text: "Open any online calculator and start calculating instantly. No account, email address or phone number is required.",
  },
  {
    icon: Gauge,
    title: "Fast and Instant Results",
    text: "Get calculation results quickly with simple inputs and easy-to-understand outputs. No unnecessary waiting or complicated steps.",
  },
  {
    icon: Target,
    title: "Reliable Calculation Methods",
    text: "Our calculators use standard calculation formulas to help you estimate results and understand how different values affect your calculations.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy-Focused Tools",
    text: "CalcHub is designed to make everyday calculations simple while respecting your privacy. Many tools process inputs directly in your browser.",
  },
  {
    icon: RefreshCw,
    title: "Regularly Improved Tools",
    text: "We continuously work to improve our online calculators and utility tools for a smoother, more useful experience.",
  },
  {
    icon: Layers,
    title: "Multiple Calculator Categories",
    text: "Explore finance, business, education, health, mathematics and everyday utility calculators in one convenient place.",
  },
  {
    icon: MousePointerClick,
    title: "Simple and Easy to Use",
    text: "Clear labels, straightforward inputs and simple layouts help beginners and everyday users complete calculations easily.",
  },
];

export default function WhyChoose() {
  return (
    <section
      className="ch-section ch-section-alt"
      id="about"
      aria-labelledby="why-choose-heading"
    >
      <div className="ch-container">
        <div className="ch-section-head">
          <h2 id="why-choose-heading">
            Why Choose Our{" "}
            <span className="hero-green">Free Online Tools</span>
          </h2>

          <p>
            CalcHub brings free online calculators and daily utility tools
            together in one convenient place. From financial and business
            calculations to health, education and mathematics tools,
            find simple solutions for everyday calculations.
          </p>
        </div>

        <div className="ch-feature-grid">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="ch-feature-card">
              <span className="ch-feature-icon" aria-hidden="true">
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


