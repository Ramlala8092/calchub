import React from "react";
import UniversalFAQ from "./UniversalFAQ";
import { tools } from "../data/tools";

// Home page FAQ – exactly 6 questions, rendered by the shared accordion.
const faqs = [
  {
    q: "Are all CalcHub calculators really free?",
    a: `Yes. All ${tools.length}+ calculators and tools on CalcHub are completely free to use, with no premium tier, trial period or usage limit.`,
  },
  {
    q: "Do I need to create an account or sign up?",
    a: "No. You can open any tool and use it right away. We do not ask for your name, email or phone number to run a calculation.",
  },
  {
    q: "Is my data safe and private?",
    a: "Your inputs are used only to calculate your result in your browser. We do not ask for personal or financial account details, and we do not need them to run any tool.",
  },
  {
    q: "How accurate are the results?",
    a: "Our calculators use standard, widely accepted formulas, so results are reliable for planning and comparison. They are estimates, though. For tax filing, loans or investments, please confirm final figures with your bank, advisor or the official source.",
  },
  {
    q: "Can I use CalcHub on my phone?",
    a: "Absolutely. Every page is fully responsive and works smoothly on mobile, tablet and desktop, with no app to install. You can also switch between light and dark mode from the header.",
  },
  {
    q: "Can I download or share my results?",
    a: "Selected tools, such as the SIP and GST calculators, let you download the result as a PDF or image and share it. We are adding this to more tools over time.",
  },
];

export default function FaqSection() {
  return (
    <UniversalFAQ
      title="Frequently Asked Questions"
      description="Quick answers to the things people ask most about CalcHub"
      faqs={faqs}
    />
  );
}
