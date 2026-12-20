# Continue FusionLab in your coding agent

Use a single coding platform at a time. Open the repository root and give the agent this prompt:

> Read AGENTS.md, README.md, ROADMAP.md and this HANDOFF.md. Inspect and run the existing FusionLab source. Do not start from scratch, remove working visualizations, turn it into a dashboard, or falsely claim the whole curriculum is completed.
>
> The product is an original interactive digital textbook for Oracle Fusion functional and techno-functional learning, especially ERP Financials and HCM. Preserve the existing detailed Three.js enterprise model and the editorial book interface. Every pillar, module, submodule and topic eventually requires a relevant original interactive 3D visualization, not copies of a generic model. Explain concepts, configuration timing, prerequisites, business scenarios, client workshops, fit-gap, risk analysis and regression testing in simple natural English. No em dashes, AI filler or unverified Oracle facts.
>
> First perform an implementation and UX audit, including real browser testing. Propose a scalable source-backed curriculum architecture and reusable 3D runtime. Then implement Milestones 1 and 2 in bounded changes, keeping the current site usable. Start with three new representative lesson scenes (Chart of Accounts, Invoice Matching, HCM Employment); verify each visually and functionally before broad rollout. Do not attempt to generate all 182 finished lessons in a single unreviewed batch.
>
> Use official Oracle sources and record evidence for lesson content. Where documentation is unable to establish behavior, label the uncertainty and specify the nonproduction validation needed. Mark unfinished topics as planned. Use the definition of done in AGENTS.md.
>
> At the end of each milestone, provide exact commands to run, a list of changed files, tests actually executed, known limitations, and an honest status. Commit in small, reviewable increments. Preserve the user's repository and never force push, include secrets, or make changes to real Oracle instances.

## Existing source

The source is intentionally preserved in dist/ exactly as the initial portable website snapshot. See README.md to run it. The existing Three.js model uses a version-pinned CDN import and has a non-WebGL fallback. Automated browser testing still needs to be added.

## Git workflow

If this is an extracted handoff archive and the GitHub repository is empty, copy these files into a local checkout of the user's repository, review git status, then commit and push main using your authenticated GitHub CLI or Git client. Do not overwrite existing repository content.
