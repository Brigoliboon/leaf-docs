# Leaf — Implementation Checkpoints

Work through M1 to M9 in order. Tick individual items when verified. The IDs point to [REQUIREMENTS.md](REQUIREMENTS.md). Keep the progress log newest first.

**Repo layout**

- `src/app/` holds the App Router pages and styles.
- `src/lib/` holds editor configuration, the Supabase client and their tests.
- `docs/` holds the design, development guides and AI workflow record.

**Status (18 Dec 2026)** — The [public app](https://leaf.boonbrigoli.site/) passed M7. M8 packages the source and reviewer materials. The walkthrough and portal submission remain in M9.

---

## M1 — Scope and design

- [x] Identify the user, the document handoff and the smallest complete review flow (FR-1 through FR-13).
- [x] Choose Next.js, TypeScript, Tailwind, Tiptap and Supabase (C-1).
- [x] Describe ownership, grants, the simulated identity boundary and stale writes in [DESIGN.md](docs/DESIGN.md) (FR-8, FR-11 through FR-13).
- [x] Separate required deliverables from optional work (C-2 through C-5).

## M2 — Application foundation

- [x] Create the Next.js App Router project, Tailwind styles, Leaf preview and static export (CD-1).
- [x] Configure the Tiptap schema and test both list types with a heading and inline marks (FR-5, CI-2).
- [x] Initialize the Supabase client on demand. Test both missing configuration values (NFR-1, CI-2).
- [x] Document setup and add a GitHub Actions job for lint, types, tests and build (C-2, CI-1, CI-2).
- [x] Build from a clean install, verify the exported assets and deploy the private preview (CD-1).

## M3 — Persistence and access control

- [x] Verify the Supabase project, inspect existing tables and check the local configuration (C-1).
- [x] Enable and verify anonymous sign-in. Verify session restoration with a second client (FR-1).
- [x] Add a migration for profiles, documents and editor grants. Enforce workspace membership with foreign keys (C-1, FR-13).
- [x] Enable row-level security and restrict table and function privileges. Test an unauthenticated caller (FR-13).
- [x] Initialize three demo profiles once per workspace. Repeat initialization without adding duplicates (FR-1).
- [x] Implement create, list, read and revision-checked save. Validate title and content before writing (FR-2 through FR-8, NFR-1, NFR-3).
- [x] Implement owner-only grants. Test duplicate grants, editor saves and rejected grants by editors (FR-11, FR-12).
- [x] Test denied reads and writes for a third profile and an independent session using direct calls (FR-13).
- [x] Save two drafts from the same revision. Verify only one succeeds and the other cannot overwrite it (FR-8, NFR-3).

## M4 — Workspace and editor

- [x] Show the active profile and separate owned and shared lists with loading, empty and error states (FR-1, FR-2).
- [x] Create, rename and reopen a document by ID (FR-3, FR-4, FR-6).
- [x] Connect Tiptap, the toolbar and keyboard controls. Reopen a document containing every supported format (FR-5, NFR-2).
- [x] Save title and body together. Show pending, saved and failed states. Retry without losing edits (FR-6, FR-7).
- [x] Handle a conflict in two tabs and require confirmation before discarding a draft (FR-8, NFR-3).

## M5 — File import and sharing

- [x] Explain the import limit next to the picker. Test exactly 256 KiB, one byte over, invalid UTF-8 and an unsupported extension (FR-9, FR-10).
- [x] Import multiple lines including literal markup, edit the result and reopen it (FR-5, FR-6, FR-9).
- [x] Connect the profile switcher and sharing dialog. Show existing grants and recover from a failed grant (FR-1, FR-11).
- [x] Switch profiles after sharing and confirm the recipient can save but cannot share onward (FR-2, FR-12, FR-13).

## M6 — Verification

- [x] Run `npm run check` and the database access tests against the release candidate (CI-1, CI-2, C-2).
- [x] Walk through create, import, save, refresh and sharing at desktop and phone widths using the keyboard (NFR-2).
- [x] Interrupt a save, retry it and check that the draft and stored revision are correct (FR-7, NFR-1, NFR-3).
- [x] Record observed failures, fixes and remaining gaps in [AI_WORKFLOW.md](docs/AI_WORKFLOW.md) (C-4).

## M7 — Public deployment

- [x] Prepare the release build with the intended public configuration. Boon publishes the reviewer URL (CD-2).
- [x] Open the URL in a fresh browser session. Verify persistence, sharing and isolation without an owner login (CD-2, FR-6, FR-13).

## M8 — Submission package

- [x] Verify the README from a clean checkout and explain how to switch demo users (C-2).
- [x] Prepare the source archive without local configuration or generated build files (C-3).
- [x] Finalize the architecture and AI notes. Inventory the folder, limitations and next 2–4 hours in `SUBMISSION.md` (C-3, C-4).
- [x] Add the live URL and any required screenshots or GIF to the Drive folder (C-3).

## M9 — Walkthrough and submission

- [ ] Boon records the 3–5 minute walkthrough. Include the video URL in a text file (C-3, C-5).
- [ ] Check the Drive folder, live product and video links as a reviewer. Enter the video URL and Markdown summary before the portal expires (C-5).

---

## Progress log

- **2026-12-18** — M7 and M8. Verified the public site in Chromium, including the profile dialog and independent-session denial. A clean checkout of `2ccea14` passed installation and the full offline check. Prepared the [submission guide](SUBMISSION.md), archive, notes and live screenshots (CD-2, C-2 through C-4).

- **2026-12-18** — M6 verified the app from [PR #5](https://github.com/Brigoliboon/leaf-docs/pull/5) at `1ab3cad`. Lint, type checks, 18 offline tests, production export, live database integration and five Chromium tests passed. At both 1280 and 320 px the [keyboard checks](tests/release.e2e.ts) confirmed draft recovery, revision 2 after retry and recipient edits after refresh. See [limitations](docs/AI_WORKFLOW.md#7-m6-release-verification) (FR-7, NFR-1 through NFR-3, CI-1, CI-2).
- **2026-12-18** — M5 on `feat/m5-import-sharing`. Verified the byte boundary, strict decoding, extension checks and blank files in [unit tests](src/lib/import-text.test.ts). Playwright imported literal markup, retried a failed grant and checked Jamie’s saved edit and Sam’s denied URL. The direct database test verified denied writes and grants (FR-1, FR-2, FR-5, FR-6, FR-9 through FR-13).
- **2026-12-18** — M4 on `feat/m4-workspace-editor`. `npm run check` passed lint, type checking, 14 offline tests and static export. Both [Chromium workflows](tests/workspace.e2e.ts) passed twice against Supabase after fixing title focus. Verified formatted refresh, manual retry, typing during save, confirmed conflict recovery and [phone navigation](docs/images/drawer.png) (FR-1 through FR-8, NFR-1 through NFR-3). Profile switching remains in M5.
- **2026-12-18** — M3 on `feat/m3-persistence`. Applied [the migration](supabase/migrations/20261218040925_leaf_persistence.sql). After anonymous sign-in was enabled, two independent sessions verified persistence, grants, denial and competing writes with `npm run test:db`. Browser refresh remains an M4 check (FR-1, FR-6, FR-8, FR-11 through FR-13).

- **2026-12-18** — Expanded the foundation checklist into tasks with requirement IDs. Reviewed the Supabase project and found anonymous sign-in disabled. The database remains unchanged (M3, FR-1).
- **2026-12-18** — [PR #1](https://github.com/Brigoliboon/leaf-docs/pull/1) merged the foundation. [GitHub Actions](https://github.com/Brigoliboon/leaf-docs/actions/runs/50219873276) passed for commit `64a70a3`. The local check passed five tests, and the private deployment succeeded (M1, M2, CI-1, CI-2, CD-1).
