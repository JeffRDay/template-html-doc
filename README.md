# template-html-doc

Template repository for LLM-assisted HTML reports focused on software delivery, engineering effectiveness, and architecture reviews.

The current implementation lives in [`app/`](/home/jday/49Labs/github/template-html-doc/app) as a Vite app that renders a single-column report with:

- Alpine-driven state and interactions
- Mermaid diagrams
- Chart.js bar charts
- Grid.js tables
- plain CSS styling
- a bundled `data.csv` input model

## What the sample does

The sample report in [app/index.html](/home/jday/49Labs/github/template-html-doc/app/index.html:1) is designed to read like a report rather than a dashboard. It includes:

- executive summary cards and narrative
- a snapshot section
- delivery and architecture constraints
- a centered Mermaid flow diagram
- a Chart.js bar chart inferred from `data.csv`
- a Grid.js table inferred from whatever CSV headers are present
- a reusable prompt scaffold for LLM-generated report content

## Data contract

The app expects a file named [app/src/data.csv](/home/jday/49Labs/github/template-html-doc/app/src/data.csv:1).

There is no fixed schema for the table. Grid.js will infer columns from any headers in the CSV.

The chart is inferred only when `data.csv` includes:

- one label-like column such as `period`, `month`, `date`, `label`, `name`, or `x`
- one or two numeric columns

Status filter buttons appear only if the CSV includes a `status` column.

## Stack

The app currently uses:

- `vite`
- `alpinejs`
- `mermaid`
- `chart.js`
- `gridjs`

Styling is in [app/src/style.css](/home/jday/49Labs/github/template-html-doc/app/src/style.css:1). Report behavior and CSV/chart/table inference live in [app/src/main.js](/home/jday/49Labs/github/template-html-doc/app/src/main.js:1).

## Portable output

`npm run build` now produces a standalone file at [app/dist/report.html](/home/jday/49Labs/github/template-html-doc/app/dist/report.html:1).

That file has the report CSS, JavaScript, and CSV data embedded so it can be sent as a single HTML document and opened directly in a browser.

The portable export currently relies on a single bundled app script so Mermaid can render correctly inside the standalone file.

## Quick start

From the app directory:

```bash
cd app
npm run dev
```

Then open the local Vite URL shown in the terminal.

To build for production:

```bash
cd app
npm run build
```

To build the normal Vite site output without the portable export step:

```bash
cd app
npm run build:site
```

## File map

- [app/index.html](/home/jday/49Labs/github/template-html-doc/app/index.html:1): sample report markup
- [app/src/main.js](/home/jday/49Labs/github/template-html-doc/app/src/main.js:1): Alpine app, CSV parsing, Mermaid render, Chart.js render, Grid.js render
- [app/src/style.css](/home/jday/49Labs/github/template-html-doc/app/src/style.css:1): report styling
- [app/src/data.csv](/home/jday/49Labs/github/template-html-doc/app/src/data.csv:1): bundled sample CSV input

## LLM workflow

1. Generate report copy for the sections already present in the sample report.
2. Generate a `data.csv` file that matches the engagement.
3. Replace the sample text in `app/src/main.js` with the new report metadata, narrative, constraints, and Mermaid definition.
4. Replace `app/src/data.csv` with the new dataset.
5. Reload the app and verify the inferred chart and Grid.js table still make sense for the CSV.

## Suggested prompt

```text
Generate content for a single-column software delivery report using this repository template.

Return:
- report title, kicker, summary, and 4 to 6 short tags
- 3 executive summary cards with title, value, and supporting text
- 2 to 4 executive summary paragraphs
- 3 delivery or architecture constraints with short explanations
- 1 Mermaid diagram that explains process, architecture, or operating flow
- 1 CSV file named data.csv

Rules for data.csv:
- the CSV can use any columns that fit the engagement
- if you want the report chart to render, include 1 label-like column and 1 or 2 numeric columns
- if you want status filtering in Grid.js, include a status column

Writing style:
- concise
- evidence-based
- specific to software delivery, engineering effectiveness, or architecture
- suitable for engineering leaders and delivery stakeholders
- no filler
```

## Notes

- The report layout is intentionally single-column.
- The table is generic; the chart is conditional.
- `npm run build` is the portable-report path. `npm run build:site` is the normal Vite site build.
- `html2pdf.js` may still be installed in `app/package.json`, but PDF export is not currently used by the app.
