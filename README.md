# Exercise - Tank Dashboard

By Rahul Prasad

This dashboard was built for a coding challenge as part of an interview process. I've removed the name of the company from the project. Data is synthetic. 

## What it does

The dashboard displays total and savings metrics for tank cycles, specifically highlighting ---'s impact on resource saving.

- Metrics panel: total savings and usage for water (gal), energy (kWh), and cycle time, plus the percentage reduction vs. baseline
- Donut chart: relative savings contribution broken down by tank for a chosen metric; hover any segment for per-tank averages
- Tank selector: toggle individual tanks on/off; the list is derived dynamically from the CSV so new tanks appear automatically
- Date range picker: filter all metrics and the chart to a specific time window

## Tech stack

- [React Router v7](https://reactrouter.com/) (framework mode) with React 19
- [D3.js](https://d3js.org/) for the donut chart
- [shadcn/ui](https://ui.shadcn.com/) + Tailwind CSS v4 for components and styling
- TypeScript throughout

## Running locally

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`.
