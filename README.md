# Ratecraft — freelance hourly rate calculator

A free, dependency-free web tool that turns an income goal, business costs, tax reserve, time off
and platform fees into the hourly, day and project rate you actually need — then writes the client
email that quotes it.

- **Live:** https://tnfhzl93-boop.github.io/freelance-rate-calculator/
- **Stack:** static HTML + one stylesheet. No framework, no build step. Google Analytics 4 (measurement ID `G-4LMCH5Y685`) counts page views.
- **Privacy:** every calculation runs in the browser; the numbers you type are never sent or stored (see `/privacy/`).
- **Search:** Google Search Console URL-prefix property for the path above, verified with `google07a908c5105b1cb7.html`; `sitemap.xml` submitted 16 December 2026.
- **Contact:** tnfhzl931@naver.com (or the issue tracker for a public fix).
- **Planner link:** the income calculators (rate, fee, contractor vs employee, 1099 tax) and the invoice generator end their result/preview panel with a small promo card for our paid *The 2027 Reset Planner* (Gumroad, launch code `RESET40`). Clicks send GA4 event `planner_click` with `link_url`, `link_text` and `placement`.

## What it does

| Mode | Input | Output |
|---|---|---|
| Find my rate | income goal, costs, billable hours/week, working weeks, tax reserve (free % or a country preset), optional paid time off, gap weeks, health insurance, retirement and platform/payment/currency fee | hourly, day, week, annual revenue to invoice, the split of keep / tax / costs / fee, the billable-hours assumption, and a live step-by-step breakdown |
| Check my rate | current hourly rate and capacity | annual revenue, tax, costs, take-home, monthly take-home |
| Client quote | client name, estimated project hours | copy-ready quote email with hourly, day rate and project range |

Features: six role presets (UI/UX, web dev, copywriting, video, marketing, photography), five
currencies (USD, EUR, GBP, CAD, AUD), shareable calculation links, WebApplication + FAQPage
structured data, responsive layout down to 320px, zero network requests after load.

## Shareable calculation links

All five calculators mirror their input into the query string and offer a "Copy link to this
calculation" button, so a result can be posted to Reddit, Discord, Slack or X and reopen exactly.

| Page | Example |
|---|---|
| Rate calculator | `/?mode=find&cur=USD&goal=72000&exp=14000&h=24&w=48&tax=28&pto=10&gap=2&health=4800&ret=6000` |
| Rate calculator (check) | `/?mode=check&rate=65&h=25&w=46&exp=12000&tax=25` |
| Fee calculator | `/tools/fee-calculator/?plat=etsy&mode=forward&amt=100&eads=15` |
| AI cost calculator | `/tools/ai-cost-calculator/?mode=cost&in=1500&out=400&pd=500&days=30&jan=1` |
| Contractor vs employee | `/tools/contractor-vs-employee-calculator/?mode=salary&st=single&sal=90000&h=32&w=46&ben=7000&match=2700&cost=3000&health=6000` |
| 1099 self-employment tax | `/tools/self-employment-tax-calculator/?mode=profit&profit=80000&st=single&w2=0&state=0` |
| Invoice generator | `/tools/invoice-generator/` (no shareable query string — invoice data is never put in a URL or stored) |

Keys — rate: `mode` (find/check), `cur`, `goal`, `exp`, `h`, `w`, `tax`, `rate`, `pto`, `gap`,
`health`, `ret`, `pfee`, plus the older `role` preset link. The tax preset dropdown (`TAX_PRESETS` in the
script: US 15.3% SE-only or 25%, UK 30%, EU 35%, Canada 28%, Australia 30%) only fills the `tax` box,
so the shared link stores the resulting number, not the preset. Fee: `plat`, `mode` (forward/reverse), `amt`,
`pp`, `ppi`, `si`, `sc`, `eads`, `elist`, `uw`, `uwf`, `gd`, `gv`, `cp`, `cf`, `xp`, `xf`.
AI: `mode` (cost/budget), `in`, `iu`, `out`, `ou`, `pd`, `budget`, `days`, `cache`, `batch`, `jan`.
Contractor vs employee: `mode` (salary/rate), `st`, `sal`, `rate`, `h`, `w`, `ben`, `match`, `cost`,
`health`. 1099 tax: `mode` (profit/receipts), `profit`, `rec`, `exp`, `st`, `w2`, `state`, `wh`.

## Structure

```
index.html                     the calculator (single file, inline CSS + JS)
assets/site.css                shared styles for the inner pages
assets/tool.css                shared styles for the tool pages
assets/tax-2026.js             2026 federal tax constants and arithmetic, shared by the two tax tools
assets/og-image.png            1200×630 social card (rate calculator)
assets/og-fee.png              1200×630 social card (fee calculator)
assets/og-ai.png               1200×630 social card (AI cost calculator)
assets/og-contract.png         1200×630 social card (contractor vs employee)
assets/og-tax.png              1200×630 social card (1099 self-employment tax)
assets/og-invoice.png          1200×630 social card (invoice generator)
assets/favicon.svg             icon (also inlined as a data URI in each page)
assets/apple-touch-icon.png    180×180
tools/fee-calculator/index.html   platform fee maths both ways, payout badges, invoice wording
tools/ai-cost-calculator/index.html   token pricing, budget reverse mode, January 2027 notice
tools/contractor-vs-employee-calculator/index.html   1099 vs W-2 both directions, break-even hours table
tools/self-employment-tax-calculator/index.html      Schedule SE, 2026 brackets, quarterly dates
tools/invoice-generator/index.html     free invoice generator: live A4/Letter preview, print or save as PDF, 100% client-side
about/index.html               who runs it, what it does not do, contact
privacy/index.html             privacy and cookie policy (AdSense-ready)
articles/index.html            guide hub
articles/<slug>/index.html     13 long-form guides, Article + BreadcrumbList JSON-LD
robots.txt                     allows everything, points at the sitemap
sitemap.xml                    22 URLs
```

## Editing

Pushing to `main` is the deploy — GitHub Pages serves the repository root.

- The calculator lives entirely in `index.html`. Its role presets are the `PRESETS` object in the
  inline script; the table in the "What the role presets assume" section repeats those numbers, so
  change both together.
- When adding a page, add its URL to `sitemap.xml`, add it to the header and footer navigation of
  every page, and link it from the hub's tools section so it is reachable by crawling.
- The two tax tools share `assets/tax-2026.js`. The 2026 constants (brackets, standard deduction,
  wage base, Additional Medicare thresholds, QBI cap) live there and nowhere else — update it for a
  new tax year and bump the year in both pages' copy and structured data.
- The inner pages were generated once from fragments and are committed as plain HTML; they can now
  be edited directly. Reading times in the article headers are estimates at ~215 words per minute.
- The planner promo card sits at the bottom of each result `<aside>` on the four income calculators and below the preview on the invoice generator.
  Its styles are in `assets/tool.css` and inline in `index.html`; each page's `planner_click` script
  reads `data-promo-link` for the placement value. Update the price and code in all four together.

## License

Content and code © the repository owner.
