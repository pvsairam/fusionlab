# Baseline Implementation and UX Audit

Before migrating the static prototype in `dist/` to the TypeScript architecture, the untouched baseline snapshot was served locally via `python -m http.server 8000 --directory dist` and audited in real Chromium (Chrome headless with ANGLE SwiftShader WebGL) at desktop (`1440x900`) and mobile (`390x844`) viewports.

## Baseline checks executed

| Area | Viewport | Result | Notes |
| --- | --- | --- | --- |
| Three.js Enterprise Model render | Desktop 1440x900 | Pass | WebGL canvas active, fallback hidden, 4 labels projected cleanly on Legal Entity, Operations BU, Corporate BU, and Primary Ledger. |
| Explode slider (0%, 100%) & Reset view | Desktop 1440x900 | Pass | Output updated cleanly (`0%`, `100%`, `65%`) and layers separated smoothly. |
| Ledger 4-slab exhibit | Desktop 1440x900 | Pass | Selecting Ledger Currency updated explanation to "Choose the accounting currency." |
| Follow an invoice trace | Desktop 1440x900 | Pass | Business unit selector switched cleanly and animated through to primary ledger. |
| Client decision selector | Desktop 1440x900 | Pass | Switching to local currency updated recommendation and fit-gap checklist. |
| Save lesson, search dialog, tolerance widget | Desktop 1440x900 | Pass | Saved state persisted, `/` search returned 5 invoice matches, tolerance widget reported matching hold accurately. |
| Mobile layout & drawer | Mobile 390x844 | Pass with defect | Zero horizontal overflow (`scrollWidth <= innerWidth`), drawer toggled open cleanly. Minor defect: "Reset view" pill wrapped onto two lines on narrow screens. |
| Console / network hygiene | Desktop 1440x900 | Minor defect | 1 console error (`404` for `/favicon.ico`). Zero uncaught page errors. |

## Gaps identified for Milestones 1 and 2

1. **External Three.js CDN dependency**: `dist/scene.js` imported Three.js from `cdn.jsdelivr.net`, preventing offline usage and blocking bundled code splitting.
2. **Missing curriculum levels and overview pages**: Contents navigation only exposed Pillar, Module, and Topic without nested Submodules or dedicated Pillar/Module/Submodule overview pages.
3. **Conflated lesson readiness**: Binary `ready` vs planned status did not distinguish finished source-checked 3D lessons from short baseline drafts.
4. **3D scene lifecycle and accessibility**: No WebGL resource disposal (`dispose()`) for multi-scene navigation, no keyboard controls for rotating/scrubbing/resetting 3D scenes, no skip-to-content link, no arrow-key search navigation, and no Escape-key dismissal for the mobile sidebar.
5. **Single 3D lesson**: Only the enterprise model had a topic-specific Three.js scene; Chart of Accounts, Invoice Matching, and HCM Employment lacked dedicated 3D models and full 10-point functional guidance.

All five gaps and the two minor baseline defects (favicon 404 and mobile "Reset view" wrapping) were addressed in Milestones 1 and 2 while preserving the approved enterprise visual essay and Three.js model craft.
