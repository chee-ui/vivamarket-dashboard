# VivaMarket 3DS Compliance Dashboard

A real-time visual intelligence tool for VivaMarket's payments team to monitor 3DS transaction patterns, identify issuer outliers, and diagnose auth rate degradation after Brazil's Central Bank tightened fraud prevention mandates.

## How to Run

```bash
npm install
npm run dev
```

Opens at **http://localhost:5173**

## Design Decisions

**React + Vite** was chosen for its fast startup, hot module replacement, and modern component model — ideal for a dashboard that will be iterated on quickly. Vite's zero-config approach eliminates build overhead.

**Recharts** provides declarative, composable chart components that map cleanly to React's data-driven rendering model. The `PieChart` donut and `BarChart` components required minimal boilerplate while supporting the interactive click-to-filter behavior critical for exploration workflows.

**Tailwind CSS** (v4 via `@tailwindcss/vite`) enables rapid professional UI without a separate design system. Color-coded badges and conditional classes (red/yellow/green thresholds) are expressed inline, making the logic visible at the component level rather than hidden in CSS files.

**Static JSON** eliminates all backend setup friction. The 450 synthetic transactions (generated once via `generate-data.js`) cover 14 days with realistic issuer personalities, log-normal amount distributions, and flow-split ratios that mirror real 3DS deployment patterns.

**Hook-based filtering** (`useFilteredTransactions`) separates all data logic from presentation. Every derived aggregation — funnel stages, issuer stats, flow breakdown — is computed via `useMemo` inside a single hook. Components receive only the pre-aggregated props they need; no raw data leaks into the UI layer.

## Visualizations

| Component | Purpose |
|-----------|---------|
| **KPI Cards** | Instant top-line read: auth rate color-coded red/yellow/green against 80% target |
| **Transaction Funnel** | SVG funnel showing drop-off at each stage (Initiated → 3DS → Authenticated → Approved) |
| **Flow Breakdown Donut** | Proportional split of frictionless / challenge / no-3DS; click to filter |
| **Auth Rate by Flow** | Bar chart comparing approval rates across flow types with 80% reference line |
| **Issuer Analysis** | Horizontal bars (challenge rate vs auth rate per issuer) + summary table for outlier detection |
| **Transaction Table** | Paginated (25/page), sortable detail view with color-coded status badges |

## Data Generation

```bash
node --input-type=module < generate-data.js
```

Regenerates `src/data/transactions.json` with 450 synthetic transactions. Issuer personalities (challenge rates, auth rates) are hard-coded to ensure Itaú Unibanco and Caixa Econômica appear as outliers with 60%+ challenge rates.

## What's Next

- **Real-time feed**: Replace static JSON with a WebSocket connection to the payments processor event stream
- **CSV export**: Add a "Download filtered data" button for offline analysis in Excel
- **Trend sparklines**: Per-issuer 7-day auth rate sparkline in the issuer table to show trajectory
- **Alerting thresholds**: Configurable per-issuer auth rate floor; email/Slack alert when breached
- **Recharts animations**: Animate chart transitions on filter change to reinforce cause-and-effect
- **Mobile layout**: Collapse sidebar into a bottom drawer for tablet/mobile field use
