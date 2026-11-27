
import { useEffect } from "react";

const SELECTORS = [
  ".ch-tool-card",
  ".ch-feature-card",
  ".tool-card",
  ".tool-link-card",
  ".ch-faq-item",
  ".ch-faq-image",
  ".ch-step",
];

export default function GlobalScrollReveal() {
  useEffect(() => {
    const elements = new Set();

    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("scroll-visible");
              observer.unobserve(entry.target);
            }
          });
        }, {
          threshold: 0.08,
          rootMargin: "0px 0px -35px 0px",
        })
      : null;

    const scan = (root) => {
      if (root.nodeType !== 1 && root !== document) return;

      if (root.matches?.(SELECTORS.join(","))) {
        reveal(root);
      }

      root.querySelectorAll?.(SELECTORS.join(",")).forEach(reveal);
    };

    const reveal = (element) => {
      if (elements.has(element)) return;

      elements.add(element);

      if (!observer) {
        element.classList.add("scroll-visible");
        return;
      }

      element.classList.add("scroll-reveal");
      observer.observe(element);
    };

    scan(document);

    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach(scan);
      });
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer?.disconnect();
      mutationObserver.disconnect();
      elements.clear();
    };
  }, []);

  return null;
}