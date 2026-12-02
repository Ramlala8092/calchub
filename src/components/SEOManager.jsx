
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { tools } from "../data/tools";

const SITE_URL = "https://calchub-bay.vercel.app";
const SITE_NAME = "CalcHub India";
const DEFAULT_IMAGE = `${SITE_URL}/images/hero.png`;

// Unique SEO metadata for the first 10 priority tools
const prioritySEO = {
  "qr-generator": {
    title: "Free QR Code Generator – UPI, WiFi & URL | CalcHub",
    description:
      "Create QR codes for website links, text, WiFi and UPI payments. Generate and download QR codes online for free with CalcHub.",
  },
  "janam-kundli": {
    title: "Free Janam Kundli Generator Online | CalcHub India",
    description:
      "Generate your Janam Kundli online using birth date, time and place. Explore your Vedic birth chart, planetary positions and horoscope details.",
  },
  "kundli-milan": {
    title: "Free Kundli Milan & Guna Matching Online | CalcHub",
    description:
      "Check Kundli Milan and marriage compatibility online. Explore Ashtakoot Guna matching, score out of 36 and compatibility details.",
  },
  "marriage-biodata-maker": {
    title: "Free Marriage Biodata Maker – Hindi & English | CalcHub",
    description:
      "Create a beautiful marriage biodata online for free. Add personal, family, education and career details and choose from multiple templates.",
  },
  "gst-calculator": {
    title: "GST Calculator Online – Add or Remove GST | CalcHub",
    description:
      "Calculate GST instantly with this free online GST calculator. Add or remove GST and calculate CGST, SGST and total amounts.",
  },
  "scientific-calculator": {
    title: "Free Online Scientific Calculator | CalcHub India",
    description:
      "Use a free scientific calculator for trigonometry, logarithms, powers, roots and advanced mathematical calculations.",
  },
  "fraction-calculator": {
    title: "Fraction Calculator – Add, Subtract & Simplify | CalcHub",
    description:
      "Calculate fractions online. Add, subtract, multiply, divide and simplify fractions with step-by-step calculation results.",
  },
  "algebra-solver": {
    title: "Algebra Solver Online – Solve Linear Equations | CalcHub",
    description:
      "Solve one-variable linear equations online with a free algebra solver. Enter equation values and find the solution easily.",
  },
  "matrix-calculator": {
    title: "2x2 Matrix Calculator – Operations & Inverse | CalcHub",
    description:
      "Calculate 2x2 matrix addition, subtraction, multiplication and inverse online using this free matrix calculator.",
  },
  "prime-number-checker": {
    title: "Prime Number Checker & Factorization Tool | CalcHub",
    description:
      "Check whether a number is prime or composite. Use the free prime number checker to explore factors and prime factorization.",
  },
};

const staticPages = {
  "/": {
    title: "Free Online Calculators & Tools - CalcHub India",
    description:
      "Use free online calculators and tools at CalcHub India. Calculate SIP returns, Loan EMI, GST, Income Tax, BMI, age, percentage and more.",
  },
  "/tools": {
    title: "All Free Online Calculators & Tools - CalcHub India",
    description:
      "Explore free finance, business, mathematics, health, student and daily utility calculators and tools.",
  },
  "/about": {
    title: "About CalcHub India - Free Online Calculators & Tools",
    description:
      "Learn about CalcHub India and our collection of free online calculators and utility tools.",
  },
  "/contact": {
    title: "Contact CalcHub India - Help & Feedback",
    description:
      "Contact CalcHub India with questions, feedback, suggestions or issues related to our online tools.",
  },
  "/privacy-policy": {
    title: "Privacy Policy - CalcHub India",
    description:
      "Read the CalcHub India privacy policy to understand how information is handled when you use our tools.",
  },
  "/terms": {
    title: "Terms & Conditions - CalcHub India",
    description:
      "Read the terms and conditions for using CalcHub India's free online calculators and utility tools.",
  },
  "/disclaimer": {
    title: "Disclaimer - CalcHub India",
    description:
      "Understand the limitations of estimates and information provided by CalcHub India's online tools.",
  },
};

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(
    `meta[${attribute}="${key}"]`
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function setCanonical(url) {
  let element = document.head.querySelector(
    'link[rel="canonical"]'
  );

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
    const normalizedPath =
      pathname.replace(/\/+$/, "") || "/";

    const slug = normalizedPath.slice(1);

    const tool = tools.find(
      (item) => item.slug === slug
    );

    const staticPage = staticPages[normalizedPath];
    const customSEO = prioritySEO[slug];

    const isNotFound = !tool && !staticPage;

    let title;
    let description;

    if (customSEO && tool) {
      title = customSEO.title;
      description = customSEO.description;
    } else if (tool) {
      title = `${tool.name} Online - Free Tool | ${SITE_NAME}`;
      description = `${tool.description} Use this free online tool on ${SITE_NAME}.`;
    } else if (staticPage) {
      ({ title, description } = staticPage);
    } else {
      title = `Page Not Found | ${SITE_NAME}`;
      description =
        "The page you are looking for could not be found.";
    }

    const canonicalUrl = `${SITE_URL}${normalizedPath === "/" ? "/" : normalizedPath}`;

    const robots = isNotFound
      ? "noindex, follow"
      : "index, follow";

    document.title = title;

    setMeta("name", "description", description);
    setMeta("name", "robots", robots);

    setMeta("property", "og:type", "website");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:site_name", SITE_NAME);
    setMeta("property", "og:image", DEFAULT_IMAGE);
    setMeta(
      "property",
      "og:image:alt",
      `${SITE_NAME} online calculators and utility tools`
    );

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", DEFAULT_IMAGE);

    setCanonical(canonicalUrl);
  }, [pathname]);

  return null;
}