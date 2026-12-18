# Leaf

Write an agenda, share it with a teammate and come back to the same document.

Leaf is a browser editor for small teams. The first release will let a writer start with a blank page or a text file, format it and grant someone else permission to edit. A reviewer will be able to switch between three simulated teammates in one browser.

**Current build** — [PR #1](https://github.com/Brigoliboon/leaf-docs/pull/1) added the foundation. You can run the preview and tests without a database. The editor UI, persistence, file import and sharing are still open in the [implementation checkpoints](IMPLEMENTATION.md).

## Features

| Workflow | First release | Current status |
|---|---|---|
| Write | Create, rename, format and reopen a document | Editor schema tested. UI pending |
| Import | Turn a UTF-8 `.txt` file up to 256 KiB into editable paragraphs | Planned for M5 |
| Share | Grant edit access and switch between owned and shared lists | Data model designed. Permissions and UI pending |
| Save | Keep formatting across refresh and detect stale saves | JSON round trip tested. Database writes pending |

## App preview

The current home page displays **A fresh page for your team** and an early preview notice. The initial deployment is owner-only. Run the same screen locally with the commands below. A public reviewer link will follow the release checks in M7.

## Stack

| Part | Technology |
|---|---|
| Browser app | Next.js 16 App Router, React 19, TypeScript and Tailwind CSS 4 |
| Rich text | Tiptap 3 StarterKit with structured JSON |
| Backend | Supabase Auth and PostgreSQL, planned for M3 |
| Tests | Vitest, ESLint and TypeScript |
| Delivery | GitHub Actions for CI, Next.js static export on Cloudflare-backed Sites |

## Architecture

The browser loads a static build. The planned editor will use a Supabase session to load documents and submit edits. Postgres will check the active profile, access grant and revision on each save.

```mermaid
flowchart LR
    A["Next.js export"] --> B["Browser"]
    B -.->|Planned sign-in| C["Supabase Auth"]
    B -.->|Planned document operations| D["Postgres functions"]
    D --> E[("Profiles, documents, grants")]
```

See the [system design](docs/DESIGN.md#architecture-overview), [access matrix](docs/DESIGN.md#3-access-control) and [two-editor example](docs/DESIGN.md#save-and-conflict-handling).

## Repo layout

```text
leaf-docs/
├── src/
│   ├── app/                # Pages, layout, icons and styles
│   └── lib/                # Editor schema, Supabase client and tests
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

Use Node.js 24 and npm. From the repository root run

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No account or environment file is required for this preview. Run the full check with `npm run check`. See [local development](docs/LOCAL_DEV.md) for individual commands and Supabase configuration.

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

Use synthetic documents. The proposed profiles simulate teammates within one browser session. Anyone with access to that session can switch between them. Never put a privileged key in browser configuration.

## Author

[Boon Jefferson S. Brigoli](https://github.com/Brigoliboon)
