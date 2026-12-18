# Leaf requirements

The original assignment controls acceptance. These criteria describe how a reviewer can check the product. See [milestones](IMPLEMENTATION.md) for delivery status and [design](docs/DESIGN.md) for implementation decisions.

## Required behavior

| ID | Acceptance check |
| --- | --- |
| DOC-1 | Create a blank document, give it a title, edit it and rename it in the browser. |
| DOC-2 | Apply bold, italic, underline, a heading and a list. Reopen the document and verify each format survives. |
| DOC-3 | Save changes, refresh, reopen from the workspace and find the same title and content. A failed save leaves the draft usable and offers a retry. |
| FILE-1 | Import a supported file as an editable document. The interface and README state the supported format and limits. Invalid input produces an explanation without creating a partial document. |
| SHARE-1 | Identify the owner. Grant a second user access. Switch to that user and locate the document under shared documents. |
| SHARE-2 | Distinguish owned and shared items. Persist grants on refresh. Check a third user cannot access an unshared document, even by direct request. |
| QA-1 | Validate user input, explain failures and automate at least one meaningful behavior. Verify setup from the README and test the deployment without paid reviewer access. |

## Submission

- **DEL-1** Supply one Drive folder with source, setup and run instructions, a short architecture note, the AI workflow note, SUBMISSION.md inventory, a live URL and a text file linking to the video. Add screenshots or a short GIF if setup takes extra steps.
- **DEL-2** Explain how to demonstrate sharing, any demo accounts, working and partial features, and priorities for another 2–4 hours. Record tools, where AI helped, changes to AI suggestions and verification evidence.
- **DEL-3** The candidate records a 3–5 minute walkthrough of the user flow, working features, scope cuts, decisions and AI use. Check link access and include the required video URL and Markdown submission in the portal.

## Constraints and scope

Use the portal countdown as the deadline. Leave time for recording and submission. Use synthetic data for the public demo. Simulated accounts are acceptable. Full account management, comments, live cursors, version history and export are outside the first release. Revisit at most one optional feature after all core checks pass.

## Change log

- 2026-12-18 — Mapped the original brief to acceptance checks. Selected editable file import as the upload workflow.
