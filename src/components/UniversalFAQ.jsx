import React, { useState } from "react";
import { Plus } from "lucide-react";

/** Every page shows exactly this many questions. */
export const FAQ_COUNT = 6;

export default function UniversalFAQ({
  title = "Frequently Asked Questions",
  description = "Find answers to common questions.",
  faqs = [],
 image = `${import.meta.env.BASE_URL}images/robo.png`,
}) {
  const [open, setOpen] = useState(0);

  // Standardised: always exactly FAQ_COUNT items.
  const items = faqs.slice(0, FAQ_COUNT);

  if (import.meta.env?.DEV && items.length !== FAQ_COUNT) {
    console.warn(`UniversalFAQ: expected ${FAQ_COUNT} FAQs but received ${items.length}.`);
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  // Highlight only the word "Questions"
  const headingParts = title.split("Questions");

  return (
    <section className="ch-section ch-section-alt" id="faq">
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      <div className="ch-container">
        <div className="ch-section-head">
          <h2>
            {headingParts.length > 1 ? (
              <>
                {headingParts[0]}
                <span className="faq-blue-text">Questions</span>
                {headingParts.slice(1).join("Questions")}
              </>
            ) : (
              title
            )}
          </h2>
          <p>{description}</p>
        </div>

        <div className="ch-faq-layout">
          {/* IMAGE */}
          <div className="ch-faq-image">
            <img src={image} alt="CalcHub FAQ assistant" loading="lazy" />
          </div>

          {/* ACCORDION */}
          <div className="ch-faq-list">
            {items.map((item, i) => {
              const isOpen = open === i;
              return (
                <div key={item.q} className={isOpen ? "ch-faq-item ch-faq-open" : "ch-faq-item"}>
                  <h3>
                    <button
                      type="button"
                      id={`faq-btn-${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                    >
                      <span>{item.q}</span>
                      <Plus size={20} className="ch-faq-plus" />
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${i}`}
                    role="region"
                    aria-labelledby={`faq-btn-${i}`}
                    aria-hidden={!isOpen}
                    className="ch-faq-panel"
                  >
                    <div>
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
