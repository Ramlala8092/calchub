import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { tools } from "../data/tools";

const SITE_URL = "https://calchub-bay.vercel.app";
const SITE_NAME = "CalcHub India";
const DEFAULT_IMAGE = `${SITE_URL}/images/hero.png`;

const staticPages = {
  "/": {
    title: "Free Online Calculators & Tools - CalcHub India",
    description:
      "Use free online calculators and tools at CalcHub India. Calculate SIP returns, Loan EMI, GST, Income Tax, BMI, age, percentage and more. Fast, simple and easy to use.",
  },
  "/tools": {
    title: "All Free Online Calculators & Tools - CalcHub India",
    description:
      "Explore free online finance, business, mathematics, health, student and daily utility calculators. Find simple tools for everyday calculations.",
  },
  "/about": {
    title: "About CalcHub India - Free Online Calculators & Tools",
    description:
      "Learn about CalcHub India and our collection of free online calculators for finance, business, students, health and everyday use.",
  },
  "/contact": {
    title: "Contact CalcHub India - Help & Feedback",
    description:
      "Contact CalcHub India with questions, feedback, suggestions or issues related to our free online calculators and utility tools.",
  },
  "/privacy-policy": {
    title: "Privacy Policy - CalcHub India",
    description:
      "Read the CalcHub India privacy policy to understand how information is handled when you use our online calculators and tools.",
  },
  "/terms": {
    title: "Terms & Conditions - CalcHub India",
    description:
      "Read the terms and conditions for using CalcHub India's free online calculators and utility tools.",
  },
  "/disclaimer": {
    title: "Disclaimer - CalcHub India",
    description:
      "Understand the limitations of estimates and information provided by CalcHub India's online calculators and utility tools.",
  },
};

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function setCanonical(url) {
  let element = document.head.querySelector('link[rel="canonical"]');

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }

  element.setAttribute("href", url);
}

export default function SEOManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalizedPath = pathname.replace(/\/+$/, "") || "/";
    const slug = normalizedPath.slice(1);
    const tool = tools.find((item) => item.slug === slug);
    const staticPage = staticPages[normalizedPath];
    const isNotFound = !tool && !staticPage;

    let title;
    let description;

    if (tool) {
      title = `${tool.name} - Free Online Tool | ${SITE_NAME}`;
      description = `${tool.description} Try the ${tool.name.toLowerCase()} on ${SITE_NAME}.`;
    } else if (staticPage) {
      ({ title, description } = staticPage);
    } else {
      title = `Page Not Found | ${SITE_NAME}`;
      description = "The page you are looking for could not be found.";
    }

    const canonicalUrl = `${SITE_URL}${normalizedPath === "/" ? "/" : normalizedPath}`;
    const robots = isNotFound ? "noindex, follow" : "index, follow";

    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "robots", robots);

    setMeta("property", "og:type", "website");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:site_name", SITE_NAME);
    setMeta("property", "og:image", DEFAULT_IMAGE);
    setMeta("property", "og:image:alt", `${SITE_NAME} online calculators and utility tools`);

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", DEFAULT_IMAGE);

    setCanonical(canonicalUrl);
  }, [pathname]);

  return null;
}
