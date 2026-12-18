# Leaf

Leaf is a browser editor for small teams. Start an agenda, turn the action items into a numbered list and reopen the same formatted document after a refresh.

## Reviewer links

- [Open the live editor](https://leaf.boonbrigoli.site/)
- [Leaf Forest branding and editor design in Figma](https://www.figma.com/design/fs48lKhUgEIxjp78R0tVur/Leaf-%E2%80%94-Forest-%C2%B7-Brand---Editor?node-id=0-1&t=waYGkJfNzVrgIOW0-0)
- [Browse the Google Drive submission folder](https://drive.google.com/drive/folders/1vkDKg2YbJxSy3FUreOaBwZzYGzUmjlzI)
- [Read the submission guide](SUBMISSION.md)
- [Browse the source on GitHub](https://github.com/Brigoliboon/leaf-docs) or [download the source ZIP](https://drive.google.com/file/d/1Yo_qM60mxamlUgGvRWi_KoKxHWG6Gdan/view)
- [View desktop and mobile screenshots](https://drive.google.com/drive/folders/1T5nWal7kdjzvdtLN8VwIN92RJJ43Df4G)
- [Read the architecture note](docs/DESIGN.md) and [AI workflow note](docs/AI_WORKFLOW.md)

## Try the demo

**Demo access** — No signup is needed. Leaf creates three profiles in one browser workspace. Use the same tab for this [sharing walkthrough](#try-import-and-sharing). Use synthetic documents.

| Profile | What to demonstrate |
|---|---|
| Alex Rivera | Create a document and grant Jamie access |
| Jamie Chen | Open the shared document, edit and save |
| Sam Patel | Check that a teammate without permission cannot open it |

Click **Alex Rivera** at the bottom of the sidebar to switch profiles. On a phone, open the sidebar with the top-left panel icon first. The demo has three fixed profiles. A private window creates a separate workspace.

## Features

| Workflow | First release | Current status |
|---|---|---|
| Write | Create, rename, format and reopen a document | Working in the editor |
| Import | Turn a UTF-8 `.txt` file up to 256 KiB into editable paragraphs | Working in the sidebar |
| Share | Grant edit access and switch between owned and shared lists | Owner grants and profile switching working |
| Save | Keep formatting across refresh and detect stale saves | Manual save, retry and conflict recovery working |

## App preview

![Leaf editor showing a saved launch brief, the formatting toolbar and the document list](docs/images/desktop.png)

[Sharing dialog](docs/images/share.png) · [Phone editor](docs/images/mobile.png) · [Document drawer](docs/images/drawer.png)

1. Choose **New document**, type the title, then press Enter to write.
2. Format a heading, add a list and choose **Save** or press Ctrl+S (⌘S on Mac). Wait for **Saved** before refreshing.
3. Use the sidebar to reopen the document. Press **/** outside a text field to search. On a phone, tap the top-left panel icon to open the drawer.
4. To check conflict handling, open the same document URL in two tabs. Edit both and save the first. The second tab keeps its draft and offers **Reload latest**. Copy any edits you need before confirming.

The document URL identifies a document inside your browser workspace. Clearing site data can lose access. Supabase stores the documents, and the browser holds the anonymous session that can access them.

### Try import and sharing

1. Start as **Alex Rivera**. Use the upload icon beside **New document** to choose a UTF-8 `.txt` file up to 256 KiB. Leaf creates a saved document named after the file. Blank lines remain, markup stays literal and an empty file opens as a blank page. The original file is discarded. The resulting document must also fit the 1 MiB structured content limit.
2. Edit and save. Open **Share** and choose **Add editor** beside **Jamie Chen**.
3. Select Jamie from the profile menu at the bottom of the sidebar. Find the document under **Shared with me**, edit it, save and refresh. Jamie can edit but only the owner can grant access.
4. Switch to **Sam Patel** to check that the document is hidden. Switch back to Alex to see Jamie’s saved edits.

The selected profile survives refresh in this tab. All profiles use the same anonymous session. This simulates teammate permissions for a reviewer. Separate browsers get independent workspaces.

## Stack

| Part | Technology |
|---|---|
| Browser app | Next.js 16 App Router, React 19, TypeScript and Tailwind CSS 4 |
| Rich text | Tiptap 3 StarterKit with structured JSON |
| Backend | Supabase Auth and PostgreSQL |
| Tests | Vitest, Playwright, ESLint and TypeScript |
| Delivery | GitHub Actions for CI, Next.js static export on Vercel |

## Architecture

The browser loads a static build. The editor uses a Supabase session to load documents and submit edits. Postgres checks the active profile, access grant and revision on each save.

```mermaid
flowchart LR
    A["Next.js export"] --> B["Browser"]
    B -->|Anonymous sign-in| C["Supabase Auth"]
    B -->|Document API| D["Postgres functions"]
    D --> E[("Profiles, documents, grants")]
```

See the [system design](docs/DESIGN.md#architecture-overview), [access matrix](docs/DESIGN.md#3-access-control) and [two-editor example](docs/DESIGN.md#save-and-conflict-handling).

## Repo layout

```text
leaf-docs/
├── src/
│   ├── app/                # Pages, layout, icons and styles
│   ├── components/         # Sidebar, editor and toolbar
│   └── lib/                # Editor schema, Supabase client and tests
├── tests/                  # Browser workflows
├── supabase/migrations/    # Schema, permissions and functions
├── docs/                   # Design, setup, delivery and AI notes
├── .github/workflows/      # Continuous integration
├── .env.example            # Public configuration names
├── REQUIREMENTS.md         # What to build
├── IMPLEMENTATION.md       # Milestones and progress
├── AGENTS.md               # Contributor workflow
├── CHANGELOG.md            # Release notes
└── README.md
```

## Getting started

Use Node.js 24, npm and a Supabase project. Enable anonymous sign-ins and apply the [M3 migration](supabase/migrations/20261218040925_leaf_persistence.sql) once. Follow [Supabase setup](docs/LOCAL_DEV.md#2-configure-the-browser-client) for details.

```bash
npm ci
test -f .env.local || cp .env.example .env.local
# Fill in the project URL and publishable key in .env.local.
npm run dev
```

Open [localhost:3000](http://localhost:3000). Leaf creates an anonymous workspace on first visit. No reviewer login is required.

Run `npm run check` for the offline suite and production build. The [database and browser tests](docs/LOCAL_DEV.md#3-run-checks) create synthetic data in the configured project.

## CI/CD

GitHub Actions installs from the lockfile, lints, type-checks, runs tests and builds `out/`. Boon publishes the live site separately. See [CI and deployment](docs/CI_CD.md) for branch triggers, build output and release checks.

## Documentation

| Guide | What it covers |
|---|---|
| [Requirements](REQUIREMENTS.md) | Problem, users, scope, acceptance criteria and constraints |
| [Implementation](IMPLEMENTATION.md) | Ordered work, verification status and progress log |
| [Design](docs/DESIGN.md) | Schema, permissions, RPCs, conflicting edits and file handling |
| [Local development](docs/LOCAL_DEV.md) | Installation, public settings, tests and troubleshooting |
| [CI and deployment](docs/CI_CD.md) | Checks, publishing and reviewer access |
| [AI workflow](docs/AI_WORKFLOW.md) | AI assistance, decisions, corrections and evidence |
| [Changelog](CHANGELOG.md) | Changes grouped by release |

## Contributing

Read [AGENTS.md](AGENTS.md). Pick the next unchecked item, work on a short-lived branch, add tests and update the progress log in the same pull request.

## Privacy

Use synthetic documents. The three demo profiles simulate teammates within one browser session. All three profiles share one security boundary. Never put a privileged key in browser configuration.

## Author

[Boon Jefferson S. Brigoli](https://github.com/Brigoliboon)
