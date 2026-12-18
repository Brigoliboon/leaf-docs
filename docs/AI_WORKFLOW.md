# Leaf — AI workflow

This note covers the foundation through M4. [Implementation checkpoints](../IMPLEMENTATION.md) track work that still needs verification.

## 1. How the work was divided

Boon provided the brief and directed Codex to plan the product and set up the project while he prepared Supabase. Codex grouped the work around a reviewer's path from document creation through sharing, then drafted the schema, scoped the milestones and set up the app and CI.

Codex generated the project files and tested the proposed rich-text format before the editor UI existed. Running the first production build early exposed a stylesheet error while the fix was still confined to one import.

## 2. Decisions and corrections

| Prompt or problem | Action and result |
|---|---|
| Choose the application stack | Codex proposed Vite. Boon chose Next.js, Tailwind, Tiptap and Supabase. Codex replaced the initial scaffold with App Router and static export. Vitest still uses Vite internally. |
| Keep the review flow small | Codex proposed text import, three simulated profiles and revision checks. The [design](DESIGN.md) records the trade-offs. M3 implemented profiles and revision checks. Import is pending. |
| Production build could not resolve the Inter stylesheet | Codex inspected the installed package exports, switched to its default stylesheet and reran the full check. |
| GitHub rejected the first push | Boon updated connector access. Codex confirmed write permission, pushed the branch and verified CI. |
| The initial docs were too brief | Boon pointed Codex to SignalScape. Codex used its requirements, checkpoints and contributor guides as the reference for this revision. |

## 3. Foundation verification

- [Foundation CI](https://github.com/Brigoliboon/leaf-docs/actions/runs/50219873276) passed on `64a70a3`. Local checks passed lint, TypeScript, five tests and the static build.
- Two tests reconstructed headings and formatted text inside different list types. One rejected an unsupported node. Two checked missing Supabase settings.
- Codex checked 11 local asset references. The Sites helper was unavailable, so Codex used the Site's Git remote and a clean build for the owner-only preview. The host reported success.
- The Supabase project and publishable key were verified separately. At this stage anonymous sign-in was disabled. M3 covers the subsequent database tests.

## 4. M3 persistence and permissions

Boon enabled anonymous sign-ins after Codex reproduced a disabled-provider error. Codex wrote the migration, applied it via the Supabase connector and exercised the document store using a publishable key. The test restored a session in a second client, checked repeated grants and denied access, and raced two edits against one revision. One succeeded and the other returned a conflict.

Supabase flagged the three policies for allowing anonymous identities under the authenticated role. This is intentional for demo workspaces. All three tables have RLS and no direct client CRUD grants. The private helpers enforce workspace isolation explicitly. The advisor also flagged password leak protection, which this passwordless demo does not exercise, and two newly created indexes with no observed usage.

## 5. M4 workspace and editor

Boon selected the Forest design after comparing three HTML prototypes and asked for a simpler interface on smaller screens. Codex adapted the layout to the working editor. The navigation drawer keeps the page width available for writing. Import and sharing controls wait for M5. The leaf-and-pen SVG was redrawn from the Figma preview when export was rate-limited.

Codex added [browser tests](../tests/workspace.e2e.ts) for formatting, save, refresh, retry and a two-tab conflict. A repeat run caught the first paragraph landing in the title when typing immediately after Enter. Tiptap delayed focus until the next frame. The editor now focuses the body immediately. A separate test held a save request open, typed more text and checked that a second save was still required.

The screenshots use synthetic content and Chromium viewports. Physical phone testing and access to a public reviewer deployment remain open.

## 6. M5 import and sharing

Codex connected the existing database functions to the profile selector and sharing dialog. The import path builds text nodes directly. A browser test used literal markup, verified a saved edit after refresh and retried a failed grant. Jamie could save the shared document and Sam could not open it by URL. The database suite separately checked an editor’s attempt to grant access.

Adding a file input broke the slash shortcut because it focused the first input in the sidebar. The existing keyboard test caught this. Codex narrowed the selector to the search field. Reviewing the first screenshot also exposed an oversized sharing dialog. Its height now follows its content.

## 7. M6 release verification

Codex added [two keyboard workflows](../tests/release.e2e.ts) to exercise the exported application at 1280 and 320 CSS pixels. The first narrow run timed out waiting for a file chooser even though the picker had focus. The isolated rerun passed. The tests now listen before navigating to the picker and activate it with Space. Both widths passed together. The exact cause of the initial timeout remains uncertain.

The tests interrupted the outbound save before it reached Supabase. The local title and body survived. After retry, a fresh read returned the edited content at revision 2. This checks one committed write after creation. It leaves one case open for future testing, where a write commits but the response never reaches the browser.

The tests used Chromium with a keyboard and a simulated file selection. Physical touch devices, other browser engines and the public reviewer URL remain unverified.

## 8. Public release and handoff

I rejected the plain profile dropdown and asked Codex to restore the Forest prototype’s dialog. I also requested borderless editing. I configured the deployment and DNS. Codex used Playwright against the public domain to check the revised dialog, persistence, access denial and keyboard navigation at desktop and phone widths. All five repository workflows and an additional independent-session check passed. The browser runner needed a certificate exception for its environment proxy. A separate HTTPS request with certificate validation returned 200. Physical devices remain untested.
