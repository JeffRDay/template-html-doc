import Alpine from "alpinejs";
import Chart from "chart.js/auto";
import { Grid, html } from "gridjs";
import "gridjs/dist/theme/mermaid.css";
import mermaid from "mermaid";
import embeddedCsv from "./data.csv?raw";
import "./style.css";

const reportData = {
  meta: {
    kicker: "Responsive HTML Report Template",
    title: "Software delivery report sample built with the Vite app in /app",
    summary:
      "This sample shows a report-first layout for engineering assessments, architecture reviews, and delivery briefings using Alpine, Mermaid, Chart.js, and CSS-driven styling.",
    tags: ["Vite", "Alpine", "Mermaid", "Chart.js", "CSS", "CSV-backed"]
  },
  dataSources: {
    csv: "embedded data.csv"
  },
  heroMetrics: [
    {
      label: "Format",
      value: "Single-column report",
      note: "The page is structured for reading top to bottom rather than dashboard scanning."
    },
    {
      label: "Audience",
      value: "Engineering + Delivery",
      note: "Built for status reviews, improvement plans, and architecture constraints."
    }
  ],
  summaryCards: [],
  executiveSummary: [
    "The report template is now shaped like a narrative document instead of a dashboard. Readers can move from headline, to evidence, to action register without jumping across parallel columns.",
    "CSV-backed metrics and initiatives keep the data model simple for LLM workflows. A model can generate narrative copy plus a flat file of evidence without needing to understand page mechanics.",
    "The sample scatter chart and table demonstrate how the installed packages in /app can support delivery reporting without adding extra libraries."
  ],
  constraints: [
    {
      title: "Use the installed app stack only",
      detail: "The sample stays inside the existing Vite app and uses Alpine, Mermaid, Chart.js, Grid.js, and plain CSS only."
    },
    {
      title: "Keep the report legible",
      detail: "One main content column improves reading flow for stakeholders who consume the report sequentially."
    },
    {
      title: "Keep the data portable",
      detail: "The evidence layer is still a simple CSV so report inputs can come from scripts, manual exports, or LLM generation."
    }
  ],
  mermaid: `flowchart TD
    A[Collect notes and metrics] --> B[Generate structured content]
    B --> C[Save any dataset as data.csv]
    C --> D[Load report in the Vite app]
    D --> E[Infer chart inputs and table columns]
    E --> F[Review with stakeholders]
    F --> G[Revise and publish]`,
  promptTemplate: `Generate content for a single-column software delivery report using this repository template.

Return:
- report title, kicker, summary, and 4 to 6 short tags
- 3 executive summary cards with title, value, and supporting text
- 2 to 4 executive summary paragraphs
- 3 delivery or architecture constraints with short explanations
- 1 Mermaid diagram that explains process, architecture, or operating flow
- 1 CSV file named data.csv
- the CSV can use any columns that fit the engagement
- if you want the report chart to render, include:
  1 label-like column such as period, month, date, label, or name
  1 or 2 numeric columns for the scatter chart series
- if you want status filtering in Grid.js, include a status column

Writing style:
- concise
- evidence-based
- specific to software delivery, engineering effectiveness, or architecture
- suitable for engineering leaders and delivery stakeholders
- no filler, no lorem ipsum

Layout intent:
- summary first
- evidence second
- actions last
- everything should read naturally in one vertical report flow`
};

function createReportApp() {
  return {
    report: structuredClone(reportData),
    expandedSummary: true,
    statusFilter: "all",
    csvHeaders: [],
    sampleDataRowCount: 0,
    chartReady: false,
    chartStatusMessage: "",
    hasStatusColumn: false,
    loadError: "",
    deliveryChart: null,
    initiativesGrid: null,
    gridRows: [],

    async init() {
      try {
        await this.loadSampleData();
        this.$nextTick(() => {
          this.renderMermaid();
          this.renderChart();
          this.renderGrid();
        });
        this.$watch("statusFilter", () => {
          this.renderGrid();
        });
      } catch (error) {
        this.loadError = error instanceof Error ? error.message : String(error);
      }
    },

    async loadSampleData() {
      const { headers, rows } = this.parseCsv(embeddedCsv);
      this.csvHeaders = headers;
      this.sampleDataRowCount = rows.length;
      this.applyData(rows);
    },

    parseCsv(csv) {
      const [headerLine, ...lines] = csv.trim().split(/\r?\n/);
      const headers = this.parseCsvLine(headerLine);

      return {
        headers,
        rows: lines
          .filter((line) => line.trim().length > 0)
          .map((line) => {
            const values = this.parseCsvLine(line);
            return headers.reduce((row, header, index) => {
              row[header] = values[index] || "";
              return row;
            }, {});
          })
      };
    },

    parseCsvLine(line) {
      const values = [];
      let current = "";
      let inQuotes = false;

      for (let index = 0; index < line.length; index += 1) {
        const char = line[index];
        const next = line[index + 1];

        if (char === '"' && next === '"' && inQuotes) {
          current += '"';
          index += 1;
          continue;
        }

        if (char === '"') {
          inQuotes = !inQuotes;
          continue;
        }

        if (char === "," && !inQuotes) {
          values.push(current.trim());
          current = "";
          continue;
        }

        current += char;
      }

      values.push(current.trim());
      return values;
    },

    toNumber(value) {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
    },

    applyData(rows) {
      if (rows.length === 0) {
        throw new Error("data.csv was loaded but contains no rows.");
      }

      this.gridRows = rows;
      this.hasStatusColumn = this.csvHeaders.some((header) => header.toLowerCase() === "status");

      const chartConfig = this.inferChartConfig(rows);
      this.chartReady = Boolean(chartConfig);
      this.chartContent = chartConfig;
      this.chartStatusMessage = chartConfig
        ? ""
        : "No compatible chart fields were detected in data.csv. Add one label column such as period, month, date, label, or name and one or two numeric columns to generate the scatter chart.";

      this.report.summaryCards = [
        {
          title: "CSV rows",
          value: String(rows.length),
          text: "The report grid is inferred directly from whatever rows are present in data.csv."
        },
        {
          title: "CSV columns",
          value: String(this.csvHeaders.length),
          text: "Grid.js columns are generated from the CSV headers instead of a fixed schema."
        },
        {
          title: "Chart inference",
          value: chartConfig ? "Enabled" : "Not detected",
          text: chartConfig
            ? `Using ${chartConfig.seriesNames.join(" + ")} against ${chartConfig.xAxis.toLowerCase()}.`
            : "Add a label column and numeric columns if you want the scatter chart to render."
        }
      ];

      this.report.heroMetrics = [
        {
          label: "Format",
          value: "Single-column report",
          note: "The page is structured for reading top to bottom rather than dashboard scanning."
        },
        {
          label: "Audience",
          value: "Engineering + Delivery",
          note: "Built for status reviews, improvement plans, and architecture constraints."
        },
        {
          label: "Rows Loaded",
          value: String(rows.length),
          note: "Any CSV content is surfaced through Grid.js without requiring a fixed schema."
        },
        {
          label: "Headers Found",
          value: String(this.csvHeaders.length),
          note: this.csvHeaders.join(", ")
        }
      ];
    },

    inferChartConfig(rows) {
      const labelHeaderCandidates = ["period", "month", "date", "label", "name", "x"];
      const labelHeader =
        this.csvHeaders.find((header) => labelHeaderCandidates.includes(header.toLowerCase())) || this.csvHeaders[0];

      const numericHeaders = this.csvHeaders.filter((header) => {
        const numericValues = rows
          .map((row) => row[header])
          .filter((value) => value !== "" && value != null);

        if (numericValues.length < 2) {
          return false;
        }

        return numericValues.every((value) => !Number.isNaN(Number(value)));
      });

      const seriesHeaders = numericHeaders.filter((header) => header !== labelHeader).slice(0, 2);

      if (!labelHeader || seriesHeaders.length === 0) {
        return null;
      }

      const chartRows = rows.filter((row) => row[labelHeader] && seriesHeaders.every((header) => row[header] !== ""));

      if (chartRows.length === 0) {
        return null;
      }

      const palette = [
        ["rgba(15, 118, 110, 0.78)", "rgb(15, 118, 110)"],
        ["rgba(217, 119, 6, 0.78)", "rgb(217, 119, 6)"]
      ];

      return {
        title: `${this.formatHeader(labelHeader)} trend`,
        xAxis: this.formatHeader(labelHeader),
        yAxis: "Value",
        labels: chartRows.map((row) => row[labelHeader]),
        datasets: seriesHeaders.map((header, index) => ({
          label: this.formatHeader(header),
          data: chartRows.map((row, rowIndex) => ({
            x: rowIndex + 1,
            y: this.toNumber(row[header])
          })),
          backgroundColor: palette[index][0],
          borderColor: palette[index][1],
          borderWidth: 1,
          pointRadius: 6,
          pointHoverRadius: 7,
          pointBackgroundColor: palette[index][1],
          pointBorderColor: "#ffffff",
          pointBorderWidth: 1.5,
          showLine: false
        })),
        seriesNames: seriesHeaders.map((header) => this.formatHeader(header)),
        hints: chartRows.map((row) =>
          seriesHeaders.map((header) => `${this.formatHeader(header)}: ${row[header]}`)
        )
      };
    },

    formatHeader(header) {
      return header
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
    },

    renderMermaid() {
      mermaid.initialize({
        startOnLoad: false,
        theme: "neutral"
      });

      mermaid.run({
        querySelector: "#report-mermaid"
      });
    },

    renderChart() {
      const canvas = document.getElementById("deliveryChart");

      if (!canvas || !this.chartReady || !this.chartContent) {
        return;
      }

      if (this.deliveryChart) {
        this.deliveryChart.destroy();
      }

      this.deliveryChart = new Chart(canvas, {
        type: "scatter",
        data: {
          datasets: this.chartContent.datasets
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: {
            title: {
              display: true,
              text: this.chartContent.title,
              color: "#0f172a",
              font: {
                family: "Trebuchet MS, Segoe UI, sans-serif",
                size: 18,
                weight: "700"
              },
              padding: {
                bottom: 16
              }
            },
            legend: {
              display: this.chartContent.datasets.length > 1,
              position: "bottom",
              labels: {
                boxWidth: 12,
                color: "#334155",
                font: {
                  family: "Trebuchet MS, Segoe UI, sans-serif",
                  size: 12
                }
              }
            },
            tooltip: {
              callbacks: {
                title: (items) => {
                  const pointIndex = (items[0]?.raw?.x || 1) - 1;
                  return this.chartContent.labels[pointIndex] || "";
                },
                label: (context) => `${context.dataset.label}: ${context.formattedValue}`
              }
            }
          },
          scales: {
            x: {
              type: "linear",
              beginAtZero: false,
              ticks: {
                stepSize: 1,
                color: "#475569",
                font: {
                  family: "Trebuchet MS, Segoe UI, sans-serif",
                  size: 12
                },
                callback: (value) => this.chartContent.labels[value - 1] || ""
              },
              grid: {
                display: false
              },
              min: 0.5,
              max: this.chartContent.labels.length + 0.5,
              afterBuildTicks: (scale) => {
                scale.ticks = this.chartContent.labels.map((_, index) => ({ value: index + 1 }));
              },
              title: {
                display: true,
                text: this.chartContent.xAxis,
                color: "#475569",
                font: {
                  family: "Trebuchet MS, Segoe UI, sans-serif",
                  size: 13,
                  weight: "700"
                }
              }
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: "#475569",
                font: {
                  family: "Trebuchet MS, Segoe UI, sans-serif",
                  size: 12
                }
              },
              grid: {
                color: "rgba(148, 163, 184, 0.2)"
              },
              title: {
                display: true,
                text: this.chartContent.yAxis,
                color: "#475569",
                font: {
                  family: "Trebuchet MS, Segoe UI, sans-serif",
                  size: 13,
                  weight: "700"
                }
              }
            }
          }
        }
      });
    },

    renderGrid() {
      const target = document.getElementById("initiatives-grid");

      if (!target) {
        return;
      }

      if (this.initiativesGrid) {
        this.initiativesGrid.destroy();
        target.innerHTML = "";
      }

      this.initiativesGrid = new Grid({
        columns: this.csvHeaders.map((header, index) => ({
          name: this.formatHeader(header),
          formatter: (cell) => {
            if (header.toLowerCase() === "status") {
              return html(`<span class="status-pill ${this.statusClass(cell)}">${cell}</span>`);
            }

            if (index === 0) {
              return html(`<span class="grid-cell-strong">${cell}</span>`);
            }

            return cell;
          }
        })),
        data: this.filteredRows().map((row) => this.csvHeaders.map((header) => row[header])),
        search: true,
        sort: true,
        pagination: {
          enabled: true,
          limit: 6
        }
      });

      this.initiativesGrid.render(target);
    },

    filteredRows() {
      if (!this.hasStatusColumn || this.statusFilter === "all") {
        return this.gridRows;
      }

      return this.gridRows.filter((row) => row.status === this.statusFilter);
    },

    statusClass(status) {
      if (status === "At Risk") {
        return "status-risk";
      }

      if (status === "Improving") {
        return "status-improving";
      }

      if (status === "Healthy") {
        return "status-healthy";
      }

      return "";
    },

    downloadDataFile() {
      const link = document.createElement("a");
      const file = new Blob([embeddedCsv], { type: "text/csv;charset=utf-8" });
      link.href = URL.createObjectURL(file);
      link.download = "data.csv";
      document.body.appendChild(link);
      link.click();
      URL.revokeObjectURL(link.href);
      link.remove();
    }
  };
}

window.reportApp = createReportApp;
window.Alpine = Alpine;
Alpine.start();
