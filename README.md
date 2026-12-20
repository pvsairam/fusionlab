# FusionLab

FusionLab is a free, independent interactive textbook for learning **Oracle Fusion Cloud**. It is built to help technical and functional consultants understand how real business processes work inside Oracle Fusion before touching a single setup screen.

Instead of reading dry walls of text, each completed lesson pairs plain English explanations with a **3D interactive model** you can rotate 360 degrees, tilt, zoom, expand, and test with real business scenarios.

## What is inside today

FusionLab is organized like a digital book with **6 pillars, 43 modules, nested submodules, and 182 topic outlines**.

Right now, **19 full lessons are complete** with custom interactive 3D models, official Oracle documentation links, setup sequences, client workshop questions, fit-gap trade-offs, risk checks, and test cases:

- **Foundations: Enterprise Structures (all 7 topics complete)**
  - The anatomy of an enterprise
  - Legal entities
  - Business units
  - Primary and secondary ledgers
  - Chart of accounts
  - Reference data sets
  - Balancing segment assignments
- **Foundations: Implementation Methodology (2 topics)**
  - Fit-gap analysis
  - Change impact and risk
- **ERP Financials and Procurement (5 topics)**
  - Journals and accounting
  - Invoice to pay
  - Invoice matching and tolerances
  - Bank reconciliation
  - Procure to pay
- **Human Capital Management (5 topics)**
  - Workforce structures
  - Legal employer and PSU
  - Work relationships and assignments
  - Legislative data groups
  - Payroll flows

The remaining **163 topics** are openly marked with a circle (`○`) in the contents tree as planned outlines. Topics stay marked as planned until their content is checked against official Oracle documentation and paired with a dedicated 3D visual.

## How to interact with the 3D models

- **Drag left or right** to spin a full 360 degrees.
- **Drag up or down** to tilt from underneath the model all the way to a top-down view.
- Use the toolbar buttons in the top-right corner of any model to turn on **360°** spin, toggle **Labels**, **Zoom (- / +)**, or **Expand** the model to fill your screen.
- Click the **Try scenario** buttons below each model to watch real consulting situations play out right away.
- Prefer no 3D or using a device without WebGL? Every lesson automatically supports a clean static diagram fallback (you can also preview it anytime by adding `?fallback=1` to the URL).

## Run it on your own computer

### Option 1: Open the ready-to-run build (fastest)

You only need Python (or any static web server):

```bash
git clone https://github.com/pvsairam/fusionlab.git
cd fusionlab
python -m http.server 8000 --directory dist
```

Then open **http://localhost:8000** in your browser. Everything is bundled locally, so it works even without an external CDN.

### Option 2: Run in development mode (for editing or contributing)

Requires Node.js 20+:

```bash
git clone https://github.com/pvsairam/fusionlab.git
cd fusionlab
npm install
npm run dev
```

## Run the tests

FusionLab includes automated unit tests for all simulator rules and curriculum checks, plus real browser tests for desktop, mobile, WebGL rendering, label spacing, and fallback mode:

```bash
npm run typecheck
npm run test:unit
npm run build
npm run test:e2e
```

## Project folders

- `src/data/` holds the curriculum tree and verified lesson content.
- `src/logic/` holds pure, tested business rules for each interactive simulator.
- `src/scenes/` holds the shared Three.js stage and all 19 topic-specific 3D models.
- `src/ui/` and `src/styles/` hold the textbook layout, search dialog, overview pages, and responsive styling.
- `tests/` holds unit tests (Vitest) and browser/visual tests (Playwright).
- `docs/` holds the baseline audit ([AUDIT.md](docs/AUDIT.md)) and architecture notes ([ARCHITECTURE.md](docs/ARCHITECTURE.md)).

## Important note

FusionLab is an independent educational project and is not affiliated with Oracle. All company names (such as Cedar Manufacturing Ltd) and figures are illustrative examples. Always check official Oracle documentation for your specific release and country localization, and test every setup change in a nonproduction environment before touching production.
