# Schelling Segregation Simulation (Web)

Interactive implementation of a Schelling-style segregation model on a **100x100** grid with **two agent groups** (red/blue), adjustable parameters, live grid rendering, and time-series plots of **% happy** and **mean % similar neighbors**.

## Features

- 100x100 grid (10,000 cells) with **red**, **blue**, and **empty** cells
- User controls:
  - **Population density** slider (0-100%, 1% steps) controlling total agents (0-10,000)
  - Shared **similarity threshold** for both groups
  - **Speed** (steps/second)
  - Collapsible advanced settings for color split, independent thresholds, seed, and `maxSteps`
- Simulation controls:
  - **Start**
  - **Pause/Resume**
  - **Step** (single iteration)
  - **Reset**
- Live outputs:
  - Canvas rendering of the grid
  - Single chart with two lines: **% happy** and **mean % similar**
  - Numeric readout of current step and metrics
- Model details:
  - Neighborhood is the 8 surrounding cells (Moore neighborhood)
  - Similarity uses **occupied neighbors only** as denominator
  - If an agent has **0 occupied neighbors**, it is treated as **happy** and counted as `p=1.0` for mean similarity
  - Updates are **synchronous** (decisions computed, then all movers relocate at once)
  - Movers relocate **uniformly at random** to empty cells (sampled without replacement)

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm (bundled with Node)

### Install

```bash
npm install
```

### Run locally (dev server)

```bash
npm run dev
```

Open the URL printed in the terminal (typically [http://localhost:5173](http://localhost:5173)).

### Build for production

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## How to Use

1. Set **Population Density** to choose total occupancy (`0-100%` of 10,000 cells).
2. Set the **Similarity Threshold** applied to both groups.
3. Optionally expand **Advanced settings** to change the color split, set separate thresholds, enter a reproducible seed, or change `maxSteps`.
4. Click Reset to generate the initial grid (also clears charts/history).
5. Click Start to run continuously, Pause/Resume to toggle, or Step to advance one iteration.
6. Watch the chart update:
   - **%Happy**: fraction of agents meeting their threshold
   - **Mean %Similar**: average similarity (occupied-neighbor denominator)

## Project Structure

```text
src/
  App.tsx
  components/
    ControlsPanel.tsx
    GridCanvas.tsx
    MetricsChart.tsx
    StatusBar.tsx
  sim/
    schelling.ts
    rng.ts
    types.ts
```

- `src/sim/` contains the model and deterministic RNG (seeded PRNG).
- `GridCanvas` renders the 100x100 grid efficiently using Canvas and `ImageData`.
- `MetricsChart` renders the two-line time series (`% happy`, `mean % similar`).

## Deployment

This app builds to static assets in `dist/` and can be deployed anywhere that serves static files.

### GitHub Pages

The included `.github/workflows/deploy.yml` workflow tests, builds, and deploys the app whenever a commit is pushed to `main`.

In the GitHub repository, select **Settings > Pages**, then set **Source** to **GitHub Actions**. The site will be published at:

```text
https://YOUR-USERNAME.github.io/schelling-segregation/
```

## Development Notes

- For performance, the grid is stored as a typed array (`Uint8Array`) and updated in place.
- The simulation uses a seeded PRNG (`mulberry32`) derived from the user-provided seed string.
- The app records metrics at Step 0 (initial state) and after each iteration until convergence or `maxSteps`.

## License

Add a license of your choice (e.g., MIT) if you plan to redistribute.
