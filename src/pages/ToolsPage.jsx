
import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import * as Icons from "lucide-react";
import { Search, ArrowLeft, ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import "../styles/ToolsPage.css";
import Header from "../components/Header";
import WhyChoose from "../components/WhyChoose";
import HowItWorks from "../components/HowItWorks";
import FaqSection from "../components/FaqSection";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";




const toolsFaqs = [
  {
    q: "How do I find the right calculator for my needs?",
    a: "Browse the available categories and select a calculator based on the type of calculation you want to perform."
  },
  {
    q: "How do I use a calculator on CalcHub?",
    a: "Open your preferred calculator, enter the required values in the input fields, and click the Calculate button to get your result."
  },
  {
    q: "Can I change the input values and calculate again?",
    a: "Yes. You can update the input values anytime and calculate again to get updated results."
  },
  {
    q: "Why do I get different results when I change the input values?",
    a: "Each calculator uses specific formulas. Even a small change in the input values can affect the final calculation result."
  },
  {
    q: "What should I do if I cannot find a specific tool?",
    a: "You can suggest a new calculator or online tool through the Contact Us link in the footer. We welcome suggestions to improve CalcHub."
  },
  {
    q: "Are all the tools on this page free to use?",
    a: "Yes. Every calculator and tool listed here is completely free, works without an account and has no usage limits."
  }
];



export default function ToolsPage() {
  const [params] = useSearchParams();
  const initialCategory = params.get("category") || "All";

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(params.get("search") || "");

  const categories = [
    "All",
    ...new Set(tools.map((t) => t.category)),
  ];

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesCategory =
        category === "All" || tool.category === category;

      const matchesSearch =
        `${tool.name} ${tool.description}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  return (
    <div className="tools-page">

      <Header />

      <main className="tools-main">

        <div className="tools-title">
          <h1>Explore All Tools</h1>
          <p>
            Find the right tool for your everyday needs.
          </p>
        </div>

        <div className="tools-search">
          <Search size={21} />
          <input
            type="search"
            placeholder="Search calculators and tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="tools-categories">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={category === item ? "selected-category" : ""}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="tools-grid">
          {filteredTools.map((tool) => {
            const Icon = Icons[tool.icon] || Calculator;

            return (
              <Link
                key={tool.slug}
                to={`/${tool.slug}`}
                className="tool-card group"
              >
                <div className="tool-card-top">
                  <span className="tool-card-icon">
                    <Icon size={23} />
                  </span>
                  {/* <ArrowUpRight size={19} /> */}
                </div>

                <span className="tool-category-label">
                  {tool.category}
                </span>

                <h3>{tool.name}</h3>
                <p>{tool.description}</p>

                <span className="tool-open">
                  Open Tool →
                </span>
              </Link>
            );
          })}
        </div>

        {filteredTools.length === 0 && (
          <div className="no-tools">
            No tools found. Try another search.
          </div>
        )}

      </main>
      <WhyChoose />
      <HowItWorks />
      <UniversalFAQ
        title="Frequently Asked Questions"
        description="Quick answer to the things people ask most about CalcHub"
        faqs={toolsFaqs}
      />
      <Footer />
    </div>
  );
}
