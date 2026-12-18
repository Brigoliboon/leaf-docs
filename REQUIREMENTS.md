# Leaf — Requirements

This is the scope of the first release. [Implementation checkpoints](IMPLEMENTATION.md) track what works today. The [design](docs/DESIGN.md) explains the technical choices.

## 1. Overview

Leaf is a lightweight browser editor for a team that shares working documents. A meeting lead can bring in a text file, turn the agenda into headings and lists, and give a colleague access to the same document.

**Target users** are the person responsible for a document and the teammates who help edit it. A reviewer can play both roles in one browser.

## 2. Problem

When a meeting lead sends a copy of the agenda, each person can end up editing a different version. The lead needs one place to see the latest saved text and decide who can change it.

## 3. Goal

Let a team take a document from a blank page or text file to a shared, formatted draft that survives a browser refresh.

## 4. Objectives

1. Make it possible to write, format, save and find a document again.
2. Turn an existing file into editable content using the same save path as a new draft.
3. Show who owns a document and demonstrate both granted and denied access.
4. Let a reviewer check the complete flow without paying for a service.

## 5. Scope

**In scope**

- A workspace, a rich-text editor, text import and a sharing dialog.
- Three simulated people per reviewer workspace. One owns the document, one can receive access and one can be used to check denied access.
- Persistent documents and grants, with a revision check on save.

**Out of scope**

- Independent logins for the simulated people, invitations by email and cross-device account recovery.
- Live co-editing, comments, version history and export.
- Word files, Markdown conversion and storage of original attachments.

The brief allows different upload and identity models. Plain text and simulated profiles are Leaf design choices. Reconsider at most one stretch feature after the core flow passes.

## 6. Functional requirements

### 6.1 Workspace and identity

- FR-1 — Start an isolated workspace and let the reviewer switch between three named demo profiles. Show the active profile.
- FR-2 — List documents under **Owned by me** and **Shared with me** for the active profile. Show the title, owner and last saved time. Explain an empty list.

### 6.2 Document creation and editing

- FR-3 — Create a blank document owned by the active profile. Open it for editing.
- FR-4 — Rename the document without changing its ID or grants. Reject a title that is blank after trimming.
- FR-5 — Edit text in the browser. Support bold, italic, underline, headings, bulleted lists and numbered lists.
- FR-6 — Save the title and formatted content together. After refreshing, reopen the document from the workspace and recover the last successful save.
- FR-7 — Show unsaved, saving, saved and failed states. Keep the draft available for retry after a failed request.
- FR-8 — If another editor saved a newer revision, reject the stale save. Keep the local draft until the writer decides whether to reload.

### 6.3 File import

- FR-9 — Import a UTF-8 `.txt` file up to 256 KiB as a new document. Preserve line breaks, treat markup as literal text and allow further editing.
- FR-10 — State the format and size limit in the picker and README. Reject unsupported, oversized or unreadable input before creating a document.

### 6.4 Sharing

- FR-11 — Let the owner grant another profile edit access. Repeating the grant must not duplicate the entry.
- FR-12 — Let an editor open and save a shared document after refresh. Only the owner can grant access.
- FR-13 — Exclude unrelated documents from the list. Deny direct reads and writes by a profile without access. Reject a profile or document from another workspace.

## 7. Technical and delivery requirements

- C-1 — Provide a working browser application with persistent storage for content, formatting, ownership and grants.
- C-2 — Include reproducible setup and run instructions, demo access instructions and at least one meaningful automated test.
- C-3 — Provide one Google Drive folder containing source, README, architecture note, AI workflow note, `SUBMISSION.md`, live URL and a text file with the walkthrough URL. Include screenshots or a short GIF if setup requires extra steps.
- C-4 — List working and incomplete features, decisions, verification evidence and priorities for another 2–4 hours. Describe where AI helped and which suggestions changed.
- C-5 — Record a 3–5 minute walkthrough of the working flow, trade-offs, decisions and AI use. Verify access to all links and submit the video URL and Markdown summary in the portal.

## 8. Screens and states

| Surface | Main action | Other states to check |
|---|---|---|
| Workspace | Create, import or open a document | Loading, empty lists, failed load, profile switch |
| Editor | Rename, format and save | Unsaved, saving, saved, retry, newer revision, unavailable document |
| File picker | Choose a supported file | Cancel, invalid format, decoding failure, size limit |
| Share dialog | Choose a teammate and grant access | Already shared, failed grant, editor without permission |

## 9. Data privacy and access

Use synthetic content for the public demo. All three profiles belong to one anonymous session. Anyone using that session can switch profiles. A different browser session must have its own workspace. Clearing browser storage can lose access to the original workspace.

The browser receives only a project URL and publishable key. Enforce access in Postgres. Keep privileged credentials, session tokens, document bodies and local environment files out of source control and diagnostic logs.

## 10. CI and deployment

- CI-1 — Install from the lockfile, lint with zero warnings and type-check in strict mode.
- CI-2 — Run the automated tests and build the production export on pull requests into `main`.
- CD-1 — Verify a private deployment of the foundation before integrating persistence.
- CD-2 — Publish the working product at a reviewer-accessible URL. Repeat the main flow in a fresh browser session without a paid account.

## 11. Non-functional requirements

- NFR-1 — Validate input at the appropriate boundary. Explain failures in terms of what the writer can do next.
- NFR-2 — Keep controls keyboard accessible, focus visible and save state understandable without relying on color. Check narrow and desktop layouts.
- NFR-3 — Keep each save atomic. A failed or conflicting write must leave the last saved revision intact.

## 12. Known constraints and risks

- The assessment countdown is authoritative. Reserve the final 35 minutes for recording and submission.
- A static export embeds public configuration at build time. Rebuild after changing projects.
- An owner-only preview cannot serve as the reviewer link. Check access separately from build success.

## 13. Open questions

- Should the editor also autosave? First verify manual save, retry and conflict recovery in two tabs.
- How should the import handle an empty text file? Decide and test before closing M5.

## 14. Change log

Newest first. Dates use Asia/Manila (UTC+8).

### 2026-12-18

- Split the original acceptance checks into numbered requirements. The old DOC, FILE and SHARE groups map to sections 6.2, 6.3 and 6.4. QA and DEL are covered in sections 7, 10 and 11.
- [PR #1](https://github.com/Brigoliboon/leaf-docs/pull/1) recorded the initial scope and the choice of editable text import and simulated profiles.
