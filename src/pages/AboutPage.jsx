import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  Gauge,
  Heart,
  Lock,
  Smartphone,
  Sparkles,
  Target,
  Wallet,
} from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import UniversalFAQ from "../components/UniversalFAQ";
import { tools } from "../data/tools";
import "../styles/Home.css";
import "../styles/Footer.css";
import "../styles/Shared.css";

const aboutFaqs = [
  {
    q: "What is CalcHub India?",
    a: "CalcHub India is a free collection of online calculators and everyday utility tools for finance, business, students, health and mathematics, designed around how people in India actually calculate.",
  },
  {
    q: "Who builds and maintains CalcHub?",
    a: "CalcHub is built and maintained by a small independent team that cares about simple, accurate and fast tools. We keep improving existing calculators and adding new ones based on what people ask for.",
  },
  {
    q: "Is CalcHub really free to use?",
    a: "Yes. Every calculator is free with no sign-up, no trial period and no usage limits. You can open a tool and start calculating straight away.",
  },
  {
    q: "How do you keep the calculators accurate?",
    a: "We use standard, widely accepted formulas and show the formula or method on each tool page. Results are estimates meant for planning, so please verify important figures with an official source or a qualified professional.",
  },
  {
    q: "Do you store the numbers I enter?",
    a: "No. Calculations run in your browser and we do not ask for personal or financial account details. Only your light or dark theme preference is saved, and it stays on your own device.",
  },
  {
    q: "How can I suggest a new tool or report a problem?",
    a: "Use the Contact Us link in the footer to tell us which calculator you would like to see or which result looks wrong. Every suggestion is read and helps us prioritise what to build next.",
  },
];

const values = [
  { icon: Gauge, title: "Fast and simple", text: "Open a tool, enter your numbers and see the result instantly. No clutter, no waiting, no learning curve." },
  { icon: BadgeCheck, title: "Accurate by design", text: "Standard formulas, clear assumptions and visible methods, so you can understand how every result is produced." },
  { icon: Lock, title: "Private by default", text: "No account and no personal data required. Your inputs are used to calculate your result in your browser." },
  { icon: Smartphone, title: "Works everywhere", text: "A responsive layout that feels the same on phone, tablet and desktop, in both light and dark mode." },
  { icon: Wallet, title: "Built for India", text: "Rupee formatting, GST, EMI, PPF, income tax, land units and other tools tailored to Indian use cases." },
  { icon: Heart, title: "Free for everyone", text: "No paywalls and no premium tier. Useful tools should be available to students, families and small businesses alike." },
];

export default function AboutPage() {
  useEffect(() => {
    document.title = "About CalcHub India — Free Online Calculators & Tools";
    window.scrollTo(0, 0);
  }, []);

  const categories = [...new Set(tools.map((t) => t.category))].map((name) => ({
    name,
    count: tools.filter((t) => t.category === name).length,
  }));

  return (
    <div className="about-page">
      <Header />

      <main>
        {/* HERO */}
        <section className="about-hero">
          <div className="about-wrap">
            <span className="about-eyebrow">
              <Sparkles size={15} /> About CalcHub India
            </span>
            <h1>
              Smart calculators for <span className="hero-blue">everyday</span> decisions
            </h1>
            <p className="about-lead">
              CalcHub India brings together free, fast and easy-to-use calculators for your money,
              studies, business and health, so you can get a reliable answer in seconds and move on
              with your day.
            </p>
            <div className="about-cta">
              <Link to="/tools" className="about-btn">
                Explore all tools <ArrowRight size={18} />
              </Link>
              <Link to="/sip-calculator" className="about-btn about-btn-ghost">
                Try the SIP calculator
              </Link>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="about-section">
          <div className="about-wrap">
            <div className="about-stats">
              <div className="about-stat"><strong>{tools.length}+</strong><span>Free tools</span></div>
              <div className="about-stat"><strong>{categories.length}</strong><span>Categories</span></div>
              <div className="about-stat"><strong>₹0</strong><span>Cost, always</span></div>
              <div className="about-stat"><strong>0</strong><span>Sign-ups needed</span></div>
            </div>
          </div>
        </section>

        {/* STORY */}
        <section className="about-section about-section-alt">
          <div className="about-wrap about-story">
            <div>
              <h2>Our story</h2>
              <p>
                Everyday calculations such as a loan EMI, a SIP target, GST on an invoice or a
                CGPA conversion should not need a spreadsheet or a confusing website full of ads.
                CalcHub India started with a simple idea: put the calculators people actually use
                in one clean place, built around Indian formats, rules and rupees.
              </p>
              <p>
                Today CalcHub covers finance, business, student, health and maths tools, and we
                keep adding more based on feedback from the people who use them.
              </p>
            </div>
            <div className="about-story-card">
              <ul>
                <li><Target size={20} /> <span><strong>Our mission:</strong> make everyday calculations simple, accurate and accessible to everyone.</span></li>
                <li><Calculator size={20} /> <span><strong>What we offer:</strong> {tools.length}+ calculators with clear formulas and downloadable results.</span></li>
                <li><Lock size={20} /> <span><strong>Our promise:</strong> free, private and ad-light, with no account required.</span></li>
              </ul>
            </div>
          </div>
        </section>

        {/* VALUES */}
        <section className="about-section">
          <div className="about-wrap">
            <div className="about-head">
              <h2>
                What we <span className="hero-blue">stand for</span>
              </h2>
              <p>The principles that guide every tool we build.</p>
            </div>
            <div className="about-grid">
              {values.map(({ icon: Icon, title, text }) => (
                <div className="about-card" key={title}>
                  <span className="about-icon"><Icon size={24} /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="about-section about-section-alt">
          <div className="about-wrap">
            <div className="about-head">
              <h2>
                Tools for <span className="hero-blue">every need</span>
              </h2>
              <p>Jump straight into a category.</p>
            </div>
            <div className="about-cats">
              {categories.map((c) => (
                <Link key={c.name} to={`/tools?category=${encodeURIComponent(c.name)}`} className="about-cat">
                  {c.name}
                  <span>{c.count} tools</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* DISCLAIMER */}
        <section className="about-section">
          <div className="about-wrap">
            <p className="about-disclaimer">
              <strong>A note on accuracy:</strong> CalcHub tools provide estimates for planning and
              education. They are not financial, tax, legal or medical advice. Please confirm
              important figures with your bank, advisor, the official source or a qualified
              professional.
            </p>
          </div>
        </section>

        <UniversalFAQ
          title="Frequently Asked Questions"
          description="Quick answers about CalcHub India, who we are and how our tools work."
          faqs={aboutFaqs}
        />
      </main>

      <Footer />
    </div>
  );
}
