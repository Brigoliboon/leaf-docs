# Leaf — AI workflow

This note covers the foundation through M2. [Implementation checkpoints](../IMPLEMENTATION.md) track work that still needs verification.

## 1. How the work was divided

Boon provided the brief and directed Codex to plan the product and set up the project while he prepared Supabase. Codex grouped the work around a reviewer's path from document creation through sharing, then drafted the schema, scoped the milestones and set up the app and CI.

Codex generated the project files and tested the proposed rich-text format before the editor UI existed. Running the first production build early exposed a stylesheet error while the fix was still confined to one import.

## 2. Decisions and corrections

| Prompt or problem | Action and result |
|---|---|
| Choose the application stack | Codex proposed Vite. Boon chose Next.js, Tailwind, Tiptap and Supabase. Codex replaced the initial scaffold with App Router and static export. Vitest still uses Vite internally. |
| Keep the review flow small | Codex proposed text import, three simulated profiles and revision checks. The [design](DESIGN.md) records the trade-offs. These features still need implementation. |
| Production build could not resolve the Inter stylesheet | Codex inspected the installed package exports, switched to its default stylesheet and reran the full check. |
| GitHub rejected the first push | Boon updated connector access. Codex confirmed write permission, pushed the branch and verified CI. |
| The initial docs were too brief | Boon pointed Codex to SignalScape. Codex used its requirements, checkpoints and contributor guides as the reference for this revision. |

## 3. Verification

- [Foundation CI](https://github.com/Brigoliboon/leaf-docs/actions/runs/50219873276) passed on `64a70a3`. Local checks passed lint, TypeScript, five tests and the static build.
- Two tests reconstructed headings and formatted text inside different list types. One rejected an unsupported node. Two checked missing Supabase settings.
- Codex checked 11 local asset references. The Sites helper was unavailable, so Codex used the Site's Git remote and a clean build for the owner-only preview. The host reported success.
- The Supabase project and publishable key were verified separately. The last settings check found anonymous sign-in disabled. No database writes were tested.
- Browser usability, real persistence, permission checks and public reviewer access remain unverified.
