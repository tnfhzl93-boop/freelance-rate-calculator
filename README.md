# Ratecraft — freelance hourly rate calculator

A free, dependency-free web tool that turns an income goal, business costs, tax reserve, time off
and platform fees into the hourly, day and project rate you actually need — then writes the client
email that quotes it.

- **Live:** https://tnfhzl93-boop.github.io/freelance-rate-calculator/
- **Stack:** static HTML + one stylesheet. No framework, no build step, no tracking script.
- **Privacy:** every calculation runs in the browser; nothing is sent or stored.

## What it does

| Mode | Input | Output |
|---|---|---|
| Find my rate | income goal, costs, billable hours/week, working weeks, tax reserve, optional paid time off, health insurance, retirement and platform fee | hourly, day, week, annual revenue to invoice and the split of keep / tax / costs / fee |
| Check my rate | current hourly rate and capacity | annual revenue, tax, costs, take-home, monthly take-home |
| Client quote | client name, estimated project hours | copy-ready quote email with hourly, day rate and project range |

Features: six role presets (UI/UX, web dev, copywriting, video, marketing, photography), five
currencies (USD, EUR, GBP, CAD, AUD), deep links (`/?role=uiux`), WebApplication + FAQPage
structured data, responsive layout down to 320px, zero network requests after load.

## Structure

```
index.html                     the calculator (single file, inline CSS + JS)
assets/site.css                shared styles for the inner pages
assets/tool.css                shared styles for the two tool pages
assets/og-image.png            1200×630 social card (rate calculator)
assets/og-fee.png              1200×630 social card (fee calculator)
assets/og-ai.png               1200×630 social card (AI cost calculator)
assets/favicon.svg             icon (also inlined as a data URI in each page)
assets/apple-touch-icon.png    180×180
tools/fee-calculator/index.html   platform fee maths both ways, payout badges, invoice wording
about/index.html               who runs it, what it does not do, contact
privacy/index.html             privacy and cookie policy (AdSense-ready)
articles/index.html            guide hub
articles/<slug>/index.html     8 long-form guides, Article + BreadcrumbList JSON-LD
robots.txt                     allows everything, points at the sitemap
sitemap.xml                    12 URLs
```

## Editing

Pushing to `main` is the deploy — GitHub Pages serves the repository root.

- The calculator lives entirely in `index.html`. Its role presets are the `PRESETS` object in the
  inline script; the table in the "What the role presets assume" section repeats those numbers, so
  change both together.
- When adding a page, add its URL to `sitemap.xml` and link it from the footer or the guides hub so
  it is reachable by crawling.
- The inner pages were generated once from fragments and are committed as plain HTML; they can now
  be edited directly. Reading times in the article headers are estimates at ~215 words per minute.

## License

Content and code © the repository owner.
