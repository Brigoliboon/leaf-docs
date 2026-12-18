# Leaf — Design

The [requirements](../REQUIREMENTS.md) define the product. This note explains how one document moves through the system and where access is checked.

**Implemented through M5** — The [migration](../supabase/migrations/20261218040925_leaf_persistence.sql) defines the schema and six RPCs. The [document store](../src/lib/documents.ts) connects them to Supabase Auth. The [workspace](../src/app/page.tsx) starts as Alex Rivera and restores the active profile from tab storage after checking workspace membership.

## Architecture overview

I prioritized a reliable handoff between writers. Tiptap preserves the document structure, Postgres checks each write, and a revision number lets the second writer recover from a stale save. Manual saves keep the handoff visible. The demo profiles let a reviewer exercise all three permission states without registering accounts. This model is suitable for a sandbox because anyone with the session can switch profiles.

```mermaid
flowchart LR
    Host["Static host"] -->|Next.js export| Browser["Browser"]
    subgraph Workspace["Document workflow"]
        Editor["Tiptap editor"]
        Auth["Supabase Auth"]
        RPC["Postgres functions"]
        DB[("Workspace data")]
        Editor -->|Title, JSON, revision| RPC
        RPC -->|Authorized reads and writes| DB
        DB -->|Saved revision| RPC
    end
    Browser --> Editor
    Browser -->|Anonymous sign-in| Auth
    Auth -->|Session| Browser
    Browser -->|Session and active profile| RPC
```

The workspace needs no server-rendered pages. A static export keeps deployment simple and leaves data access to Supabase. A query parameter can identify the open document on an exported page, so a new document needs no new build. Public configuration changes do require a rebuild.

## 1. Conventions

- Use UUIDs for identities and document IDs. Treat IDs in the URL as untrusted input.
- Derive `workspace_id` from `auth.uid()` on the server. Each reviewer gets a separate session. A profile is a simulated teammate inside that session.
- Store times as `timestamptz` and format them in the browser. Use an integer revision to detect concurrent edits.
- Store the title separately from the document tree. Renaming keeps the same document ID and grants (FR-4).

## 2. Database schema

```mermaid
erDiagram
    AUTH_USERS ||--o{ PROFILES : contains
    PROFILES ||--o{ DOCUMENTS : owns
    DOCUMENTS ||--o{ DOCUMENT_EDITORS : grants
    PROFILES ||--o{ DOCUMENT_EDITORS : receives
```

### profiles

| Column | Type | Notes |
|---|---|---|
| workspace_id | uuid | References the session user in `auth.users` |
| id | uuid | Primary key together with `workspace_id` |
| display_name | text | Synthetic name, unique within the workspace |

Initialize the same three profiles on repeated visits. A refresh or simultaneous first load must not duplicate them (FR-1).

### documents

| Column | Type | Notes |
|---|---|---|
| workspace_id, id | uuid each | Composite primary key |
| owner_id | uuid | Composite foreign key with `workspace_id` to `profiles` |
| title | text | Trim, reject blank input, limit to 160 characters |
| content | jsonb | A Tiptap `doc` tree with supported nodes and marks, up to 1 MiB of serialized JSON and depth 32 |
| revision | integer | Start at 1 and increment on a successful save |
| updated_at | timestamptz | Set by Postgres on creation and save |

List only the fields needed for the workspace. Fetch the content tree when the user opens a document. Index owned lists on `(workspace_id, owner_id, updated_at)`.

### document_editors

| Column | Type | Notes |
|---|---|---|
| workspace_id | uuid | Part of both foreign keys |
| document_id | uuid | References the document in the same workspace |
| profile_id | uuid | References the recipient in the same workspace |

Use all three columns as the primary key. Index `(workspace_id, profile_id, document_id)` for shared lists. A repeated grant has no additional effect. Ownership lives on the document, so the owner needs no grant row (FR-11).

## 3. Access control

The **session** isolates one reviewer from another. The **profile** selects which role the reviewer is demonstrating. Everyone using the same browser session can switch to the owner. Real team use would require binding each profile to an independently authenticated person.

| Action | Owner | Granted editor | Other profile | Other workspace |
|---|---|---|---|---|
| List the document | Owned | Shared | Hidden | Hidden |
| Read title and body | Yes | Yes | No | No |
| Rename or save | Yes | Yes | No | No |
| Grant access | Yes | No | No | No |

Enable row-level security and deny direct client table access. Expose only the operations below to authenticated sessions. Check workspace membership and document access inside the database. Keep any privileged helpers in a private schema, use a fixed search path and qualify table names. Return the same unavailable result for a missing document and an inaccessible one (FR-13).

## 4. Supabase RPCs

The public functions run with caller privileges. Private helpers run with owner privileges and must check the session themselves because they bypass RLS. Direct client table grants are revoked. No operation accepts a caller-supplied workspace ID.

| Function | Inputs | Success | Checks |
|---|---|---|---|
| `init_workspace` | Session | Three profiles | Reuse existing profiles |
| `list_documents` | Profile | Owned and shared summaries | Exclude unrelated documents |
| `read_document` | Profile, document ID | Title, body, owner, revision and sharing details | Owner or editor |
| `create_document` | Profile, title, body | Saved document | Owner comes from selected profile |
| `save_document` | Profile, ID, title, body, expected revision | New revision and saved time | Access, validation and revision |
| `grant_editor` | Profile, ID, recipient | Current grant | Owner only, same workspace |

Use one store instance per workspace. Calling `open()` restores a session or signs in anonymously, then returns Alex Rivera, Jamie Chen and Sam Patel. Compare each summary’s `owner_id` with the active profile to split the list. Unavailable reads and saves return null. A denied grant returns false. The store translates these results into `DocumentError` with reason `unavailable`. A stale revision returns HTTP 409 and reason `conflict`.

### Save and conflict handling

```mermaid
sequenceDiagram
    participant A as Owner
    participant DB as Postgres
    participant B as Editor
    A->>DB: Open document
    DB-->>A: Revision 3
    B->>DB: Open document
    DB-->>B: Revision 3
    A->>DB: Save against revision 3
    DB-->>A: Saved revision 4
    B->>DB: Save against revision 3
    DB-->>B: Conflict, draft remains local
```

Check the expected revision in the same update that changes the title, body and timestamp. For an authorized writer, a stale revision leaves the stored document untouched. Preserve the draft and offer a confirmed reload. Retrying a conflict with a silently updated revision would discard another person's work (FR-8, NFR-3).

## 5. Editor and file handling

The [editor configuration](../src/lib/editor.ts) supports headings 1–3, bold, italic, underline and both list types. JSON preserves structure without storing arbitrary HTML. A formatted paragraph could be stored as follows.

```json
{
  "type": "doc",
  "content": [
    {
      "type": "paragraph",
      "content": [
        { "type": "text", "marks": [{ "type": "bold" }], "text": "Agenda" }
      ]
    }
  ]
}
```

[Text import](../src/lib/import-text.ts) accepts an empty file as one blank paragraph. Check the file extension and byte length before decoding. Decode UTF-8 strictly, normalize line endings and create a paragraph for each line. Keep blank lines. Treat `<b>Hello</b>` as literal characters. Call the same create operation as a blank draft after conversion. The original file is discarded. Validate the resulting structure and size again at the database boundary (FR-9, FR-10).

## 6. Browser behavior

- **Workspace** — Open the accessible document named by `?doc=` or the most recently saved document when no ID is supplied. The URL conveys no permission. The sidebar filters summaries locally. The phone drawer uses a native dialog.
- **Editor** — The [editor](../src/components/editor.tsx) keeps title and body edits local. The toolbar uses the active Tiptap selection. Focus mode moves Save to the footer.
- **Save** — Each edit advances a local counter. A successful write acknowledges only the counter captured when the request began. Later edits remain unsaved. The [reducer](../src/lib/workspace.ts) keeps a conflict visible even if the writer continues typing. Reopening resets editor history after the read succeeds.
- **Recovery** — Confirm before replacing an unsaved draft. The browser can warn before leaving the page. Unsaved work lives in memory and may be lost if the tab closes. Use Save before leaving.
- **Sharing** — Show existing recipients. Switch to the recipient to demonstrate access, then to the third profile to verify denial. Check the same rules through the API.

## 7. Open decisions

Evaluate autosave after manual recovery works. See [open questions](../REQUIREMENTS.md#13-open-questions). Real-time merging and cross-device sign-in remain outside this release.
