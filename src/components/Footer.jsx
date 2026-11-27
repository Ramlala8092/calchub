import React from "react";
import { Link } from "react-router-dom";
import { Calculator, Heart } from "lucide-react";

const categories = ["Finance", "Business", "Students", "Health", "QR & Daily Tools"];

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "All Tools", to: "/tools" },
  { label: "About Us", to: "/about" },
  { label: "How It Works", to: "/#how-it-works" },
  { label: "FAQ", to: "/#faq" },
];

const popular = [
  { label: "SIP Calculator", to: "/sip-calculator" },
  { label: "Loan EMI Calculator", to: "/loan-emi-calculator" },
  { label: "GST Calculator", to: "/gst-calculator" },
  { label: "BMI Calculator", to: "/bmi-calculator" },
  { label: "QR Generator", to: "/qr-generator" },
];

const legal = [
  { label: "Privacy Policy", to: "/privacy-policy" },
  { label: "Terms & Conditions", to: "/terms" },
  { label: "Disclaimer", to: "/disclaimer" },
  { label: "Contact Us", to: "/contact" },
];

export default function Footer() {
  return (
    <footer className="ch-footer">
      <div className="ch-container">
        <div className="ch-footer-grid">
          {/* BRAND */}
          <div className="ch-footer-brand">
            <Link to="/" className="brand-logo">
              <span className="brand-icon">
                <Calculator size={25} />
              </span>
              <span>
                Calc<span>Hub</span>
              </span>
            </Link>
            <p>
              Free online calculators and everyday tools built for India. Fast,
              accurate and private, with no signup needed.
            </p>
          </div>

          {/* QUICK LINKS */}
          <nav aria-label="Quick links">
            <h4>Quick Links</h4>
            <ul>
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* CATEGORIES */}
          <nav aria-label="Tool categories">
            <h4>Tool Categories</h4>
            <ul>
              {categories.map((c) => (
                <li key={c}>
                  <Link to={`/tools?category=${encodeURIComponent(c)}`}>{c}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* POPULAR */}
          <nav aria-label="Popular tools">
            <h4>Popular Tools</h4>
            <ul>
              {popular.map((l) => (
                <li key={l.label}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* LEGAL */}
          <nav aria-label="Legal">
            <h4>Legal</h4>
            <ul>
              {legal.map((l) => (
                <li key={l.label}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="ch-footer-bottom">
          <p>© {new Date().getFullYear()} CalcHub India. All rights reserved.</p>
          
        </div>
      </div>
    </footer>
  );
}
