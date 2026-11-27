import React, { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import "../styles/Shared.css";

export const RELATED_COUNT = 8;

// small deterministic PRNG so a tool always shows the same "random" set
// (no flicker between renders, no hydration mismatch)
function seeded(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Returns 8 tools: relevant (same category) first, topped up with others. */
export function getRelatedTools(slug, count = RELATED_COUNT) {
  const rand = seeded(slug || "calchub");
  const current = tools.find((t) => t.slug === slug);
  const others = tools.filter((t) => t.slug !== slug);
  const same = shuffle(others.filter((t) => current && t.category === current.category), rand);
  const rest = shuffle(others.filter((t) => !current || t.category !== current.category), rand);
  return [...same, ...rest].slice(0, count);
}

export default function RelatedTools({ slug, title = "Related", accent = "Tools" }) {
  const { pathname } = useLocation();
  const currentSlug = slug || pathname.replace(/^\/+|\/+$/g, "");
  const related = useMemo(() => getRelatedTools(currentSlug), [currentSlug]);

  if (!related.length) return null;

  return (
    <section className="related-tools" aria-labelledby="related-tools-heading">
      <div className="related-head">
        <h2 id="related-tools-heading">
          {title} <span className="text-blue-600">{accent}</span>
        </h2>
        <p>Explore more free tools for everyday calculations.</p>
      </div>

      <div className="related-grid">
        {related.map((tool) => {
          const Icon = Icons[tool.icon] || Calculator;
          return (
            <Link key={tool.slug} to={`/${tool.slug}`} className="tool-link-card">
              <span className="tool-link-icon">
                <Icon size={26} />
              </span>
              <span className="tool-link-cat">{tool.category}</span>
              <h3>{tool.name}</h3>
              <p>{tool.description}</p>
              <span className="tool-link-open">
                Open tool
                <span className="tool-link-arrow">
                  <ArrowUpRight size={18} />
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
