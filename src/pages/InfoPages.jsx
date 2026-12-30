import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, FileText, Mail, MessageSquare, Scale, Send, ShieldCheck, TriangleAlert } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import UniversalFAQ from "../components/UniversalFAQ";
import "../styles/Home.css";
import "../styles/Footer.css";
import "../styles/Shared.css";

// NOTE: replace with your real address before launch.
export const CONTACT_EMAIL = "ramlalakumar68@gmail.com";
const UPDATED = "27 November 2026";

/* ---------- shared page shell ---------- */
function PageShell({ docTitle, icon: Icon, eyebrow, title, accent, lead, children, faqs, faqDescription }) {
  useEffect(() => {
    document.title = `${docTitle} — CalcHub India`;
    window.scrollTo(0, 0);
  }, [docTitle]);

  return (
    <div className="about-page">
      <Header />
      <main>
        <section className="about-hero">
          <div className="about-wrap">
            <span className="about-eyebrow">
              <Icon size={15} /> {eyebrow}
            </span>
            <h1>
              {title} <span className="hero-blue">{accent}</span>
            </h1>
            <p className="about-lead">{lead}</p>
          </div>
        </section>

        {children}

        <UniversalFAQ
          title="Frequently Asked Questions"
          description={faqDescription}
          faqs={faqs}
        />
      </main>
      <Footer />
    </div>
  );
}

function LegalBody({ sections, note }) {
  return (
    <section className="about-section">
      <div className="about-wrap legal-layout">
        <nav className="legal-toc" aria-label="On this page">
          <p>On this page</p>
          <ul>
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="legal-content">
          <p className="legal-updated">
            <Clock size={15} /> Last updated: {UPDATED}
          </p>
          {note && <p className="about-disclaimer">{note}</p>}
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="legal-section">
              <h2>
                {i + 1}. {s.title}
              </h2>
              {s.body.map((para, j) =>
                Array.isArray(para) ? (
                  <ul key={j}>
                    {para.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                ) : (
                  <p key={j}>{para}</p>
                )
              )}
            </section>
          ))}
          <p className="legal-contact">
            Questions about this page? <Link to="/contact">Contact us</Link> or write to{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </article>
      </div>
    </section>
  );
}

/* =========================================================
   PRIVACY POLICY
========================================================= */
const privacySections = [
  {
    id: "overview",
    title: "Overview",
    body: [
      "CalcHub India (“CalcHub”, “we”, “us”) provides free online calculators and utility tools. This Privacy Policy explains what information is and is not collected when you use our website. We designed CalcHub so that you can use every tool without creating an account or sharing personal details.",
    ],
  },
  {
    id: "information",
    title: "Information we collect",
    body: [
      "We do not require you to register, and we do not ask for your name, email address, phone number or financial account details to run a calculation.",
      [
        "Calculator inputs: the numbers, dates and text you type into a tool are processed in your browser to produce the result. They are not sent to our servers to calculate your answer.",
        "Preferences: your light or dark theme choice is saved in your browser’s local storage under the key “calchub-theme”. It stays on your device.",
        "Messages you send us: if you contact us, we receive the details you choose to include in that message, such as your name, email address and the message itself.",
        "Technical data: like most websites, our hosting provider may automatically log basic technical data such as IP address, browser type, device type and pages visited, for security and reliability.",
      ],
    ],
  },
  {
    id: "use",
    title: "How we use information",
    body: [
      "We use the limited information described above to operate and secure the website, respond to your messages, understand which tools are useful so we can improve them, and comply with legal obligations. We do not sell your personal information.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: [
      "CalcHub uses your browser’s local storage to remember your theme preference. If we add analytics or advertising services in the future, those services may use cookies or similar technologies, and we will update this policy to describe them. You can clear or block cookies and local storage in your browser settings; the tools will continue to work.",
    ],
  },
  {
    id: "third-party",
    title: "Third-party services and links",
    body: [
      "Our pages load fonts from Google Fonts, and some tools offer sharing through third-party services such as WhatsApp. These services have their own privacy practices, and we encourage you to review them. Our site may link to external websites that we do not control and are not responsible for.",
    ],
  },
  {
    id: "retention",
    title: "Data retention and security",
    body: [
      "Because calculator inputs stay in your browser, closing or refreshing the page clears them. Messages you send us are kept only as long as needed to respond and for reasonable record-keeping. We use reasonable technical measures to protect the website, but no method of transmission over the internet is completely secure.",
    ],
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: [
      "You can contact us to ask what information we hold about you, to correct it, or to ask us to delete it, subject to applicable law. You can also clear your browser storage at any time to remove your saved theme preference.",
    ],
  },
  {
    id: "children",
    title: "Children’s privacy",
    body: [
      "CalcHub is a general-audience website and is not directed at children under 13. We do not knowingly collect personal information from children. If you believe a child has sent us personal information, please contact us and we will delete it.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: [
      "We may update this Privacy Policy from time to time. The “Last updated” date at the top of this page shows when it was last changed. Continued use of CalcHub after an update means you accept the revised policy.",
    ],
  },
];

const privacyFaqs = [
  { q: "Do you store the numbers I enter in calculators?", a: "No. Calculator inputs are processed in your browser to show your result and are not sent to our servers for calculation. Refreshing the page clears them." },
  { q: "Do I need an account to use CalcHub?", a: "No. Every tool works without registration, and we do not ask for your name, email or phone number to run a calculation." },
  { q: "What do you save on my device?", a: "Only your light or dark theme preference, stored in your browser’s local storage. You can clear it any time from your browser settings." },
  { q: "Do you sell my personal information?", a: "No. We do not sell personal information. We only receive the details you choose to send us, for example when you contact us." },
  { q: "Do you use cookies or analytics?", a: "CalcHub itself relies on local storage for your theme. If analytics or advertising are added later, this policy will be updated to explain what they collect." },
  { q: "How can I ask for my information to be corrected or deleted?", a: `Send us a message from the Contact page or email ${CONTACT_EMAIL} and we will respond as soon as we reasonably can.` },
];

export function PrivacyPolicy() {
  return (
    <PageShell
      docTitle="Privacy Policy"
      icon={ShieldCheck}
      eyebrow="Privacy Policy"
      title="Your privacy,"
      accent="simply explained"
      lead="CalcHub works without accounts and keeps your calculator inputs in your browser. Here is exactly what we do and do not collect."
      faqs={privacyFaqs}
      faqDescription="Quick answers about how CalcHub handles your information."
    >
      <LegalBody sections={privacySections} />
    </PageShell>
  );
}

/* =========================================================
   TERMS & CONDITIONS
========================================================= */
const termsSections = [
  {
    id: "acceptance",
    title: "Acceptance of terms",
    body: [
      "By accessing or using CalcHub India (the “Service”), you agree to these Terms & Conditions. If you do not agree, please do not use the Service.",
    ],
  },
  {
    id: "service",
    title: "The service",
    body: [
      "CalcHub provides free online calculators and utility tools for general information and planning. We may add, change or remove tools and features at any time without notice.",
    ],
  },
  {
    id: "use",
    title: "Acceptable use",
    body: [
      "You agree to use CalcHub lawfully and not to:",
      [
        "attempt to disrupt, overload, scan or gain unauthorised access to the website or its systems;",
        "use automated tools to scrape the site in a way that harms its performance;",
        "copy, resell or republish the site’s content, design or code as your own without permission;",
        "use the tools for any unlawful, fraudulent or harmful purpose.",
      ],
    ],
  },
  {
    id: "accuracy",
    title: "Accuracy of results",
    body: [
      "Our calculators use commonly accepted formulas and are intended to give estimates. Results depend on the values and assumptions you enter, and tax rules, interest rates and other regulations change over time. We do not guarantee that any result is complete, current or error-free. Please verify important figures with an official source or a qualified professional before acting on them.",
    ],
  },
  {
    id: "advice",
    title: "No professional advice",
    body: [
      "Nothing on CalcHub is financial, investment, tax, legal or medical advice. Use of the tools does not create any advisory or professional relationship between you and CalcHub.",
    ],
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: [
      "The CalcHub name, logo, design, text and code are owned by or licensed to us and are protected by applicable intellectual property laws. You may use the tools for personal or internal business purposes and may share links to our pages. Other uses require our written permission.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: [
      "The Service is provided on an “as is” and “as available” basis without warranties of any kind. To the fullest extent permitted by law, CalcHub and its owners are not liable for any loss or damage arising from your use of, or inability to use, the Service, or from decisions made based on its results.",
    ],
  },
  {
    id: "links",
    title: "Third-party links",
    body: [
      "The Service may contain links to third-party websites. We do not control or endorse them and are not responsible for their content or practices.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: [
      "We may revise these Terms from time to time. The “Last updated” date shows the latest version. Continued use of the Service after changes means you accept the updated Terms.",
    ],
  },
  {
    id: "law",
    title: "Governing law",
    body: [
      "These Terms are governed by the laws of India. Any disputes will be subject to the jurisdiction of the competent courts in India.",
    ],
  },
];

const termsFaqs = [
  { q: "Is CalcHub free to use?", a: "Yes. All tools are free to use, with no sign-up and no usage limits." },
  { q: "Can I rely on the results for financial or tax decisions?", a: "Results are estimates for planning. Please confirm important figures with your bank, advisor or the official source before making decisions." },
  { q: "Can I share or link to CalcHub tools?", a: "Yes. You are welcome to share links to any tool page. Copying our content, design or code to republish as your own requires written permission." },
  { q: "Can I use CalcHub for my business?", a: "Yes, you may use the tools for personal and internal business calculations, subject to these Terms and the accuracy and advice disclaimers." },
  { q: "Will tools or features change?", a: "They may. We regularly improve, add and sometimes retire tools, and these Terms may be updated. The date at the top shows the latest version." },
  { q: "Which law applies to these terms?", a: "These Terms are governed by the laws of India, and disputes fall under the jurisdiction of the competent courts in India." },
];

export function TermsPage() {
  return (
    <PageShell
      docTitle="Terms & Conditions"
      icon={FileText}
      eyebrow="Terms & Conditions"
      title="Simple, fair"
      accent="terms of use"
      lead="Please read these terms before using CalcHub India. They explain what you can expect from us and what we expect from you."
      faqs={termsFaqs}
      faqDescription="Short answers about using CalcHub under these terms."
    >
      <LegalBody sections={termsSections} />
    </PageShell>
  );
}

/* =========================================================
   DISCLAIMER
========================================================= */
const disclaimerSections = [
  {
    id: "general",
    title: "General information only",
    body: [
      "The calculators, results, explanations and other content on CalcHub India are provided for general information, education and planning purposes only.",
    ],
  },
  {
    id: "financial",
    title: "Financial, tax and investment tools",
    body: [
      "Tools such as the SIP, Lumpsum, SWP, FD, RD, PPF, loan EMI, income tax, salary, gratuity, GST and inflation calculators produce estimates based on the values and assumptions you enter. Investment returns are not guaranteed, market-linked investments carry risk, and tax rules, rates and slabs change. Results are not financial, investment, tax or accounting advice. Please consult a qualified professional or the official source before making financial decisions.",
    ],
  },
  {
    id: "health",
    title: "Health and wellness tools",
    body: [
      "BMI, calorie and BMR, water intake, pregnancy due date and ovulation tools give general estimates only. They are not medical advice, diagnosis or treatment, and cannot replace a doctor’s judgement. Individual needs vary. Always consult a qualified healthcare professional about your health, and seek urgent medical help in an emergency.",
    ],
  },
  {
    id: "academic",
    title: "Student and maths tools",
    body: [
      "CGPA, percentage, attendance and similar tools follow commonly used methods. Institutions may use different rules, so please confirm the exact formula or requirement with your school, college or university.",
    ],
  },
  {
    id: "accuracy",
    title: "Accuracy and availability",
    body: [
      "We work to keep the tools accurate, but we do not guarantee that results are complete, current or free from errors, or that the website will always be available or uninterrupted. You are responsible for checking the inputs you enter and the results you use.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: [
      "To the fullest extent permitted by law, CalcHub India is not liable for any loss or damage arising from the use of, or reliance on, the tools or content on this website.",
    ],
  },
  {
    id: "external",
    title: "External links",
    body: [
      "Links to other websites are provided for convenience. We do not control their content and are not responsible for it.",
    ],
  },
];

const disclaimerFaqs = [
  { q: "Are CalcHub results exact?", a: "No. They are estimates based on the inputs and assumptions you provide, and real-world outcomes can differ." },
  { q: "Is this financial or tax advice?", a: "No. The finance and tax tools are for planning and education only. Please speak to a qualified advisor or check the official source before acting." },
  { q: "Can the health calculators diagnose a condition?", a: "No. BMI, calorie and cycle tools give general estimates and cannot diagnose or treat any condition. Please consult a healthcare professional." },
  { q: "Why might my college or bank show a different number?", a: "Institutions can use different rules, rounding or fees. Always confirm the exact method with them." },
  { q: "What should I do if I think a result is wrong?", a: "Re-check your inputs first, then tell us through the Contact page with the tool name and the values you entered so we can investigate." },
  { q: "Is CalcHub always available?", a: "We aim to keep it running smoothly, but we cannot guarantee uninterrupted availability or that it will be free from errors." },
];

export function DisclaimerPage() {
  return (
    <PageShell
      docTitle="Disclaimer"
      icon={TriangleAlert}
      eyebrow="Disclaimer"
      title="Estimates to guide you,"
      accent="not advice"
      lead="CalcHub tools help you plan and understand numbers. They are not a substitute for professional financial, tax, legal or medical advice."
      faqs={disclaimerFaqs}
      faqDescription="Common questions about the accuracy and limits of our tools."
    >
      <LegalBody sections={disclaimerSections} />
    </PageShell>
  );
}

/* =========================================================
   CONTACT US
========================================================= */
const contactFaqs = [
  { q: "How can I suggest a new calculator?", a: "Choose “Suggest a tool” in the form below and describe what you would like to calculate. We read every suggestion and use it to decide what to build next." },
  { q: "I think a result is wrong. What should I send?", a: "Please include the tool name, the exact values you entered, the result you saw and the result you expected. That helps us reproduce and fix the issue quickly." },
  { q: "How long does a reply take?", a: "We aim to reply within a few working days. Messages with clear details usually get answered faster." },
  { q: "Do you offer personal financial or medical advice?", a: "No. We can help with how a tool works, but we cannot provide personal financial, tax, legal or medical advice." },
  { q: "Can I request a feature on an existing tool?", a: "Yes. Select “Feature request”, tell us which tool and what you would like to see, and we will consider it for a future update." },
  { q: "Is my message kept private?", a: "We use your message only to respond to you. See our Privacy Policy for details on how we handle information." },
];

const topics = ["General question", "Suggest a tool", "Report a wrong result", "Feature request", "Business or partnership"];

export function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", topic: topics[0], message: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));



  const submit = async (e) => {
    e.preventDefault();

    setSending(true);
    setSent(false);
    setError("");

    try {
      const response = await fetch(
        "https://api.web3forms.com/submit",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: "7d967fb5-50f3-4e51-b985-434829217ac4",
            subject: `[CalcHub] ${form.topic}`,
            from_name: "CalcHub India Contact Form",
            name: form.name,
            email: form.email,
            topic: form.topic,
            message: form.message,
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setSent(true);

        setForm({
          name: "",
          email: "",
          topic: topics[0],
          message: "",
        });
      } else {
        setError(data.message || "Message could not be sent.");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <PageShell
      docTitle="Contact Us"
      icon={MessageSquare}
      eyebrow="Contact Us"
      title="We’d love to"
      accent="hear from you"
      lead="Suggest a tool, report a wrong result or just say hello. Every message is read by a real person."
      faqs={contactFaqs}
      faqDescription="Quick answers before you get in touch."
    >
      <section className="about-section">
        <div className="about-wrap contact-layout">
          <div className="contact-info">
            {/* <div className="about-card">
              <span className="about-icon"><Mail size={24} /></span>
              <h3>Email us</h3>
              <p>
                <a className="contact-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </p>
            </div> */}
            <div className="about-card">
              <span className="about-icon"><Clock size={24} /></span>
              <h3>Response time</h3>
              <p>We usually reply within a few working days.</p>
            </div>
            <div className="about-card">
              <span className="about-icon"><Scale size={24} /></span>
              <h3></h3>
              <p>
                Check our <Link className="contact-link" to="/tools">tools</Link>, the{" "}
                <Link className="contact-link" to="/disclaimer">disclaimer</Link> and the FAQ below. We cannot give personal financial or medical advice.
              </p>
            </div>
          </div>

          <form className="contact-form" onSubmit={submit}>
            <h2>Send a message</h2>

            <div className="contact-row">
              <label>
                <span>Your name</span>
                <input required value={form.name} onChange={set("name")} placeholder="Your name" autoComplete="name" />
              </label>
              <label>
                <span>Email address</span>
                <input required type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" />
              </label>
            </div>

            <label>
              <span>Topic</span>
              <select value={form.topic} onChange={set("topic")}>
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>

            <label>
              <span>Message</span>
              <textarea required rows={6} value={form.message} onChange={set("message")} placeholder="Tell us how we can help…" />
            </label>

            <button
              type="submit"
              className="about-btn contact-submit"
              disabled={sending}
            >
              <Send size={18} />
              {sending ? "Sending..." : "Send message"}
            </button>


            {sent && (
              <p className="contact-note" role="status">
                Thank you! Your message has been sent successfully.
                We will contact you soon.
              </p>
            )}

            {error && (
              <p className="contact-note" role="alert">
                {error}
              </p>
            )}
          </form>
        </div>
      </section>
    </PageShell>
  );
}

/* =========================================================
   404
========================================================= */
export function NotFoundPage() {
  useEffect(() => {
    document.title = "Page not found — CalcHub India";
  }, []);
  return (
    <div className="about-page">
      <Header />
      <main>
        <section className="about-hero" style={{ minHeight: "60vh", display: "flex", alignItems: "center" }}>
          <div className="about-wrap">
            <span className="about-eyebrow">404</span>
            <h1>
              Page <span className="hero-blue">not found</span>
            </h1>
            <p className="about-lead">The page you are looking for does not exist or has moved. Try one of our tools instead.</p>
            <div className="about-cta">
              <Link to="/tools" className="about-btn">
                Browse all tools <ArrowRight size={18} />
              </Link>
              <Link to="/" className="about-btn about-btn-ghost">Back to home</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
