# AI Notes

Use this repo to generate or edit a single-column HTML report for software delivery, engineering effectiveness, or architecture reviews.

## App location

- Main app: [app/](/home/jday/49Labs/github/template-html-doc/app)
- Entry HTML: [app/index.html](/home/jday/49Labs/github/template-html-doc/app/index.html:1)
- App logic: [app/src/main.js](/home/jday/49Labs/github/template-html-doc/app/src/main.js:1)
- Styles: [app/src/style.css](/home/jday/49Labs/github/template-html-doc/app/src/style.css:1)
- CSV input: [app/src/data.csv](/home/jday/49Labs/github/template-html-doc/app/src/data.csv:1)

## Current stack

- `vite`
- `alpinejs`
- `mermaid`
- `chart.js`
- `gridjs`
- plain CSS only

Do not add Tailwind-based formatting. Keep styling in `app/src/style.css`.

## Report shape

Keep the page as a single-column report, not a multi-column dashboard.

## Data contract

The app bundles `app/src/data.csv` into the report at build time.

`npm run build` generates a standalone portable file at `app/dist/report.html`.

`npm run build:site` generates the normal Vite site output.

The table is generic:

- infer Grid.js columns from whatever CSV headers exist
- if a `status` column exists, show status filter buttons

The chart is conditional:

- find one label-like column such as `period`, `month`, `date`, `label`, `name`, or `x`
- find one or two numeric columns
- if found, render a Chart.js bar chart
- if not found, show the explanatory no-chart message

Update the table and chart to meet the needs of the data.csv.

## Content model

Most report copy is stored in `reportData` inside `app/src/main.js`.

Update there when changing:

- title
- kicker
- summary
- tags
- executive summary paragraphs
- constraints
- Mermaid definition
- prompt scaffold

CSV-derived cards and metrics are computed at runtime from `data.csv`.

The portable export is generated from the built app and depends on a single bundled app script so Mermaid works correctly in `report.html`.

## Constraints to preserve

- use only the installed app packages
- keep Mermaid centered in its container
- keep Mermaid working in the standalone `app/dist/report.html` export
- keep Grid.js for the table
- keep Chart.js for the chart
- keep CSS in its own file
- avoid width/overflow regressions on smaller screens

## Local commands

```bash
cd app
npm run dev
```

```bash
cd app
npm run build
```

This writes a standalone file to `app/dist/report.html`.

```bash
cd app
npm run build:site
```
