# Delivery checklist

Use the portal clock. At 35 minutes remaining, freeze feature work and focus on the video, handoff and access checks. If time is tight, cut optional polish first.

- [x] **1 · Scope** — Map the brief to [requirements](REQUIREMENTS.md), choose a stack and document the data model, access rules, review flow and trade-offs.
- [x] **2 · Foundation** — Scaffold Next.js, TypeScript, Tailwind, Tiptap and Supabase. Configure CI and verify lint, types, tests, export and an initial private deployment (QA-1).
- [ ] **3 · Persistence** — Apply migrations and policies, seed demo identities and exercise reads, writes, denied access and stale saves (DOC-1, DOC-3, SHARE-1, SHARE-2).
- [ ] **4 · Workspace and editor** — Build the document list, editor, formatting toolbar, title, save state and recovery flow (DOC-1–3).
- [ ] **5 · Import and sharing** — Connect file validation and editing, the owner dialog, user switcher and shared list (FILE-1, SHARE-1–2).
- [ ] **6 · Verification** — Exercise happy paths, failure recovery, keyboard navigation and mobile layout in a browser. Run the automated suite and record results (QA-1).
- [ ] **7 · Release** — Verify the public deployment in a fresh browser session, including refresh, persistence and sharing (QA-1).
- [ ] **8 · Package** — Prepare source, instructions, architecture, workflow note and inventory. Disclose limitations and next steps (DEL-1–2).
- [ ] **9 · Walkthrough and submission** — Record, verify folder and video access, then enter the links and summary before timeout (DEL-3).
