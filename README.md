# Leetcode Companywise Interview Questions

![leetcode-companywise-interview-questions](https://socialify.git.ci/snehasishroy/leetcode-companywise-interview-questions/image?description=1&font=JetBrains+Mono&forks=1&language=1&name=1&owner=1&pattern=Solid&stargazers=1&theme=Dark)

This repository contains Company Wise Questions of LeetCode, categorized based on their recency.

- Last 30 Days
- Last 3 Months
- Last 6 Months
- Last 1 Year
- All

Attributes like Difficulty, Acceptance %, Frequency % are also added to enable filtering.

> This repository contains the snapshot as of **21st Feb 2026**.
>
> If you need to sort/filter the questions based on frequency/difficulty, please clone the repo and perform operations in any CSV Editor (Excel / Google Sheets / OpenOffice Calc)

## If you have LeetCode Premium and want to contribute back

- Code to scrap the solutions is present [here](https://github.com/snehasishroy/leetcode-companywise-interview-questions/blob/master/src/main/java/Scraper.java).

- If the selenium browser does not open, you might need to update _selenium-java_ to the latest version.

- If you have LeetCode premium and want to contribute back, please clone the repo and setup the Java Project in the IDE of your choice.
  Run the scraper after filling in your UserName and Password [here](https://github.com/snehasishroy/leetcode-companywise-interview-questions/blob/master/src/main/java/Scraper.java#L17), without which the code won't work.

- In case you get a timeout during page reloads, do increase the default timeout value set [here](https://github.com/snehasishroy/leetcode-companywise-interview-questions/blob/master/src/main/java/Scraper.java#L19)

- Once the code is finished (which should take ~3 hours), create a Pull Request and I will be happy to merge it. Thank you for your contribution :)

# Star History

![Alt text](https://api.star-history.com/svg?repos=snehasishroy/leetcode-companywise-interview-questions)

## Web App

A LeetCode-styled static frontend lives under [app/](app/). It parses every company's CSVs into compact JSON at build time, then renders:

- a searchable, sortable list of all companies,
- per-company views with tabs for **30 Days / 3 Months / 6 Months / 6+ Months / All Time**,
- LeetCode-like problem table with difficulty colors, acceptance, frequency bars, search, and difficulty/status filters,
- one-click solved toggle that is **shared across companies** (saved in `localStorage`), with export/import/reset.

### Run locally

```bash
cd app
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs to app/dist
```

`npm run build:data` regenerates `app/public/data/*.json` from the repo CSVs (run automatically by `dev` and `build`).

### Deployment

A GitHub Actions workflow at [.github/workflows/pages.yml](.github/workflows/pages.yml) builds the app on every push to `main`/`master` and publishes `app/dist` to **GitHub Pages**. To enable: in the repo's **Settings → Pages**, set _Source_ to **GitHub Actions**.

## Happy LeetCoding. May the force be with you.
