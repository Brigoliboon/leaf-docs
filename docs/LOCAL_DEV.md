# Local development

The foundation build runs without Supabase. Use Node.js 24 to match [CI](../.github/workflows/ci.yml). The package requires Node.js 22.12 or later.

## 1. Start the app

From the repository root, check your tools and install the locked dependencies.

```bash
node --version
npm --version
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) or the address printed by Next.js if that port is occupied. Expect the Leaf wordmark, **Early preview** and a short message. Stop the server with Ctrl+C.

## 2. Configure the browser client

Skip this section for the preview. For integration work, create `.env.local` from [the example](../.env.example) if you do not already have one.

```bash
test -f .env.local || cp .env.example .env.local
```

| Variable | Value | Used by |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project API URL | Supabase client |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key for that same project | Browser requests |

Restart the development server after editing the file. Rebuild static exports. The browser can read these values. Never use a service role key, database password or secret API key.

The [client](../src/lib/supabase.ts) initializes on first use. A working preview alone cannot prove that the credentials work. The proposed workspace also needs anonymous sign-in, migrations and database grants. M3 tracks those steps.

## 3. Run checks

| Command | What to expect |
|---|---|
| `npm run lint` | ESLint with zero warnings |
| `npm run typecheck` | Next.js route types and TypeScript with no output files |
| `npm test` | Vitest runs once |
| `npm run build` | Static HTML and assets in `out/` |
| `npm run check` | All four steps in order |

To run just the document format tests, use `npm test -- src/lib/editor.test.ts`. The [editor tests](../src/lib/editor.test.ts) reconstruct formatted content from JSON. The [client tests](../src/lib/supabase.test.ts) check missing public settings. Neither requires a database.

## 4. Inspect a production build

With Python 3 available and the development server stopped, run

```bash
npm run build
python3 -m http.server 3000 --bind 127.0.0.1 --directory out
```

Open [the exported page](http://127.0.0.1:3000/). Serve the export from the site root so paths under `/_next/` resolve.

## 5. Troubleshooting

| Symptom | Check |
|---|---|
| Missing Supabase URL or publishable key | Confirm both names match the example and restart or rebuild. |
| Page loads without styles | Check that the host serves the entire `out/` directory, including `_next/`. |
| Preview loads but no editor appears | This is expected through M2. Check the [milestone status](../IMPLEMENTATION.md). |
