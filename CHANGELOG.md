# Changelog

Notable changes to Leaf, newest first. See [implementation checkpoints](IMPLEMENTATION.md#progress-log) for individual tasks and verification evidence.

## Unreleased

### Added

- UTF-8 text import, a tab-specific demo profile selector and owner-only sharing with retry.
- A browser check for the handoff from owner to editor and denied access for a third profile.
- Forest workspace with title search, owned and shared lists, responsive navigation and a Tiptap editor.
- Manual save, retry, unsaved draft protection and confirmed reload after a conflicting edit.
- Playwright tests against the exported application and Supabase.
- Anonymous workspaces with three profiles, document persistence, owner-only grants and revision checks. Includes an opt-in integration test against Supabase.
- A Next.js preview with Leaf branding, Tailwind styles and a static production export ([PR #1](https://github.com/Brigoliboon/leaf-docs/pull/1)).
- A Tiptap schema and tests for headings, bold, italic, underline, bulleted and numbered lists.
- A Supabase client that initializes on demand and reports missing public configuration.
- GitHub Actions checks for lint, types, tests and production builds.

### Documentation

- Organized the first release around requirement IDs, milestone checklists and a dated progress log.
- Documented the planned database structure, permissions, revision checks and file import behavior. Added setup, CI and deployment guides.
