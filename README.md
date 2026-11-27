# CalcHub India

React + Vite starter for an Indian daily-life calculators and utility tools hub.

## Run locally

```bash
npm install
npm run dev
```

Build for deployment:

```bash
npm run build
npm run preview
```

## Included
- Responsive homepage with instant search, category filters, dark mode and English/Hindi toggle control.
- Dedicated routes for all 33 listed tools.
- Working SIP calculator with live sliders, donut chart, PDF/PNG report and WhatsApp share.
- Working GST calculator with inclusive/exclusive mode, 5/12/18/28% rates and CGST/SGST split.
- Working client-side QR generator for URL, text, Wi-Fi, WhatsApp and UPI with color and logo options.
- Shared report, layout, SEO/FAQ and number-formatting components.

## Important implementation status
The remaining 30 tools currently have dedicated route placeholders, not complete calculator logic. Their formulas, input validation, domain-specific assumptions and tests must be implemented before representing them as production-ready. The UI language toggle currently switches its label only; translations need to be added. The QR generator exports PNG; SVG export and image-to-QR decoding are not included. The report component is shared and currently wired to SIP and GST; wire it to each finished calculator and add chart/table capture as needed.

## Production checklist
- Validate finance/tax formulas against current Indian rules and show effective tax year where applicable.
- Add unit/integration tests for edge cases and rounding.
- Add accessibility labels, keyboard tests, metadata/canonical URLs and sitemap.
- Add privacy policy, terms, disclaimer and contact/about pages before advertising.
- Test PDF overflow for long reports and mobile browser downloads.

Each non-flagship route has its own file under `src/calculators/placeholders/` so implementation can proceed one tool at a time without changing route architecture.

## Latest UI update

- **Theme system** – `src/index.css` holds the brand tokens (black `#111827`, blue `#2563eb`, green `#16a34a` and their tints) for light and `html.dark`. `tailwind.config.js` maps Tailwind's slate/blue/emerald/amber shades to the same tokens, so every page switches theme together. The toggle lives in `Header.jsx`, the choice is saved in `localStorage` (`calchub-theme`) and applied before first paint from `index.html`.
- **Uniform headings** – one h1–h4 scale defined in `index.css` (`--h1-size` … `--h4-size`).
- **Related tools** – `components/RelatedTools.jsx` shows 8 tools (same category first, then others) on every tool page.
- **FAQ** – `components/UniversalFAQ.jsx` always renders exactly 6 questions.
- **About page** – `pages/AboutPage.jsx`, route `/about`, linked in header and footer.
- **Responsive** – mobile hamburger menu, overflow guards and breakpoints for cards, forms, FAQ and About.
