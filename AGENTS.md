# AGENTS.md — farm

## What this is

A desktop-first browser idle farming game: the player plans and expands a small top-down pixel farm while tiny autonomous farmhands plant, water, harvest, haul, and sell crops. Inspired by cozy idle farm toys, but with its own implementation and visual identity.

Stack: Vite + TypeScript + civ-engine + Phaser + Vitest. The simulation is deterministic and testable; Phaser renders sprites and camera movement; DOM overlays render the HUD, toolbars, side panels, and settings surfaces.

<!-- FLEET-CANON:BEGIN sha=9aa6cadc4547 From ../fleet/FLEET.md. Do not edit. Local rules in docs/policies/local-rules.md -->
## Fleet constitution

Read `../fleet/docs/work-rules.md` first. Local rules may only tighten these. [R13]

- Main agent owns delivery. Use subagents for independent work to save main-thread tokens or improve speed or quality. Summarize results. Keep small or tightly coupled tasks local. [R2, R3]
- `main` in primary checkout only. No side branches or linked worktrees. Check status first. Commit only your paths. Never revert or overwrite others' work. [R7]
- Ask before force-pushing, history rewrites, deploying/publishing, major product/architecture/dependency changes, persistent format or security changes and external actions. Edit rules, skills, runbooks or memory only on request. [R8]
- Fast checks and small commits at each working step and stop. Pass full gates and inspect outgoing commits before pushing to `main`. Follow code CI. Docs alone need content and docs gates. [R14, R15]
- Batch reads. Script routine work. Back off empty polls. Serialize shared writes and heavy gates. Fix contention. Trim stale context at milestones. [R5, R6, R22]
- For substantial or high-risk changes, use independent review when available. Review the exact revision against the task's criteria; `../fleet/docs/skills/multi-cli-review.md` provides the review mechanics. [R10]
- Desktop by default. Verify headlessly at full resolution via real controls, fixed and random views. Rethink after 2 failures per cause, stop at 5. [R11, R16]
- Test invariants and owner defects. Log defects in `docs/learning/defect-register.md`. Gitignore raw output. No binaries >512 KiB, files >1 MiB or `docs/devlog/`. Plans/reviews in `docs/work/`. [R9, R17, R23, R24]
- Node 24 baseline; plain words, one line per paragraph. Reviewers never hardcode CLI versions or model IDs; use the latest flagship model at highest thinking effort with fallback per `../fleet/docs/skills/multi-cli-review.md`. [R25, R28, R29]
<!-- FLEET-CANON:END -->

## Gates

`npm test` · `npm run typecheck` · `npm run lint` · `npm run build` — all four before every code commit; smallest meaningful check while iterating. Dependency audit gate: `npm audit --audit-level=high` (full tree and `--omit=dev`).

## Invariants & boundaries

- `src/game/simulation/` owns deterministic game rules, entities, inventory, crops, workers, milestones, and saveable state; it must not import Phaser/UI or touch DOM globals (`tests/testing/architectureBoundaries.test.ts`). Phaser scenes contain no gameplay rules — they read projected snapshots and submit typed commands. DOM UI never mutates simulation state directly — it submits commands through the same bridge as hotkeys and canvas input. Save files contain serializable simulation state, not renderer objects.
- TDD for deterministic simulation and user-facing contracts: write or update the failing test first, watch it fail, then implement the smallest passing change.
- Gameplay numbers live in `src/game/content/` — no magic numbers scattered through systems.
- Files under 500 LOC (hard ceiling 1000) — split god-objects by lifecycle/role before they become hard to scan.
- Expose `window.render_game_to_text()`, `window.advanceTime(ms)`, and `window.__farmDebug.getState()` for automated playtesting.
- Check that text fits and UI elements do not overlap at desktop and smaller desktop-like viewport sizes.

## Conventions

- `docs/design/game-design.md` — gameplay rules and product direction; `docs/design/roadmap.md` — milestone ordering. Read before changing the relevant system.
- `docs/policies/local-rules.md` — rules true for this repo only, never fleet canon.
