


// import React from "react";
// import { Link } from "react-router-dom";
// import {
//   Globe,
//   Zap,
//   ShieldCheck,
// } from "lucide-react";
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
//   return (
//     <section className="calchub-hero" aria-label="CalcHub online calculators">
//       <div className="hero-wrapper">

//         {/* LEFT CONTENT */}
//         <div className="hero-left">

//           <h1>
//             Free Online
//             <br />
//             <span className="hero-blue">Calculators</span> &amp;{" "}
//             <span className="hero-green">Tools</span>
//           </h1>

//           <p className="hero-description">
//             Calculate anything instantly with CalcHub's free online
//             calculators and utility tools. Calculate SIP returns, Loan EMI,
//             GST, Income Tax, BMI, Age, Percentage and more. Easy-to-use,
//             reliable tools designed for everyday needs in India.
//             No signup, no downloads and no hidden charges.
//           </p>

//           {/* POPULAR CALCULATORS */}
//           <div className="hero-quick">
//             <span>Popular</span>

//             {quickSearches.map((item) => (
//               <Link key={item.slug} to={`/${item.slug}`}>
//                 {item.label}
//               </Link>
//             ))}
//           </div>

//           {/* MAIN BUTTON */}
//           <div className="hero-buttons">
//             <Link
//               to="/tools"
//               className="hero-btn-primary"
//               aria-label="Explore all free online calculators and tools"
//             >
//               Explore All Tools
//             </Link>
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
//               alt="CalcHub free online calculators including SIP, GST, EMI, BMI and daily utility tools"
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







import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Globe,
  Zap,
  ShieldCheck,
  Calculator,
  TrendingUp,
  HeartPulse,
  GraduationCap,
  Image,
  FileText,
  Briefcase,
  CalendarDays,
  Wallet,
  QrCode,
  Hash,
  Clock,
  Sparkles,
  Coins,
  Users,
  Ruler,
  Lock,
  BookOpen,
  Type,
  Plane,
  BarChart3,
} from "lucide-react";

import "../styles/Hero.css";
import "../styles/HeroToolsCarousel.css";

// ======================================
// HERO TOOL SETTINGS
// ======================================

// जिस टूल को ज्यादा बार दिखाना है उसका slug यहाँ लिखो।
const featuredToolSlug = "loan-emi-calculator";

// Featured tool कितनी अतिरिक्त बार आएगा।
const featuredExtraAppearances = 2;

// हर कितने milliseconds में अगला कार्ड आएगा।
const cardInterval = 3000;

// ======================================
// ALL CALCHUB TOOLS
// ======================================

// Array का पहला tool सबसे पहले दिखाई देगा।
// नया tool जोड़ने के लिए इसी array में एक object add करो।

const heroTools = [
  {
    name: "Algebra Solver",
    slug: "algebra-solver",
    category: "Mathematics",
    description: "Solve algebra equations and simplify mathematical expressions instantly.",
    icon: "calculator",
  },
  {
    name: "Background Remover",
    slug: "background-remover",
    category: "Image & Media",
    description: "Remove image backgrounds easily and create clean transparent images.",
    icon: "image",
  },
  {
    name: "BMI Calculator",
    slug: "bmi-calculator",
    category: "Health",
    description: "Calculate your Body Mass Index and understand your BMI category.",
    icon: "health",
  },
  {
    name: "Calorie & BMR Calculator",
    slug: "calorie-bmr-calculator",
    category: "Health",
    description: "Estimate your daily calorie requirements and basal metabolic rate.",
    icon: "health",
  },
  {
    name: "CGPA Converter",
    slug: "cgpa-converter",
    category: "Students",
    description: "Convert CGPA into percentage with a simple calculation.",
    icon: "education",
  },
  {
    name: "College Attendance Calculator",
    slug: "college-attendance-calculator",
    category: "Students",
    description: "Calculate attendance percentage and required classes to attend.",
    icon: "education",
  },
  {
    name: "Credit Card Interest Calculator",
    slug: "credit-card-interest-calculator",
    category: "Finance",
    description: "Estimate credit card interest and outstanding payment amounts.",
    icon: "wallet",
  },
  {
    name: "Currency Converter",
    slug: "currency-converter",
    category: "Finance",
    description: "Convert currencies and calculate exchange values.",
    icon: "wallet",
  },
  {
    name: "Date Difference Calculator",
    slug: "date-difference-calculator",
    category: "Daily Utilities",
    description: "Find the exact difference between two dates.",
    icon: "calendar",
  },
  {
    name: "Discount Calculator",
    slug: "discount-calculator",
    category: "Business",
    description: "Calculate discounts, savings and final selling prices.",
    icon: "calculator",
  },
  {
    name: "Electricity Bill Calculator",
    slug: "electricity-bill-calculator",
    category: "Daily Utilities",
    description: "Estimate your electricity bill using units consumed.",
    icon: "zap",
  },
  {
    name: "EPF & NPS Calculator",
    slug: "epf-nps-calculator",
    category: "Finance",
    description: "Estimate your retirement savings and investment growth.",
    icon: "wallet",
  },
  {
    name: "Event Budget Planner",
    slug: "event-budget-planner",
    category: "Business",
    description: "Plan event expenses and manage your total event budget.",
    icon: "calendar",
  },
  {
    name: "Exact Age Calculator",
    slug: "age-calculator",
    category: "Daily Utilities",
    description: "Calculate your exact age in years, months and days.",
    icon: "calendar",
  },
  {
    name: "FD Calculator",
    slug: "fd-calculator",
    category: "Finance",
    description: "Calculate fixed deposit maturity amount and interest earnings.",
    icon: "wallet",
  },
  {
    name: "Fraction Calculator",
    slug: "fraction-calculator",
    category: "Mathematics",
    description: "Add, subtract, multiply and divide fractions easily.",
    icon: "calculator",
  },
  {
    name: "Fuel Cost Calculator",
    slug: "fuel-cost-mileage-calculator",
    category: "Daily Utilities",
    description: "Calculate fuel expenses and vehicle mileage for your trips.",
    icon: "calculator",
  },
  {
    name: "Gold & Silver Calculator",
    slug: "gold-silver-calculator",
    category: "Finance",
    description: "Calculate gold and silver prices based on weight and rate.",
    icon: "coins",
  },
  {
    name: "Gratuity Calculator",
    slug: "gratuity-calculator",
    category: "Finance",
    description: "Estimate your gratuity amount based on salary and service.",
    icon: "wallet",
  },
  {
    name: "Group Expense Splitter",
    slug: "group-expense-splitter",
    category: "Daily Utilities",
    description: "Split shared expenses fairly among friends and groups.",
    icon: "users",
  },
  {
    name: "GST Calculator",
    slug: "gst-calculator",
    category: "Business",
    description: "Calculate GST amounts, inclusive prices and exclusive prices.",
    icon: "calculator",
  },
  {
    name: "Home Loan Eligibility Calculator",
    slug: "home-loan-eligibility-calculator",
    category: "Finance",
    description: "Estimate your home loan eligibility using income and expenses.",
    icon: "wallet",
  },
  {
    name: "HRA Exemption Calculator",
    slug: "hra-exemption-calculator",
    category: "Finance",
    description: "Calculate your eligible HRA tax exemption.",
    icon: "calculator",
  },
  {
    name: "Image Compressor",
    slug: "image-compressor",
    category: "Image & Media",
    description: "Compress images and reduce file sizes without unnecessary quality loss.",
    icon: "image",
  },
  {
    name: "Income Tax Calculator",
    slug: "income-tax-calculator",
    category: "Finance",
    description: "Estimate income tax under the applicable Indian tax regime.",
    icon: "wallet",
  },
  {
    name: "Indian Land Unit Converter",
    slug: "indian-land-unit-converter",
    category: "Daily Utilities",
    description: "Convert Indian land measurements between traditional units.",
    icon: "ruler",
  },
  {
    name: "Inflation Calculator",
    slug: "inflation-calculator",
    category: "Finance",
    description: "Understand how inflation changes the purchasing power of money.",
    icon: "trending",
  },
  {
    name: "In-Hand Salary Calculator",
    slug: "in-hand-salary-calculator",
    category: "Finance",
    description: "Estimate your monthly take-home salary after deductions.",
    icon: "wallet",
  },
  {
    name: "Janam Kundli Generator",
    slug: "janam-kundli",
    category: "Astrology",
    description: "Generate your birth chart using birth date, time and location.",
    icon: "sparkles",
  },
  {
    name: "Kundli Milan",
    slug: "kundli-milan",
    category: "Astrology",
    description: "Check horoscope compatibility and Guna Milan.",
    icon: "sparkles",
  },
  {
    name: "Loan EMI Calculator",
    slug: "loan-emi-calculator",
    category: "Finance",
    description: "Calculate monthly loan EMI, total interest and repayment amount.",
    icon: "calculator",
  },
  {
    name: "Lumpsum Calculator",
    slug: "lumpsum-calculator",
    category: "Finance",
    description: "Estimate future returns on a one-time investment.",
    icon: "trending",
  },
  {
    name: "Marriage Biodata Maker",
    slug: "marriage-biodata-maker",
    category: "Personal Tools",
    description: "Create a professional marriage biodata with ready-made templates.",
    icon: "file",
  },
  {
    name: "Matrix Calculator",
    slug: "matrix-calculator",
    category: "Mathematics",
    description: "Perform matrix addition, subtraction and multiplication.",
    icon: "calculator",
  },
  {
    name: "Ovulation Period Tracker",
    slug: "ovulation-period-tracker",
    category: "Health",
    description: "Estimate ovulation dates and fertile windows using cycle information.",
    icon: "health",
  },
  {
    name: "Password Generator",
    slug: "password-generator",
    category: "Daily Utilities",
    description: "Generate strong and secure random passwords instantly.",
    icon: "lock",
  },
  {
    name: "PDF Tools",
    slug: "pdf-tools",
    category: "PDF Tools",
    description: "Manage PDF documents with useful online PDF utilities.",
    icon: "file",
  },
  {
    name: "Percentage Calculator",
    slug: "percentage-calculator",
    category: "Mathematics",
    description: "Calculate percentages, percentage increases and decreases.",
    icon: "calculator",
  },
  {
    name: "Personal Muhurat Finder",
    slug: "personal-muhurat-finder",
    category: "Astrology",
    description: "Find auspicious timings for important personal activities.",
    icon: "sparkles",
  },
  {
    name: "Photo Sheet Maker",
    slug: "photo-sheet-maker",
    category: "Image & Media",
    description: "Arrange multiple photos into a printable photo sheet.",
    icon: "image",
  },
  {
    name: "Pomodoro Study Planner",
    slug: "pomodoro-study-planner",
    category: "Students",
    description: "Manage focused study sessions with Pomodoro timing.",
    icon: "clock",
  },
  {
    name: "PPF Calculator",
    slug: "ppf-calculator",
    category: "Finance",
    description: "Estimate PPF maturity value and long-term returns.",
    icon: "wallet",
  },
  {
    name: "Pregnancy Due Date Calculator",
    slug: "pregnancy-due-date-calculator",
    category: "Health",
    description: "Estimate a pregnancy due date using the provided date.",
    icon: "health",
  },
  {
    name: "Prime Number Checker",
    slug: "prime-number-checker",
    category: "Mathematics",
    description: "Check whether a number is prime or composite.",
    icon: "calculator",
  },
  {
    name: "Profit Margin Calculator",
    slug: "profit-margin-markup-calculator",
    category: "Business",
    description: "Calculate profit, markup and profit margin percentages.",
    icon: "trending",
  },
  {
    name: "QR Code Generator",
    slug: "qr-generator",
    category: "Daily Utilities",
    description: "Create custom QR codes for links, text and other information.",
    icon: "qr",
  },
  {
    name: "Quadratic Equation Solver",
    slug: "quadratic-equation-solver",
    category: "Mathematics",
    description: "Solve quadratic equations and find their roots.",
    icon: "calculator",
  },
  {
    name: "Random Picker",
    slug: "random-picker",
    category: "Daily Utilities",
    description: "Pick random names, numbers or items with one click.",
    icon: "sparkles",
  },
  {
    name: "RD Calculator",
    slug: "rd-calculator",
    category: "Finance",
    description: "Calculate recurring deposit maturity and interest.",
    icon: "wallet",
  },
  {
    name: "Resume Maker",
    slug: "resume-maker",
    category: "Career",
    description: "Create a professional resume using simple ready-made templates.",
    icon: "file",
  },
  {
    name: "Salary Hike Calculator",
    slug: "salary-hike-ctc-calculator",
    category: "Finance",
    description: "Calculate salary hikes, percentage increases and revised CTC.",
    icon: "trending",
  },
  {
    name: "Scientific Calculator",
    slug: "scientific-calculator",
    category: "Mathematics",
    description: "Perform advanced scientific and mathematical calculations.",
    icon: "calculator",
  },
  {
    name: "Simple & Compound Interest",
    slug: "simple-compound-interest-calculator",
    category: "Finance",
    description: "Calculate simple interest and compound interest.",
    icon: "wallet",
  },
  {
    name: "SIP Calculator",
    slug: "sip-calculator",
    category: "Finance",
    description: "Estimate potential returns on your monthly SIP investment.",
    icon: "trending",
  },
  {
    name: "Split Bill & Tip Calculator",
    slug: "split-bill-tip-calculator",
    category: "Daily Utilities",
    description: "Split restaurant bills and calculate tips among friends.",
    icon: "users",
  },
  {
    name: "Stamp Duty Calculator",
    slug: "stamp-duty-calculator",
    category: "Finance",
    description: "Estimate stamp duty and registration charges.",
    icon: "file",
  },
  {
    name: "AI Study Notes Maker",
    slug: "study-notes-tool",
    category: "Students",
    description: "Generate useful study notes from your topics with AI.",
    icon: "book",
  },
  {
    name: "SWP Calculator",
    slug: "swp-calculator",
    category: "Finance",
    description: "Estimate withdrawals and remaining investment balance.",
    icon: "trending",
  },
  {
    name: "Text Case Converter",
    slug: "text-case-converter",
    category: "Text & Writing",
    description: "Convert text into uppercase, lowercase and other formats.",
    icon: "type",
  },
  {
    name: "Timetable Generator",
    slug: "timetable-generator",
    category: "Students",
    description: "Create an organized and easy-to-follow study timetable.",
    icon: "calendar",
  },
  {
    name: "Time Zone Converter",
    slug: "time-zone-converter",
    category: "Daily Utilities",
    description: "Compare local times across different time zones.",
    icon: "clock",
  },
  {
    name: "Universal Unit Converter",
    slug: "universal-unit-converter",
    category: "Daily Utilities",
    description: "Convert length, weight, temperature and other units.",
    icon: "ruler",
  },
  {
    name: "Water Intake Calculator",
    slug: "water-intake-calculator",
    category: "Health",
    description: "Estimate your daily water intake requirement.",
    icon: "health",
  },
  {
    name: "Word & Character Counter",
    slug: "word-character-counter",
    category: "Text & Writing",
    description: "Count words, characters, sentences and paragraphs.",
    icon: "type",
  },
];

// ======================================
// ICON COLLECTION
// ======================================

const toolIcons = {
  calculator: Calculator,
  trending: TrendingUp,
  health: HeartPulse,
  education: GraduationCap,
  image: Image,
  file: FileText,
  wallet: Wallet,
  qr: QrCode,
  calendar: CalendarDays,
  zap: Zap,
  coins: Coins,
  users: Users,
  ruler: Ruler,
  lock: Lock,
  book: BookOpen,
  type: Type,
  clock: Clock,
  sparkles: Sparkles,
};

// ======================================
// POPULAR SEARCHES
// ======================================

const quickSearches = [
  { label: "SIP", slug: "sip-calculator" },
  { label: "GST", slug: "gst-calculator" },
  { label: "Loan EMI", slug: "loan-emi-calculator" },
  { label: "Income Tax", slug: "income-tax-calculator" },
  { label: "BMI", slug: "bmi-calculator" },
  { label: "QR Code", slug: "qr-generator" },
];

// ======================================
// HERO COMPONENT
// ======================================

export default function Hero() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Normal order + extra featured appearances.
  const rotationTools = useMemo(() => {
    const featuredTool = heroTools.find(
      (tool) => tool.slug === featuredToolSlug
    );

    if (!featuredTool) {
      return heroTools;
    }

    return [
      ...heroTools,
      ...Array.from(
        { length: featuredExtraAppearances },
        () => featuredTool
      ),
    ];
  }, []);

  // Automatically change card.
  useEffect(() => {
    if (isPaused || rotationTools.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((previous) => (previous + 1) % rotationTools.length);
    }, cardInterval);

    return () => clearInterval(interval);
  }, [isPaused, rotationTools.length]);

  // Current tool.
  const currentTool = rotationTools[currentIndex] || heroTools[0];

  const ToolIcon =
    toolIcons[currentTool.icon] || Calculator;

  return (
    <section
      className="calchub-hero"
      aria-label="CalcHub online calculators"
    >
      <div className="hero-wrapper">

        {/* LEFT CONTENT - EXISTING DESIGN */}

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

        {/* RIGHT SIDE - AUTOMATIC TOOL CARDS */}

        <div
          className="hero-right hero-tool-carousel"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >

          <div className="hero-image-bg"></div>

          <Link
            to={`/${currentTool.slug}`}
            className="hero-tool-card"
            key={`${currentTool.slug}-${currentIndex}`}
            aria-label={`Open ${currentTool.name}`}
          >

            {/* CARD TOP */}

            <div className="hero-card-top">

              <div className="hero-card-category">
                <div className="hero-card-icon">
                  <ToolIcon size={27} strokeWidth={2.2} />
                </div>

                <span>{currentTool.category}</span>
              </div>

              <span className="hero-card-free">
                FREE
              </span>

            </div>

            {/* CARD CONTENT */}

            <div className="hero-card-content">

              <span className="hero-card-brand">
                CALCHUB • FEATURED TOOL
              </span>

              <h2>{currentTool.name}</h2>

              <p>{currentTool.description}</p>

            </div>

            {/* CARD BOTTOM */}

            <div className="hero-card-footer">

              <div className="hero-card-feature">
                <BarChart3 size={23} />
                <span>Simple</span>
                <span className="hero-card-dot">•</span>
                <span>Fast</span>
                <span className="hero-card-dot">•</span>
                <span>Free</span>
              </div>

              <div className="hero-card-brand-bottom">
                CALCHUB TOOLS
              </div>

            </div>

          </Link>

        </div>

      </div>

      <div className="hero-bottom-shape"></div>

    </section>
  );
}






