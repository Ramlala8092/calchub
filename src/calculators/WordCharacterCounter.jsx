import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { tools } from "../data/tools";
import UniversalFAQ from "../components/UniversalFAQ";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";

const counterFaqs = [
  {
    q: "How does the word counter count words?",
    a: "It counts groups of characters separated by spaces, tabs or line breaks. Hyphenated words such as well-known count as one word.",
  },
  {
    q: "What is the difference between characters with spaces and without spaces?",
    a: "Characters with spaces counts every character, including spaces and line breaks. Characters without spaces counts only visible characters, which is useful for limits that ignore spaces.",
  },
  {
    q: "How is reading time calculated?",
    a: "Reading time assumes an average adult reads about 200 words per minute. Speaking time assumes about 130 words per minute, which is a comfortable speech pace.",
  },
  {
    q: "How are sentences and paragraphs counted?",
    a: "Sentences are counted using the end marks . ! ? and the Hindi danda (।). Paragraphs are blocks of text separated by one or more blank lines.",
  },
  {
    q: "Can I check a character limit for social media or SEO?",
    a: "Yes. Choose a preset such as X (Twitter) post, Instagram caption, meta description or SMS, or enter your own limit. The progress bar shows how many characters remain.",
  },
  {
    q: "Is my text saved or uploaded?",
    a: "No. All counting happens in your browser. Your text is not uploaded or stored, and it is cleared when you close or refresh the page.",
  },
];

const LIMIT_PRESETS = [
  { id: "none", label: "No limit", value: 0 },
  { id: "x", label: "X (Twitter) post — 280", value: 280 },
  { id: "insta", label: "Instagram caption — 2,200", value: 2200 },
  { id: "meta", label: "Meta description — 160", value: 160 },
  { id: "sms", label: "SMS — 160", value: 160 },
  { id: "custom", label: "Custom limit", value: 0 },
];

const STOP_WORDS = new Set(
  (
    "a an and are as at be but by for from had has have he her his i if in into is it its me my no not of on or our she so that the their them then there these they this to was we were what when which who will with you your"
  ).split(" ")
);

const SAMPLE_TEXT =
  "A good timetable helps you use your time well. Plan your subjects, add short breaks and review your plan every week.\n\nSmall habits make a big difference. Study a little every day, and your results will improve over time!";

const formatTime = (words, wpm) => {
  if (words === 0) return "0 sec";
  const total = Math.max(1, Math.round((words / wpm) * 60));
  if (total < 60) return `${total} sec`;
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return seconds === 0 ? `${minutes} min` : `${minutes} min ${seconds} sec`;
};

function analyze(text, ignoreCommon) {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const characters = Array.from(text).length;
  const noSpaces = Array.from(text.replace(/\s/g, "")).length;
  const sentences = trimmed
    ? trimmed.split(/[.!?।]+/).filter((part) => part.trim()).length
    : 0;
  const paragraphs = trimmed
    ? trimmed.split(/\n\s*\n/).filter((part) => part.trim()).length
    : 0;
  const lines = text ? text.split(/\r?\n/).length : 0;

  const tokens = (text.toLowerCase().match(/[\p{L}\p{N}'’-]+/gu) || []).map((t) =>
    t.replace(/^['’-]+|['’-]+$/g, "")
  ).filter(Boolean);

  const letters = tokens.reduce((sum, t) => sum + Array.from(t).length, 0);
  const averageLength = tokens.length ? letters / tokens.length : 0;
  const longest = tokens.reduce(
    (best, t) => (Array.from(t).length > Array.from(best).length ? t : best),
    ""
  );

  const counts = new Map();
  tokens.forEach((token) => {
    if (ignoreCommon && (STOP_WORDS.has(token) || Array.from(token).length < 2)) return;
    counts.set(token, (counts.get(token) || 0) + 1);
  });
  const keywords = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8);

  return {
    words,
    characters,
    noSpaces,
    sentences,
    paragraphs,
    lines,
    averageLength,
    longest,
    keywords,
    readingTime: formatTime(words, 200),
    speakingTime: formatTime(words, 130),
  };
}

const toTitleCase = (text) =>
  text
    .toLowerCase()
    .replace(/(^|[\s\-(])(\p{L})/gu, (match, before, letter) => before + letter.toUpperCase());

const toSentenceCase = (text) =>
  text
    .toLowerCase()
    .replace(/(^\s*|[.!?।]\s+)(\p{L})/gu, (match, before, letter) => before + letter.toUpperCase());

const cleanSpaces = (text) =>
  text
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export default function WordCounter() {
  const [text, setText] = useState("");
  const [ignoreCommon, setIgnoreCommon] = useState(true);
  const [limitId, setLimitId] = useState("none");
  const [customLimit, setCustomLimit] = useState("500");
  const [copied, setCopied] = useState("");
  const [notice, setNotice] = useState("");

  const stats = useMemo(() => analyze(text, ignoreCommon), [text, ignoreCommon]);

  const preset = LIMIT_PRESETS.find((item) => item.id === limitId);
  const customValue = Number(customLimit);
  const limit =
    limitId === "custom"
      ? Number.isInteger(customValue) && customValue > 0
        ? customValue
        : 0
      : preset.value;
  const used = stats.characters;
  const percent = limit ? Math.min(100, (used / limit) * 100) : 0;
  const over = limit > 0 && used > limit;
  const barColor = over ? "bg-red-500" : percent >= 90 ? "bg-amber-500" : "bg-blue-600";

  const flash = (key) => {
    setCopied(key);
    setTimeout(() => setCopied(""), 1800);
  };

  const copyText = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      flash("text");
    } catch {
      setNotice("Copy was blocked by the browser. Select the text and press Ctrl+C.");
    }
  };

  const copySummary = async () => {
    const summary = [
      `Words: ${stats.words}`,
      `Characters (with spaces): ${stats.characters}`,
      `Characters (no spaces): ${stats.noSpaces}`,
      `Sentences: ${stats.sentences}`,
      `Paragraphs: ${stats.paragraphs}`,
      `Reading time: ${stats.readingTime}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      flash("summary");
    } catch {
      setNotice("Copy was blocked by the browser.");
    }
  };

  const pasteText = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      setText((current) => current + clip);
      setNotice("");
    } catch {
      setNotice("Paste was blocked by the browser. Click inside the box and press Ctrl+V.");
    }
  };

  const hasText = text.length > 0;
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
  const smallButton =
    "flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <>
      <Header />

      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="mb-8">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                  WRITING TOOL
                </span>
                <h1 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">
                  Word &amp; Character Counter
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Count words, characters, sentences and paragraphs instantly,
                  and check reading time and character limits as you type.
                </p>
              </div>

              <div className="mb-5">
                <label htmlFor="counterText" className="mb-2 block text-sm font-bold text-slate-800">
                  Your Text
                </label>
                <textarea
                  id="counterText"
                  rows={10}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setNotice("");
                  }}
                  placeholder="Type or paste your text here..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-500">
                  {stats.words} word(s) · {stats.characters} character(s). Your text stays in your browser.
                </p>
              </div>

              <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button type="button" onClick={pasteText} className={smallButton}>
                  <Icons.ClipboardPaste size={15} />
                  Paste
                </button>
                <button type="button" onClick={copyText} disabled={!hasText} className={smallButton}>
                  {copied === "text" ? <Icons.Check size={15} /> : <Icons.Copy size={15} />}
                  {copied === "text" ? "Copied" : "Copy Text"}
                </button>
                <button type="button" onClick={() => setText(SAMPLE_TEXT)} className={smallButton}>
                  <Icons.FileText size={15} />
                  Sample
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setText("");
                    setNotice("");
                  }}
                  disabled={!hasText}
                  className={smallButton}
                >
                  <Icons.Trash2 size={15} />
                  Clear
                </button>
              </div>

              {notice && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  {notice}
                </div>
              )}

              <div className="mb-7">
                <span className="mb-3 block text-sm font-bold text-slate-800">Change Text Case</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <button type="button" disabled={!hasText} onClick={() => setText(text.toUpperCase())} className={smallButton}>
                    UPPER
                  </button>
                  <button type="button" disabled={!hasText} onClick={() => setText(text.toLowerCase())} className={smallButton}>
                    lower
                  </button>
                  <button type="button" disabled={!hasText} onClick={() => setText(toTitleCase(text))} className={smallButton}>
                    Title
                  </button>
                  <button type="button" disabled={!hasText} onClick={() => setText(toSentenceCase(text))} className={smallButton}>
                    Sentence
                  </button>
                  <button type="button" disabled={!hasText} onClick={() => setText(cleanSpaces(text))} className={`${smallButton} col-span-2 sm:col-span-1`}>
                    Trim spaces
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="counterLimit" className="mb-2 block text-sm font-bold text-slate-800">
                  Character Limit
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <select
                    id="counterLimit"
                    value={limitId}
                    onChange={(e) => setLimitId(e.target.value)}
                    className={inputClass}
                  >
                    {LIMIT_PRESETS.map((item) => (
                      <option key={item.id} value={item.id}>{item.label}</option>
                    ))}
                  </select>
                  {limitId === "custom" && (
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={customLimit}
                      onChange={(e) => setCustomLimit(e.target.value)}
                      aria-label="Custom character limit"
                      className={inputClass}
                    />
                  )}
                </div>

                {limit > 0 ? (
                  <div className="mt-4">
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${barColor}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <p className={`mt-2 text-xs font-bold ${over ? "text-red-600" : "text-slate-600"}`}>
                      {over
                        ? `${(used - limit).toLocaleString("en-IN")} characters over the limit`
                        : `${(limit - used).toLocaleString("en-IN")} characters remaining`}{" "}
                      ({used.toLocaleString("en-IN")} / {limit.toLocaleString("en-IN")})
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">
                    {limitId === "custom"
                      ? "Enter a whole number greater than zero."
                      : "Choose a preset to track how many characters you have left."}
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Text Summary</h2>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {hasText ? "● Counting Live" : "● Ready to Count"}
                  </span>
                </div>
                <p className="mt-7 text-sm text-blue-100">Total Words</p>
                <p className="mt-2 text-3xl font-extrabold tabular-nums md:text-4xl">
                  {hasText ? stats.words.toLocaleString("en-IN") : "Start Typing"}
                </p>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {hasText
                    ? `${stats.characters.toLocaleString("en-IN")} characters, ${stats.sentences} sentence(s) and ${stats.paragraphs} paragraph(s).`
                    : "Type or paste your text on the left to see the counts update instantly."}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Characters (with spaces)" value={stats.characters.toLocaleString("en-IN")} />
                <Stat label="Characters (no spaces)" value={stats.noSpaces.toLocaleString("en-IN")} />
                <Stat label="Sentences" value={stats.sentences} />
                <Stat label="Paragraphs" value={stats.paragraphs} />
                <Stat label="Reading Time" value={stats.readingTime} />
                <Stat label="Speaking Time" value={stats.speakingTime} />
                <Stat label="Lines" value={stats.lines} />
                <Stat label="Avg. Word Length" value={hasText && stats.words ? `${stats.averageLength.toFixed(1)} letters` : "—"} />
              </div>

              <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Icons.Lightbulb className="mt-0.5 shrink-0 text-blue-600" size={20} />
                  <p className="text-sm leading-6 text-blue-800">
                    <strong>Tip:</strong> Meta descriptions work best at around
                    160 characters. Pick a preset on the left to see how much
                    space you have left.
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={copySummary}
                  disabled={!hasText}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {copied === "summary" ? <Icons.Check size={18} /> : <Icons.Copy size={18} />}
                  {copied === "summary" ? "Copied" : "Copy Summary"}
                </button>
              </div>
            </section>
          </div>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Keyword Density</h2>
                <p className="mt-2 text-sm text-slate-500">
                  {hasText && stats.keywords.length > 0
                    ? `Your most used words${stats.longest ? ` · Longest word: ${stats.longest}` : ""}`
                    : "Your most used words will appear here."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIgnoreCommon((value) => !value)}
                aria-pressed={ignoreCommon}
                className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${
                  ignoreCommon
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                }`}
              >
                Ignore common words: {ignoreCommon ? "On" : "Off"}
              </button>
            </div>

            {stats.keywords.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2">
                {stats.keywords.map(([word, count]) => {
                  const share = stats.words ? (count / stats.words) * 100 : 0;
                  return (
                    <div key={word} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="break-all text-sm font-bold text-slate-800">{word}</p>
                        <p className="shrink-0 text-xs font-bold text-slate-500">
                          {count}× · {share.toFixed(1)}%
                        </p>
                      </div>
                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{ width: `${Math.min(100, share * 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Icons.FileText size={27} />
                </span>
                <h3 className="mt-4 font-bold text-slate-800">No keywords yet</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Add some text above and the words you use most often will be listed here.
                </p>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Everything You Need to Know{" "}
                <span className="text-blue-600">About Word Counts</span>
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                Word and character counts help you meet assignment limits,
                write better social posts and keep SEO titles and descriptions
                within the right length.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Why Count Words?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Essays, applications and articles often have a word limit.
                  Checking your count while writing helps you stay within the
                  limit without cutting your best ideas at the last minute.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900">Why Do Character Limits Matter?</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Platforms such as X, SMS and search engines cut off text after
                  a set number of characters. Tracking your limit keeps your
                  message complete and readable.
                </p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-bold text-slate-900">Handy Length Guide</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Social Posts</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">X allows 280 characters. Instagram captions allow up to 2,200 characters.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">SEO Text</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Aim for about 160 characters in a meta description so it shows fully in search results.</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-5">
                    <h4 className="font-bold text-slate-900">Reading Time</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">About 200 words take one minute to read, and about 130 words take one minute to speak.</p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <RelatedTools />

          <UniversalFAQ
            title="Frequently Asked Questions"
            description="Find answers to common questions about counting words, characters, sentences and reading time."
            faqs={counterFaqs}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/50">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold tabular-nums text-slate-900">
        {value}
      </p>
    </div>
  );
}