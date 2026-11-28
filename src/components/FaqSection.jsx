// import React from "react";
// import UniversalFAQ from "./UniversalFAQ";
// import { tools } from "../data/tools";

// // Home page FAQ – exactly 6 questions, rendered by the shared accordion.
// const faqs = [
//   {
//     q: "Are all CalcHub calculators really free?",
//     a: `Yes. All ${tools.length}+ calculators and tools on CalcHub are completely free to use, with no premium tier, trial period or usage limit.`,
//   },
//   {
//     q: "Do I need to create an account or sign up?",
//     a: "No. You can open any tool and use it right away. We do not ask for your name, email or phone number to run a calculation.",
//   },
//   {
//     q: "Is my data safe and private?",
//     a: "Your inputs are used only to calculate your result in your browser. We do not ask for personal or financial account details, and we do not need them to run any tool.",
//   },
//   {
//     q: "How accurate are the results?",
//     a: "Our calculators use standard, widely accepted formulas, so results are reliable for planning and comparison. They are estimates, though. For tax filing, loans or investments, please confirm final figures with your bank, advisor or the official source.",
//   },
//   {
//     q: "Can I use CalcHub on my phone?",
//     a: "Absolutely. Every page is fully responsive and works smoothly on mobile, tablet and desktop, with no app to install. You can also switch between light and dark mode from the header.",
//   },
//   {
//     q: "Can I download or share my results?",
//     a: "Selected tools, such as the SIP and GST calculators, let you download the result as a PDF or image and share it. We are adding this to more tools over time.",
//   },
// ];

// export default function FaqSection() {
//   return (
//     <UniversalFAQ
//       title="Frequently Asked Questions"
//       description="Quick answers to the things people ask most about CalcHub"
//       faqs={faqs}
//     />
//   );
// }





import React from "react";
import UniversalFAQ from "./UniversalFAQ";
import { tools } from "../data/tools";

// Homepage FAQs – 6 questions.
const faqs = [
  {
    q: "Are all CalcHub online calculators free to use?",
    a: `Yes. All ${tools.length}+ calculators and utility tools on CalcHub are free to use. There is no premium subscription, trial period or usage limit.`,
  },
  {
    q: "Which calculators and tools are available on CalcHub?",
    a: "CalcHub offers online calculators for SIP, loan EMI, GST, income tax, BMI, age, percentage, investments, education, mathematics and everyday utility tasks. You can explore different categories on the All Tools page.",
  },
  {
    q: "Do I need to create an account to use CalcHub?",
    a: "No. You can open a calculator and start using it immediately. No registration, account or login is required to perform calculations.",
  },
  {
    q: "Are CalcHub calculator results accurate?",
    a: "Our calculators use standard calculation formulas to provide useful estimates for planning and comparison. Actual results may vary depending on applicable rules, rates and individual circumstances. For financial, tax or investment decisions, verify the final figures with an appropriate professional or official source.",
  },
  {
    q: "Can I use CalcHub calculators on my mobile phone?",
    a: "Yes. CalcHub is designed for mobile phones, tablets and desktop computers. You can use the online calculators directly in your browser without installing an app.",
  },
  {
    q: "Can I download or share calculator results?",
    a: "Selected CalcHub tools provide options to download or share results. Available options depend on the individual calculator. Check the calculator page for its supported features.",
  },
];

export default function FaqSection() {
  return (
    <section aria-label="Frequently asked questions">
      <UniversalFAQ
        title="Frequently Asked Questions"
        description="Find answers about free online calculators, available tools, privacy, accuracy and using CalcHub."
        faqs={faqs}
      />
    </section>
  );
}