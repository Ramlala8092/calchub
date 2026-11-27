import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowRight, ArrowUpRight, Calculator, Star } from "lucide-react";
import { tools } from "../data/tools";

const popularSlugs = [
  "sip-calculator",
  "loan-emi-calculator",
  "gst-calculator",
  "income-tax-calculator",
  "bmi-calculator",
  "age-calculator",
  "percentage-calculator",
  "qr-generator",
  
];

const categoryTabs = [
  { name: "Finance", blurb: "SIP, EMI, FD, PPF, tax and salary calculators to plan your money." },
  { name: "Business", blurb: "GST, discounts, margins and bills for shops, freelancers and startups." },
  { name: "Students", blurb: "Age, percentage, CGPA and attendance tools for school and college." },
  { name: "Health", blurb: "BMI, calories, water intake and cycle tools for everyday wellness." },
  { name: "QR & Daily Tools", blurb: "QR codes, image resizer, unit converter and password generator." },
];

export default function FeaturedTools() {
  const [active, setActive] = useState("Popular");

  const list = useMemo(() => {
    if (active === "Popular") {
      return popularSlugs.map((s) => tools.find((t) => t.slug === s)).filter(Boolean);
    }
    return tools.filter((t) => t.category === active).slice(0, 8);
  }, [active]);

  const activeBlurb =
    active === "Popular"
      ? ""
      : categoryTabs.find((c) => c.name === active)?.blurb;

  const total = active === "Popular" ? tools.length : tools.filter((t) => t.category === active).length;

  return (
    <section className="ch-section" id="categories">
      <div className="ch-container">
        <div className="ch-section-head">
          {/* <span className="ch-eyebrow">
            <Star size={15} /> Featured Tools
          </span> */}
          <h2>
            Popular Calculators &amp; <span className="hero-blue">Tools</span>
          </h2>
          <p>
            Pick a category or jump straight into the tools people use every day
            Every calculator is free, instant and works on any device
          </p>
        </div>

        <div className="ch-tabs" role="tablist" aria-label="Tool categories">
          {["Popular", ...categoryTabs.map((c) => c.name)].map((name) => (
            <button
              key={name}
              role="tab"
              aria-selected={active === name}
              className={active === name ? "ch-tab ch-tab-active" : "ch-tab"}
              onClick={() => setActive(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <p className="ch-tab-blurb">{activeBlurb}</p>

        <div className="ch-tool-grid">
          {list.map((tool) => {
            const Icon = Icons[tool.icon] || Calculator;
            return (
              <Link key={tool.slug} to={`/${tool.slug}`} className="ch-tool-card">
                <div className="ch-tool-top">
                  <span className="ch-tool-icon">
                    <Icon size={23} />
                  </span>
                  {/* <ArrowUpRight size={19} className="ch-tool-arrow" /> */}
                </div>
                <span className="ch-tool-cat">{tool.category}</span>
                <h3>{tool.name}</h3>
                <p>{tool.description}</p>
                <span className="ch-tool-open">
                  use tool <ArrowRight size={15} />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="ch-center">
          <Link
            to={active === "Popular" ? "/tools" : `/tools?category=${encodeURIComponent(active)}`}
            className="hero-btn-secondary"
          >
            View all tools
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
