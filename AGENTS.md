# AGENTS.md — Leaf

Read this file, [REQUIREMENTS.md](REQUIREMENTS.md) and [IMPLEMENTATION.md](IMPLEMENTATION.md) before changing the project.

## Project in one line

Leaf is a browser editor for creating, importing and sharing formatted documents with a small team.

## Source of truth

- [REQUIREMENTS.md](REQUIREMENTS.md) defines behavior (FR), technical and submission requirements (C), verification and deployment (CI and CD), and quality targets (NFR).
- [IMPLEMENTATION.md](IMPLEMENTATION.md) defines the order of work, M1 through M9. Its checkboxes and dated progress log record what has been verified.
- [docs/DESIGN.md](docs/DESIGN.md) describes storage, access rules, the planned API and client behavior. Keep proposed contracts clearly marked until the implementation exists.
- The original assignment and Boon's decisions govern scope. Flag a conflict before changing a requirement. Keep the README accurate for the current checkout.

## Repo layout

| Path | Responsibility |
|---|---|
| `src/app/` | Next.js pages, global styles, metadata and brand assets |
| `src/lib/` | Editor schema, browser client, shared logic and colocated tests |
| `src/components/` | Workspace navigation, editor and formatting toolbar |
| `supabase/migrations/` | Ordered SQL changes |
| `docs/` | Design, development, release and AI notes |
| `.github/workflows/` | GitHub Actions |

## Stack

- **App** — Next.js App Router, React, strict TypeScript and Tailwind CSS. Keep the static export working.
- **Editor** — Tiptap StarterKit. Use the configured extensions in `src/lib/editor.ts` for editing and schema tests.
- **Backend** — Supabase Auth, Postgres and the JavaScript client. Keep access decisions in the database.
- **Tools** — Node.js 24 in CI, npm with the committed lockfile, ESLint, Vitest and opt-in Playwright tests.

## Sequential workflow

1. Pick the first unchecked task in the active milestone unless Boon changes the priority.
2. Name the requirement IDs and the observable result. Separate an implementation choice from a new product requirement.
3. Branch from current `main`. Use `feat/m3-access`, `fix/save-retry`, `docs/design` or `ci/checks` as naming examples.
4. Make the smallest change that completes the task. Include regression tests for changed behavior.
5. Run `npm run check`. Verify affected browser flows and database permissions where applicable. Record checks that could not run.
6. Tick verified tasks and add a dated progress entry in the same PR. Update the relevant guides and the AI record when the work changes them.
7. Review the staged diff for secrets, unrelated files and generated output. Use short conventional commits such as `feat: validate text imports`.
8. Open a focused PR into `main`. Include the milestone, requirement IDs, tests, migration order and configuration changes. Wait for passing CI and review before merging.

### Pull request template

Use [the repository template](.github/pull_request_template.md). Keep the four fields short. Mention any gap a reviewer cannot verify locally.

## Database and API rules

- Put schema, grants and policies in ordered migrations. Keep the design and migration names in sync.
- Derive the workspace from the authenticated session. Check the active profile and document in that workspace on every operation.
- Exercise denied reads, denied writes and unauthorized grants with direct API requests. Hiding a control cannot enforce access.
- Save title, content and revision together. Compare the expected revision in the write itself.

## App rules

- Keep editable content in Tiptap JSON. Parse imported text as literal text. Never insert untrusted markup as HTML.
- Preserve the draft on validation, network and conflict failures. Show saved status only after the matching request succeeds.
- Give controls accessible names, visible focus and keyboard support. Test the empty, loading, error and success states.
- Keep narrow screens usable. A user must be able to find Save and Share without horizontal page scrolling.

## Testing and CI

Run `npm run check` from the root before pushing. See [CI and deployment](docs/CI_CD.md) for the exact triggers and limitations. Fix a failing check before merging. Keep tests independent of production credentials.

## Deployment

The current build writes `out/`. Boon handles live publication. Do not publish or change site access on his behalf. Deployment is separate from GitHub Actions. Check both the build and the intended audience. Verify the public release in a fresh browser before putting its URL in a submission.

## Security and privacy

Use synthetic examples. Store local settings in `.env.local` and document names in `.env.example`. All `NEXT_PUBLIC_` values are visible to visitors. Exclude privileged keys, tokens and database passwords from bundles, logs, archives and PRs.

## Don'ts

- Don't push directly to `main`, bypass CI or mark planned work complete.
- Don't replace the agreed stack or add stretch features while required flows are incomplete.
- Don't delete earlier progress entries or claim tests, user decisions or deployments that didn't happen.
