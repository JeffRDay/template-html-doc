# template-html-doc

JavaScript-based template repository for generating responsive HTML reports with LLMs.

The repo is designed for software development, software delivery, architecture, and engineering effectiveness reports where you need a mix of:

- executive summaries
- tables and action registers
- process or architecture diagrams
- lightweight interactive filtering
- trend and composition charts

## Included libraries

- `Alpine.js` for small interactive behaviors
- `Tailwind CSS` for responsive layout and styling
- `Mermaid` for process, flow, and architecture diagrams
- `Grid.js` for searchable and sortable tables
- `Chart.js` for delivery and risk visualizations

The template uses CDN-hosted browser libraries so the repo stays simple and easy for an LLM to modify without a build pipeline.

## Quick start

```bash
npm run dev
```

Then open `http://127.0.0.1:4321`.

## Repository structure

- `index.html`: showcase report demonstrating the built-in components
- `assets/styles.css`: shared visual system and component styling
- `assets/app.js`: Alpine.js application logic plus Grid.js, Mermaid, and Chart.js wiring
- `data/showcase-report.js`: example report content model
- `data/sample-report-data.csv`: sample monthly metrics and initiative rows used by the showcase report
- `templates/report-template.html`: placeholder-oriented starting point for new reports
- `server.js`: zero-dependency local preview server

## LLM workflow

1. Start from `templates/report-template.html` or clone `index.html`.
2. Ask your LLM to produce:
   - a CSV of monthly metrics and initiative rows
   - mermaid diagram definitions
   - section narrative text and metadata
3. Put the structured narrative in a JavaScript data file like `data/showcase-report.js`.
4. Put the evidence rows in a CSV like `data/sample-report-data.csv`.
5. Adjust the page structure only when the engagement needs a new section type.

## Suggested prompt

```text
Generate a responsive HTML report for a software delivery assessment using this repository's structure.

Return structured content for:
- title, kicker, summary, and tags
- executive summary cards
- narrative paragraphs
- a Mermaid diagram
- a CSV with monthly metric rows and initiative rows
- constraints, risks, and recommended actions

Use concise, evidence-based language suitable for engineering leaders and delivery stakeholders.
```

## Notes

- The showcase report is intentionally content-rich so you can use it as a reference output.
- The showcase charts and Grid.js table are populated from `data/sample-report-data.csv`.
- If you want fully offline reports, the next step is to vendor the browser libraries locally instead of using CDNs.
