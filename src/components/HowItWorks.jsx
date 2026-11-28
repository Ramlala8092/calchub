// import React from "react";
// import { Link } from "react-router-dom";
// import { Search, Keyboard, CheckCircle2, ArrowRight, Zap } from "lucide-react";

// const steps = [
//   {
//     icon: Search,
//     title: "Choose a Tool",
//     text: "Search for what you need or browse by category: finance, business, students, health or daily tools.",
//   },
//   {
//     icon: Keyboard,
//     title: "Enter Your Details",
//     text: "Type in your numbers, such as amount, rate, date or weight. Every field is labelled and easy to understand.",
//   },
//   {
//     icon: CheckCircle2,
//     title: "Get Instant Results",
//     text: "See your answer right away with a clear breakdown. Selected tools also let you download or share the report.",
//   },
// ];

// export default function HowItWorks() {
//   return (
//     <section className="ch-section" id="how-it-works">
//       <div className="ch-container">
//         <div className="ch-section-head">
          
//           <h2>
//             Get Your Answer in <span className="hero-blue">3 Simple Steps</span>
//           </h2>
//           <p>No learning curve and no setup. If you can type a number, you can use CalcHub.</p>
//         </div>

//         <div className="ch-steps">
//           {steps.map(({ icon: Icon, title, text }, i) => (
//             <div key={title} className="ch-step">
//               <div className="ch-step-badge">
//                 {/* <span className="ch-step-num">{i + 1}</span> */}
//                 <span className="ch-step-icon">
//                   <Icon size={28} />
//                 </span>
//               </div>
//               <h3>{title}</h3>
//               <p>{text}</p>
//             </div>
//           ))}
//         </div>

//         <div className="ch-center">
//           <Link to="/tools" className="hero-btn-primary">
//             <Zap size={19} />
//             Start Calculating
//             <ArrowRight size={18} />
//           </Link>
//         </div>
//       </div>
//     </section>
//   );
// }





import React from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Keyboard,
  CheckCircle2,
  ArrowRight,
  Zap,
} from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Choose an Online Calculator",
    text: "Explore CalcHub's free online calculators by category, including finance, business, mathematics, education, health and daily utility tools.",
  },
  {
    icon: Keyboard,
    title: "Enter Your Calculation Details",
    text: "Enter the required values, such as investment amount, interest rate, loan tenure, date, weight or other details using simple input fields.",
  },
  {
    icon: CheckCircle2,
    title: "Get Your Results Instantly",
    text: "View your calculation results with a clear breakdown. Selected calculators also provide options to download or share results.",
  },
];

export default function HowItWorks() {
  return (
    <section
      className="ch-section"
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
    >
      <div className="ch-container">
        <div className="ch-section-head">
          <h2 id="how-it-works-heading">
            How to Use Our{" "}
            <span className="hero-blue">Free Calculators</span>
          </h2>

          <p>
            Using CalcHub is simple. Choose a calculator, enter your
            details and get your results in three easy steps.
            No complicated setup or registration required.
          </p>
        </div>

        <div className="ch-steps">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="ch-step">
              <div className="ch-step-badge">
                <span className="ch-step-icon" aria-hidden="true">
                  <Icon size={28} />
                </span>
              </div>

              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>

        <div className="ch-center">
          <Link
            to="/tools"
            className="hero-btn-primary"
            aria-label="Explore all free online calculators on CalcHub"
          >
            <Zap size={19} />
            Start Calculating
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}

