# Freelance Hourly Rate Calculator

A single-page, dependency-free web tool that turns an income goal, business expenses, billable
hours and a tax reserve into the hourly / day / week rate you actually need — and shows what a
current rate really pays you after tax and costs.

- **Live:** https://tnfhzl93-boop.github.io/freelance-rate-calculator/
- **File:** `index.html` (one file, no external libraries, no build step)
- **Privacy:** every calculation runs in the browser; nothing is sent anywhere.

## What it does

| Mode | Input | Output |
|---|---|---|
| Find my rate | income goal, business expenses, billable hours/week, working weeks, tax reserve % | required hourly, day, week and yearly revenue + cost split |
| Check my rate | current hourly rate | yearly revenue, tax, expenses, take-home, monthly take-home |

Five currencies (USD, EUR, GBP, CAD, AUD), responsive layout, copy-to-clipboard results,
FAQ with FAQPage / WebApplication structured data.

## Deploy

Static hosting on GitHub Pages from the repository root (`main` branch). No build step: pushing
`index.html` is the deploy.

## License

Content and code © the repository owner.
