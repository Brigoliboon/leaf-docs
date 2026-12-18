# Leaf architecture

## Review flow

Open the workspace as the first demo author. Create a document or import a UTF-8 text file, change its title, format a heading and save. Reopen it, grant a colleague access and switch to that colleague. Open the shared document, edit it, then switch to a third person to demonstrate denied access.

## Product decisions

- Next.js App Router and Tailwind provide a static frontend. Use one editor route with a document ID in the query string so newly created documents work on a static host without a rebuild. No server-rendered content is needed for this workspace.
- Tiptap StarterKit provides a constrained set of marks and blocks. Persist its JSON in Postgres to keep structure across edits. Render imported text as text nodes, never HTML. Support .txt up to 256 KiB for the first release. Discard the original file after conversion.
- Supabase supplies the backend through Auth and Postgres functions. A browser only needs the project URL and publishable key. No privileged key belongs in the client. A static export requires a rebuild when those two public values change.
- Use a forest green wordmark and leaf icon, charcoal text, Inter and off-white workspace. Keep the document title, save status and sharing action near the editor. Give toolbar controls accessible names, visible focus and pressed states. Collapse navigation on narrow screens.
- Start with explicit saves and visible dirty, saving, saved and failure states. Add debouncing after refresh and retry are reliable. Use a version check to prevent silent overwrites. Live merging would require additional conflict resolution and synchronization work.

## Planned storage and access

| Relation | Key and fields | Invariant |
| --- | --- | --- |
| profiles | workspace_id, id, display_name | Three synthetic people per reviewer workspace |
| documents | workspace_id, id, owner_id, title, content jsonb, revision, updated_at | Owner references a profile in the same workspace |
| document_editors | workspace_id, document_id, profile_id | Unique grant with same-workspace foreign keys |

An anonymous Supabase Auth session gives each reviewer a separate workspace keyed by auth.uid(). The selected profile is a simulated identity within that workspace. Reviewers can intentionally switch between all three profiles. This does not authenticate individual teammates. Clearing site storage loses the anonymous session, and cross-device sign-in is outside scope.

Enable row-level security and deny direct table access from the client. Expose narrowly scoped Postgres functions for workspace initialization, document list, read, create, save and grant. Pin the search path, qualify relations, restrict execution to authenticated sessions and derive workspace identity from the session in each function. Check the selected profile against the workspace. Only the owner can grant access. Owners and editors can read and save, and other profiles receive no document content.

Validate titles and document shape and size before storing. Save title and content together with an atomic update matching the expected revision. On conflict keep local changes and offer a reload with confirmation. Exercise these rules with direct API calls as well as through the UI.
