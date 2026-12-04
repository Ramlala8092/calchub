
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { tools } from "../data/tools";
import { SITE_URL, SITE_NAME, prioritySEO, staticPages } from "../data/seoMeta";
import { biodataLanding } from "../data/biodataLanding";

const DEFAULT_IMAGE = `${SITE_URL}/images/hero.png`;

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

    const landing = biodataLanding.find((item) => item.slug === slug);

    const isNotFound = !tool && !staticPage && !landing;

    let title;
    let description;

    if (landing) {
      title = landing.title;
      description = landing.description;
    } else if (customSEO && tool) {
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