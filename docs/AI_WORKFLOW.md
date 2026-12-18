# AI workflow

## Scope and foundation

- **Direction.** The engineer supplied the assignment, asked Codex to plan and scaffold while Supabase was being set up, and chose Next.js, Tailwind, Tiptap and Supabase after reviewing the first recommendation.
- **Iteration.** Codex initially proposed Vite for a static frontend. After the engineer selected Next.js, Codex replaced the initial dependency list and scripts with App Router and static export. Vitest still uses Vite internally.
- **Assistance.** Codex translated the brief into reviewable checks, proposed the session and sharing model, scaffolded the app, wrote tests and configured CI. The proposed database model still needs implementation and validation.
- **Verification.** A clean npm install from the lockfile succeeded. The first production build exposed an unavailable Inter font stylesheet. Codex inspected the package exports, corrected the import and reran the full check. Lint, type checking, five tests and export passed. Tests cover JSON round trips for headings, inline marks and both list types, an unsupported node and two missing configuration cases. Database access and end-to-end UX remain unverified.
- **Deployment check.** Codex verified 11 local asset references in the exported home page. The Sites helper was unavailable, so Codex used the existing Site’s Git remote and built the exported app from a clean install. Sites confirmed a successful owner-only deployment. The public reviewer release remains pending.
