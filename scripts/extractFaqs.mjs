// Reads the FAQ arrays that live inside each calculator component (src/calculators/*.jsx)
// so the build-time prerender can put the same questions into the static HTML.
// Nothing needs to be duplicated: edit the FAQs in the component and the next build picks them up.

import fs from "node:fs";
import path from "node:path";

const FAQ_COUNT = 6; // must match FAQ_COUNT in UniversalFAQ.jsx

/** slug -> component file name, read from the <Route> lines and imports in App.jsx */
export function buildSlugFileMap(root) {
  const app = fs.readFileSync(path.join(root, "src/App.jsx"), "utf8");
  const importMap = {};
  for (const m of app.matchAll(/import\s+(\w+)\s+from\s+["']\.\/calculators\/(\w+)["']/g)) importMap[m[1]] = m[2];
  const map = {};
  for (const m of app.matchAll(/<Route\s+path="\/([\w-]+)"\s+element=\{\s*<(\w+)[\s/>]/g)) {
    if (importMap[m[2]]) map[m[1]] = importMap[m[2]];
  }
  return map;
}

/** Returns the text of the array literal that starts at `start` (the "[" character). */
function readArray(src, start) {
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === "`") {
      for (i++; i < src.length && src[i] !== c; i++) if (src[i] === "\\") i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (c === "/" && src[i + 1] === "*") { i = src.indexOf("*/", i + 2); if (i < 0) return null; i++; continue; }
    if (c === "[") depth++;
    if (c === "]" && --depth === 0) return src.slice(start, i + 1);
  }
  return null;
}

export function extractFaqs(root, fileBase, tools) {
  const file = path.join(root, "src/calculators", `${fileBase}.jsx`);
  if (!fs.existsSync(file)) return [];
  const src = fs.readFileSync(file, "utf8");
  const prop = src.match(/faqs=\{\s*([A-Za-z_]\w*)\s*\}/);
  const name = prop ? prop[1] : /const\s+faqs\s*=\s*\[/.test(src) ? "faqs" : null;
  if (!name) return [];
  const decl = src.match(new RegExp(`const\\s+${name}\\s*=\\s*\\[`));
  if (!decl) return [];
  const arr = readArray(src, decl.index + decl[0].length - 1);
  if (!arr) return [];
  try {
    const list = new Function("tools", `return ${arr};`)(tools);
    return list
      .map((x) => (Array.isArray(x) ? { q: x[0], a: x[1] } : x))
      .filter((x) => x && typeof x.q === "string" && typeof x.a === "string")
      .slice(0, FAQ_COUNT);
  } catch {
    return []; // FAQ uses something we can't evaluate at build time: skip it, the page still works
  }
}

