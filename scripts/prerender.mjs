




// Build-time prerender (no extra dependencies).
// After `vite build`, this writes one static HTML file per route into dist/
// with the right <title>, description, canonical, Open Graph tags, JSON-LD,
// a real <h1>, intro text and crawlable links inside #root.
// React replaces that placeholder content as soon as the app loads,
// so users see no difference, but Google gets full HTML on the first request.
// It also regenerates sitemap.xml from the routes, so it never goes out of date.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { tools } from "../src/data/tools.js";
import { SITE_URL, SITE_NAME, prioritySEO, staticPages } from "../src/data/seoMeta.js";
import { biodataLanding } from "../src/data/biodataLanding.js";
import { buildSlugFileMap, extractFaqs } from "./extractFaqs.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const templatePath = path.join(dist, "index.html");

if (!fs.existsSync(templatePath)) {
  console.error("prerender: dist/index.html not found. Run `vite build` first.");
  process.exit(1);
}

const template = fs.readFileSync(templatePath, "utf8");
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- build the list of pages ---------- */
const toolBySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
const slugFiles = buildSlugFileMap(root);
const pages = [];

const staticPaths = ["/", "/tools", "/about", "/contact", "/privacy-policy", "/terms", "/disclaimer"];
for (const p of staticPaths) {
  const meta = staticPages[p];
  pages.push({
    path: p,
    title: meta.title,
    description: meta.description,
    h1: meta.title.replace(/\s*[-–|].*$/, "") || meta.title,
    kind: p === "/" ? "home" : p === "/tools" ? "tools" : "static",
  });
}

for (const t of tools) {
  const custom = prioritySEO[t.slug];
  pages.push({
    path: `/${t.slug}`,
    title: custom?.title || `${t.name} Online - Free Tool | ${SITE_NAME}`,
    description: custom?.description || `${t.description} Use this free online tool on ${SITE_NAME}.`,
    h1: t.name,
    intro: t.description,
    faqs: slugFiles[t.slug] ? extractFaqs(root, slugFiles[t.slug], tools) : [],
    kind: "tool",
    tool: t,
  });
}

for (const l of biodataLanding) {
  pages.push({
    path: `/${l.slug}`,
    title: l.title,
    description: l.description,
    h1: l.h1,
    intro: l.subtitle,
    about: l.about,
    faqs: l.faqs,
    kind: "landing",
  });
}

// The biodata maker's own landing links, shown on all biodata pages
const biodataLinks = [
  { path: "/marriage-biodata-maker", label: "Marriage Biodata Maker" },
  ...biodataLanding.map((l) => ({ path: `/${l.slug}`, label: l.h1.replace(/\s*\(.*$/, "").replace(/\s*–.*$/, "") })),
];

/* ---------- html helpers ---------- */
function setTag(html, regex, replacement) {
  return regex.test(html) ? html.replace(regex, replacement) : html;
}

function body(page) {
  const links = (list) =>
    `<ul>${list.map((t) => `<li><a href="/${t.slug}">${esc(t.name)}</a> - ${esc(t.description)}</li>`).join("")}</ul>`;

  let html = `<header><a href="/">${esc(SITE_NAME)}</a></header><main>`;

  if (page.kind === "home") {
    html += `<h1>Free Online Calculators &amp; Tools</h1><p>${esc(page.description)}</p>`;
    html += `<h2>All tools</h2>${links(tools)}`;
  } else if (page.kind === "tools") {
    html += `<h1>All Free Online Calculators &amp; Tools</h1><p>${esc(page.description)}</p>${links(tools)}`;
  } else if (page.kind === "tool" || page.kind === "landing") {
    html += `<h1>${esc(page.h1)}</h1><p>${esc(page.intro)}</p>`;
    if (page.about) {
      for (const a of page.about) html += `<h2>${esc(a.title)}</h2><p>${esc(a.body)}</p>`;
    }
    if (page.faqs && page.faqs.length) {
      html += `<h2>Frequently Asked Questions</h2>`;
      for (const f of page.faqs) html += `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`;
    }
    const isBiodata = page.kind === "landing" || page.path === "/marriage-biodata-maker";
    if (isBiodata) {
      html += `<h2>Biodata makers for every community</h2><ul>${biodataLinks
        .map((b) => `<li><a href="${b.path}">${esc(b.label)}</a></li>`)
        .join("")}</ul>`;
    }
    // other tools in the same category (internal links)
    const cat = page.tool?.category || "QR & Daily Tools";
    const related = tools.filter((t) => t.category === cat && `/${t.slug}` !== page.path).slice(0, 8);
    if (related.length) html += `<h2>More free tools</h2>${links(related)}`;
  } else {
    html += `<h1>${esc(page.h1)}</h1><p>${esc(page.description)}</p>`;
  }
  html += `</main>`;
  return html;
}

function jsonLd(page) {
  const url = `${SITE_URL}${page.path === "/" ? "/" : page.path}`;
  const blocks = [];
  if (page.kind === "home") {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    });
  }
  if (page.kind === "tool" || page.kind === "landing") {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: page.h1,
      url,
      description: page.description,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      inLanguage: ["en", "hi"],
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    });
    blocks.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: page.h1, item: url },
      ],
    });
  }
  // FAQPage JSON-LD is added by the React app itself (UniversalFAQ), so it is not repeated here.
  return blocks.map((b) => `<script type="application/ld+json">${JSON.stringify(b)}</script>`).join("\n  ");
}

function render(page) {
  const url = `${SITE_URL}${page.path === "/" ? "/" : page.path}`;
  const title = esc(page.title);
  const desc = esc(page.description);
  let html = template;

  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  html = setTag(html, /<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${desc}" />`);
  html = setTag(html, /<link rel="canonical"[^>]*\/>/, `<link rel="canonical" href="${url}" />`);
  html = setTag(html, /<meta property="og:title"[^>]*\/>/, `<meta property="og:title" content="${title}" />`);
  html = setTag(html, /<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${desc}" />`);
  html = setTag(html, /<meta property="og:url"[^>]*\/>/, `<meta property="og:url" content="${url}" />`);
  html = setTag(html, /<meta name="twitter:title"[^>]*\/>/, `<meta name="twitter:title" content="${title}" />`);
  html = setTag(html, /<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${desc}" />`);

  const ld = jsonLd(page);
  if (ld) html = html.replace("</head>", `  ${ld}\n</head>`);

  html = html.replace('<div id="root"></div>', `<div id="root">${body(page)}</div>`);
  return html;
}

/* ---------- write files ---------- */
let count = 0;
for (const page of pages) {
  const out = page.path === "/" ? path.join(dist, "index.html") : path.join(dist, page.path.slice(1), "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, render(page), "utf8");
  count++;
}

/* ---------- sitemap ---------- */
const today = new Date().toISOString().slice(0, 10);
const priority = (p) => (p.path === "/" ? "1.0" : p.kind === "landing" || p.path === "/marriage-biodata-maker" ? "0.9" : p.kind === "tool" ? "0.8" : "0.4");
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages
    .map((p) => `  <url><loc>${SITE_URL}${p.path === "/" ? "/" : p.path}</loc><lastmod>${today}</lastmod><priority>${priority(p)}</priority></url>`)
    .join("\n") +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap, "utf8");

const withFaq = pages.filter((p) => p.kind === "tool" && p.faqs && p.faqs.length).length;
console.log(`prerender: ${withFaq} tool pages got FAQ text in static HTML`);
console.log(`prerender: wrote ${count} pages and sitemap.xml (${pages.length} URLs)`);

