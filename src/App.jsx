
import { Routes, Route } from "react-router-dom";
import GlobalScrollReveal from "./components/GlobalScrollReveal";
import SEOManager from "./components/SEOManager";

import Home from "./pages/Home";
import ToolsPage from "./pages/ToolsPage";
import AboutPage from "./pages/AboutPage";
import { PrivacyPolicy, TermsPage, DisclaimerPage, ContactPage, NotFoundPage } from "./pages/InfoPages";

import GstCalculator from "./calculators/GstCalculator";
import ScientificCalculator from "./calculators/ScientificCalculator";
import FractionCalculator from "./calculators/FractionCalculator";
import AlgebraSolver from "./calculators/AlgebraSolver";
import QuadraticEquationSolver from "./calculators/QuadraticEquationSolver";
import MatrixCalculator from "./calculators/MatrixCalculator";
import PrimeNumberChecker from "./calculators/PrimeNumberChecker";



import LoanEmiCalculator from "./calculators/LoanEmiCalculator";
import SipCalculator from "./calculators/SipCalculator";
import LumpsumCalculator from "./calculators/LumpsumCalculator";
import SwpCalculator from "./calculators/SwpCalculator";
import FdCalculator from "./calculators/FdCalculator";
import TimetableGenerator from "./calculators/TimetableGenerator";
import StrongPasswordGenerator from "./calculators/PasswordGenerator";
import WordCounter from "./calculators/WordCharacterCounter";
import IndianLandUnitConverter from "./calculators/IndianLandUnitConverter";
import ImageCompressor from "./calculators/ImageCompressor";
import BackgroundRemover from "./calculators/BackgroundRemover";
import PhotoSheetMaker from "./calculators/PhotoSheetMaker";
import QrGenerator from "./calculators/QrGenerator";
import OvulationPeriodTracker from "./calculators/OvulationPeriodTracker";
import PregnancyDueDateCalculator from "./calculators/PregnancyDueDateCalculator";
import WaterIntakeCalculator from "./calculators/WaterIntakeCalculator";
import CalorieBMRCalculator from "./calculators/CalorieBMRCalculator";
import BMICalculator from "./calculators/BMICalculator";
import DateDifferenceCalculator from "./calculators/DateDifferenceCalculator";
import CollegeAttendanceCalculator from "./calculators/CollegeAttendanceCalculator";
import CGPAConverter from "./calculators/CGPAConverter";
import PercentageCalculator from "./calculators/PercentageCalculator";
import ExactAgeCalculator from "./calculators/ExactAgeCalculator";
import ElectricityBillCalculator from "./calculators/ElectricityBillCalculator";
import FuelCostMileageCalculator from "./calculators/FuelCostMileageCalculator";
import SplitBillTipCalculator from "./calculators/SplitBillTipCalculator";
import ProfitMarginMarkupCalculator from "./calculators/ProfitMarginMarkupCalculator";
import DiscountCalculator from "./calculators/DiscountCalculator";
import InflationCalculator from "./calculators/InflationCalculator";
import GratuityCalculator from "./calculators/GratuityCalculator";
import IncomeTaxCalculator from "./calculators/IncomeTaxCalculator";
import InHandSalaryCalculator from "./calculators/InHandSalaryCalculator";
import SimpleCompoundInterestCalculator from "./calculators/SimpleCompoundInterestCalculator";
import PPFCalculator from "./calculators/PPFCalculator";
import RDCalculator from "./calculators/RDCalculator";
import ResumeMaker from "./calculators/ResumeMaker";


import HomeLoanEligibilityCalculator from "./calculators/HomeLoanEligibilityCalculator";
import HraExemptionCalculator from "./calculators/HraExemptionCalculator";
import StampDutyCalculator from "./calculators/StampDutyCalculator";
import EpfNpsCalculator from "./calculators/EpfNpsCalculator";
import CreditCardInterestCalculator from "./calculators/CreditCardInterestCalculator";
import SalaryHikeCtcCalculator from "./calculators/SalaryHikeCtcCalculator";
import CurrencyConverter from "./calculators/CurrencyConverter";
import GoldSilverCalculator from "./calculators/GoldSilverCalculator";
import GroupExpenseSplitter from "./calculators/GroupExpenseSplitter";
import EventBudgetPlanner from "./calculators/EventBudgetPlanner";
import PomodoroStudyPlanner from "./calculators/PomodoroStudyPlanner";
import UniversalUnitConverter from "./calculators/UniversalUnitConverter";
import TimeZoneConverter from "./calculators/TimeZoneConverter";
import RandomPicker from "./calculators/RandomPicker";
import TextCaseConverter from "./calculators/TextCaseConverter";
import PdfTools from "./calculators/PdfTools";
import MarriageBiodataMaker from "./calculators/MarriageBiodataMaker";
import { biodataLanding } from "./data/biodataLanding";
import KundliMilan from "./calculators/KundliMilan";
import JanamKundli from "./calculators/JanamKundli";
import PersonalMuhuratFinder from "./calculators/PersonalMuhuratFinder";
import StudyNotesTool from "./calculators/StudyNotesTool";
import ScrollToTop from "./components/ScrollToTop";
import { tools } from "./data/tools";
import VideoMakerTool from './calculators/VideoMakerTool';

// Load all placeholder calculator pages
const placeholderModules = import.meta.glob(
  "./calculators/placeholders/*.jsx",
  {
    eager: true,
    import: "default",
  }
);

export default function App() {
  return (
    <>
      <ScrollToTop />
      <GlobalScrollReveal />
      <SEOManager />

      <Routes>
        {/* Home Page */}
        <Route path="/" element={<Home />} />

        {/* About Page */}
        <Route path="/about" element={<AboutPage />} />

        {/* Footer pages */}
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/disclaimer" element={<DisclaimerPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* All Tools Page */}
        <Route path="/tools" element={<ToolsPage />} />

        {/* Calculator Pages */}


        <Route
          path="/gst-calculator"
          element={<GstCalculator />}
        />



        {/* New Mathematics Calculators */}
        <Route path="/scientific-calculator" element={<ScientificCalculator />} />
        <Route path="/fraction-calculator" element={<FractionCalculator />} />
        <Route path="/algebra-solver" element={<AlgebraSolver />} />
        <Route path="/quadratic-equation-solver" element={<QuadraticEquationSolver />} />
        <Route path="/matrix-calculator" element={<MatrixCalculator />} />
        <Route path="/prime-number-checker" element={<PrimeNumberChecker />} />


        <Route path="/loan-emi-calculator" element={<LoanEmiCalculator />} />
        <Route path="/sip-calculator" element={<SipCalculator />} />
        <Route path="/lumpsum-calculator" element={<LumpsumCalculator />} />
        <Route path="/swp-calculator" element={<SwpCalculator />} />
        <Route path="/fd-calculator" element={<FdCalculator />} />
        <Route path="/timetable-generator" element={<TimetableGenerator />} />
        <Route path="/word-counter" element={<WordCounter />} />
        <Route path="/password-generator" element={<StrongPasswordGenerator />} />
        <Route path="/unit-converter" element={<IndianLandUnitConverter />} />
        <Route path="/image-compressor" element={<ImageCompressor />} />
        <Route path="/background-remover" element={<BackgroundRemover />} />
        <Route path="/photo-sheet-maker" element={<PhotoSheetMaker />} />
        <Route path="/qr-generator" element={<QrGenerator />} />
        <Route path="/ovulation-calculator" element={<OvulationPeriodTracker />} />
        <Route path="/pregnancy-due-date-calculator" element={<PregnancyDueDateCalculator />} />
        <Route path="/water-intake-calculator" element={<WaterIntakeCalculator />} />
        <Route path="/calorie-calculator" element={<CalorieBMRCalculator />} />
        <Route path="/bmi-calculator" element={<BMICalculator />} />
        <Route path="/date-difference-calculator" element={<DateDifferenceCalculator />} />
        <Route path="/attendance-calculator" element={<CollegeAttendanceCalculator />} />
        <Route path="/cgpa-calculator" element={<CGPAConverter />} />
        <Route path="/percentage-calculator" element={<PercentageCalculator />} />
        <Route path="/age-calculator" element={<ExactAgeCalculator />} />
        <Route path="/electricity-calculator" element={<ElectricityBillCalculator />} />
        <Route path="/fuel-cost-calculator" element={<FuelCostMileageCalculator />} />
        <Route path="/split-bill-calculator" element={<SplitBillTipCalculator />} />
        <Route path="/profit-margin-calculator" element={<ProfitMarginMarkupCalculator />} />
        <Route path="/discount-calculator" element={<DiscountCalculator />} />
        <Route path="/inflation-calculator" element={<InflationCalculator />} />
        <Route path="/gratuity-calculator" element={<GratuityCalculator />} />
        <Route path="/income-tax-calculator" element={<IncomeTaxCalculator />} />
        <Route path="/salary-calculator" element={<InHandSalaryCalculator />} />
        <Route path="/interest-calculator" element={<SimpleCompoundInterestCalculator />} />
        <Route path="/ppf-calculator" element={<PPFCalculator />} />
        <Route path="/rd-calculator" element={<RDCalculator />} />
        <Route
          path="/invitation-video-maker"
          element={<VideoMakerTool />}
        />

        <Route
          path="/video-maker"
          element={<VideoMakerTool />}
        />


        {/* New tools */}
        <Route path="/home-loan-eligibility-calculator" element={<HomeLoanEligibilityCalculator />} />
        <Route path="/hra-exemption-calculator" element={<HraExemptionCalculator />} />
        <Route path="/stamp-duty-calculator" element={<StampDutyCalculator />} />
        <Route path="/epf-nps-calculator" element={<EpfNpsCalculator />} />
        <Route path="/credit-card-interest-calculator" element={<CreditCardInterestCalculator />} />
        <Route path="/salary-hike-calculator" element={<SalaryHikeCtcCalculator />} />
        <Route path="/currency-converter" element={<CurrencyConverter />} />
        <Route path="/gold-silver-calculator" element={<GoldSilverCalculator />} />
        <Route path="/group-expense-splitter" element={<GroupExpenseSplitter />} />
        <Route path="/event-budget-planner" element={<EventBudgetPlanner />} />
        <Route path="/pomodoro-study-planner" element={<PomodoroStudyPlanner />} />
        <Route path="/universal-unit-converter" element={<UniversalUnitConverter />} />
        <Route path="/time-zone-converter" element={<TimeZoneConverter />} />
        <Route path="/random-picker" element={<RandomPicker />} />
        <Route path="/text-case-converter" element={<TextCaseConverter />} />
        <Route path="/pdf-tools" element={<PdfTools />} />
        <Route path="/marriage-biodata-maker" element={<MarriageBiodataMaker />} />
        <Route path="/resume-maker" element={<ResumeMaker />} />
        {/* SEO landing pages for the biodata maker */}
        {biodataLanding.map((page) => (
          <Route key={page.slug} path={`/${page.slug}`} element={<MarriageBiodataMaker landing={page} />} />
        ))}
        <Route path="/kundli-milan" element={<KundliMilan />} />
        <Route path="/janam-kundli" element={<JanamKundli />} />
        <Route path="/personal-muhurat-finder" element={<PersonalMuhuratFinder />} />
        <Route path="/ai-study-notes" element={<StudyNotesTool />} />
        {/* <Route path="/new-year-wishes-maker" element={<NewYearWishesMaker />} /> */}

        {/* Other Calculator Pages */}
        {tools
          .filter(
            (tool) =>
              ![
                "sip-calculator",
                "gst-calculator",
                "qr-generator",
                "scientific-calculator",
                "fraction-calculator",
                "algebra-solver",
                "quadratic-equation-solver",
                "matrix-calculator",
                "prime-number-checker",
                "background-remover",
                "photo-sheet-maker",
                "home-loan-eligibility-calculator",
                "hra-exemption-calculator",
                "stamp-duty-calculator",
                "epf-nps-calculator",
                "credit-card-interest-calculator",
                "salary-hike-calculator",
                "currency-converter",
                "gold-silver-calculator",
                "group-expense-splitter",
                "event-budget-planner",
                "pomodoro-study-planner",
                "universal-unit-converter",
                "time-zone-converter",
                "random-picker",
                "resume-maker",
                "text-case-converter",
                "pdf-tools",
                "marriage-biodata-maker",
              ].includes(tool.slug)
          )
          .map((tool) => {
            const Page =
              placeholderModules[
              `./calculators/placeholders/${tool.slug}.jsx`
              ];

            if (!Page) {
              console.warn(
                `Page not found for: ${tool.slug}`
              );
              return null;
            }

            return (
              <Route
                key={tool.slug}
                path={`/${tool.slug}`}
                element={<Page />}
              />
            );
          })}

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
