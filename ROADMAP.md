# Development roadmap

## Baseline

The current site has 6 proposed curriculum pillars, 43 modules and 182 topic entries. 17 lessons are available in preliminary form, with one detailed Three.js enterprise model. A few other lessons have simple diagrams or controls. This is intentionally not a completed encyclopedia.

## Milestone 1: Portable foundation

- Run and audit the current website locally.
- Confirm actual screenshot-level visual quality of the enterprise model.
- Decide on a scalable TypeScript architecture that preserves the existing article experience.
- Establish accessible book layout, deep links, search, reading state and topic navigation.
- Centralize semantic curriculum and lesson schemas; support pillar and module overview pages, nested submodule navigation and lesson status.
- Establish unit, browser and visual regression testing and deploy preview workflow.

Acceptance: previous prototype still works; no untested claims; existing content and data are retained.

## Milestone 2: Visual authoring system

Build a reusable Three.js scene runtime and authoring conventions without reducing topics to interchangeable generic scenes. Use lazy loading, lighting and material systems, labels, orbit and explode interactions, scroll-linked timelines, reusable scene primitives, full keyboard controls and static fallbacks. Add deterministic screenshot tests and performance targets measured on representative mobile and desktop hardware.

Create three representative new scenes, then review against the enterprise model before scaling:
1. Chart of Accounts: assemble a company, cost center and account into a code combination.
2. Invoice matching: order, receipt and invoice quantities, with a configurable tolerance and visible hold outcome.
3. HCM employment: person, legal employer, work relationship, assignment and relevant workforce associations, with an interactive change of assignment example.

Acceptance: every scene explains the actual concept rather than functioning as visual decoration. Review semantic accuracy, typography, geometry, animation and interaction. Keep the enterprise scene intact.

## Milestone 3: ERP learning path

Complete Foundations and Financials first, including enterprise structures, General Ledger, Payables, Receivables, Fixed Assets, Cash Management, Payments, Tax, Expenses, SLA, Budgetary Control, Intercompany and reporting. Cover key setup sequences and business process dependencies. Extend to Projects and Procurement. Build module and pillar overview scenes. Prioritize topics that map to real client implementation tasks.

Examples: ledger composition and balancing segments, accounting entries and journal posting, procure to pay, order to cash, asset lifecycle, bank reconciliation, tax determination, expense processing, subledger accounting and period close.

## Milestone 4: HCM learning path

Complete Core HR and cross-module dependencies first, then Payroll, Absence, Time and Labor, Benefits, Recruiting, Compensation, Learning, Talent and Journeys. Use country-specific payroll limitations and verified documentation.

Examples: employment models, organization and work structures, hire and transfer, payroll earnings and deductions, legislative data groups, absence accruals, timecard validation, eligibility, recruiting lifecycle, learning content and completion.

## Milestone 5: Remaining Fusion pillars and deeper topics

Extend SCM, Procurement and Projects, and research additional relevant Fusion pillars such as CX and EPM if they are in scope. Validate module and submodule taxonomy against current Oracle offerings and official documentation instead of claiming the initial list is exhaustive.

## Milestone 6: Content operations and AI

Implement source provenance, release tagging, topic review status, editorial workflow, visual review, evidence and change tracking. Evaluate a citation-first RAG assistant for explanations, role-play client workshops, fit-gap and risk templates. AI outputs are proposed guidance; they are not implementation approvals. Do not expose client data or run setup changes in real Fusion from the learning platform.

## Continuous release criteria

Each completed topic includes a verified functional lesson and unique relevant 3D visual, with test cases and references. Every pillar and module overview has an appropriate visual that explains its business context. Mark unfinished topics honestly. Maintain mobile performance and accessibility.
