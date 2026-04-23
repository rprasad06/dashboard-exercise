# Laminar Exercise - Tank Dashboard

By Rahul Prasad
For Laminar 

## What it does

The dashboard displays total and savings metrics for tank cycles, specifically highlighting Laminar's impact on resource saving.

- **Metrics panel** — total savings and usage for water (gal), energy (kWh), and cycle time, plus the percentage reduction vs. baseline
- **Donut chart** — relative savings contribution broken down by tank for a chosen metric; hover any segment for per-tank averages
- **Tank selector** — toggle individual tanks on/off; the list is derived dynamically from the CSV so new tanks appear automatically
- **Date range picker** — filter all metrics and the chart to a specific time window

## Tech stack

- [React Router v7](https://reactrouter.com/) (framework mode) with React 19
- [D3.js](https://d3js.org/) for the donut chart
- [shadcn/ui](https://ui.shadcn.com/) + Tailwind CSS v4 for components and styling
- TypeScript throughout

## Data format

Session data lives in `app/dashboard/data.csv`. Data provided by Laminar.

## Running locally

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`.

## What I'd add with more time

- **Backend / database** — currently all data is bundled as a static CSV at build time. A real deployment would stream session data from a database (e.g. Postgres via Vercel Marketplace) and expose it through a server loader so the dashboard reflects live data without a redeploy.
- **Per-tank detail view** — clicking a donut segment could drill into a full session history table for that tank.
- **Trend charts** — a time-series line chart showing savings over the selected date range would complement the aggregate donut.
- **Export** — CSV/PDF download of the filtered metrics.
