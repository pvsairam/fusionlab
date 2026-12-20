# FusionLab Architecture and Migration Guide

## Migration from raw `dist/` prototype to TypeScript + Vite

Previously, hand-edited HTML, CSS, and JavaScript files lived directly inside `dist/` and imported Three.js from an external CDN.

FusionLab now builds from modular TypeScript source under `src/` using Vite and outputs a completely portable static site to `dist/` (with relative `./` asset paths and bundled local Three.js chunks). Serving `dist/` with any static HTTP server (such as `python -m http.server 8000 --directory dist`) works identically to the original prototype and no longer requires external CDN access at runtime.

## Separation of concerns

| Layer | Path | Responsibility |
| --- | --- | --- |
| Domain schemas | `src/types/curriculum.ts`, `src/types/scene.ts` | Strongly typed models for pillars, modules, submodules, topics, honest lesson status (`complete`, `draft`, `planned`), sources, and scene handles. |
| Curriculum metadata | `src/data/curriculum.ts` | All 6 pillars, 43 modules, semantic submodules, and 182 stable topic IDs with overview visual metadata. |
| Lesson content | `src/data/lessons/*.ts` | Source-checked 10-point functional lessons (`chartOfAccounts.ts`, `invoiceMatching.ts`, `hcmEmployment.ts`) and preserved baseline drafts (`drafts.ts`). |
| Pure simulator & query logic | `src/logic/*.ts` | Deterministic, framework-free rule evaluators for Chart of Accounts CVRs, Invoice Matching 2-way/3-way tolerances, HCM 2-tier employment actions, routing, and search. |
| Reusable 3D runtime | `src/scenes/runtime/` | Shared FusionLab material palette (`palette.ts`), architectural geometry primitives (`primitives.ts`), orthographic stage (`stage.ts`), and lazy dynamic-import scene registry (`registry.ts`). |
| Topic-specific 3D scenes | `src/scenes/*.ts` | Preserved `enterpriseScene.ts` plus three Milestone 2 scenes: `chartOfAccountsScene.ts`, `invoiceMatchingScene.ts`, and `hcmEmploymentScene.ts`. |
| Textbook UI | `src/ui/*.ts`, `src/styles/*.css` | 4-level contents tree, accessible keyboard search dialog, pillar/module/submodule overview pages, lesson renderers, and saved lessons. |

## Reusable 3D scene conventions

Every Three.js scene mounts through `SceneStage` (`src/scenes/runtime/stage.ts`), which enforces:

1. **Lazy loading**: Each scene is dynamically imported via `src/scenes/runtime/registry.ts` and split into its own Vite chunk.
2. **Consistent editorial art direction**: Shared ACES Filmic tone mapping, soft PCF shadows, orthographic camera framing, and restrained terracotta, sage, slate, ivory, and brass materials matching the approved enterprise model.
3. **Resource cleanup**: Navigating away calls `SceneHandle.dispose()`, cancelling animation frames, disconnecting `ResizeObserver` and `IntersectionObserver`, disposing geometries and materials, and releasing the `WebGLRenderer`.
4. **Offscreen pause & reduced motion**: Rendering pauses when scrolled out of view (`IntersectionObserver`) and honors `prefers-reduced-motion: reduce`.
5. **Keyboard & static fallback parity**: Focused scenes respond to `ArrowLeft`/`ArrowRight` (orbit), `ArrowUp`/`ArrowDown` (primary scrub), and `R`/`0` (reset). If WebGL is unavailable or `?fallback=1` is passed, the synchronized conceptual HTML/CSS fallback stays visible and interactive.
6. **Telemetry & performance budgets**: `SceneHandle.getTelemetry()` exposes draw calls, triangle counts, and frame times verified in automated Playwright tests (`drawCalls < 220`, `triangles < 80,000`).

## Verification commands

```bash
npm install
npm run typecheck
npm run test:unit
npm run build
npm run test:e2e
```
