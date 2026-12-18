# Leaf

Leaf is a lightweight document editor for teams. This branch contains the foundation and a preview screen. Document editing, persistence, file import and sharing are still planned. No account or database is required to run this build.

## Run locally

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The page should display the Leaf wordmark and an early preview notice.

## Verify and deploy

Run `npm run check` for ESLint, strict TypeScript checks, Vitest and a Next.js production export. Run one step with `npm run lint`, `npm run typecheck`, `npm test` or `npm run build`. CI runs the same checks without database credentials.

Serve the contents of `out/` at the root of a static host after a successful build. For a local production check with Python 3, run `python3 -m http.server 3000 --directory out`. The preview has no API dependency.

## Supabase configuration

The browser client initializes on demand. For the planned backend, copy `.env.example` to `.env.local`, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, then restart development or rebuild the export. These are public browser settings. Never use a secret key, service role key or database password. Anonymous sign-in and database policies are planned for the next milestone. No migrations or seed scripts are included yet.

## Scope

The planned upload flow converts a UTF-8 `.txt` file up to 256 KiB into an editable document. Reviewers will be able to switch between simulated profiles within one isolated workspace. The current tests cover the Tiptap schema and missing client configuration. They do not exercise a live database.

See [requirements](REQUIREMENTS.md), [milestones](IMPLEMENTATION.md), [architecture](docs/DESIGN.md) and [AI workflow](docs/AI_WORKFLOW.md).
