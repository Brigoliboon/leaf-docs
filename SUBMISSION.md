# Leaf — Ajaia Full Stack Product Engineer assessment

**Boon Jefferson S. Brigoli** · [Live editor](https://leaf.boonbrigoli.site/) · [Source repository](https://github.com/Brigoliboon/leaf-docs)

[Leaf Forest branding and editor design in Figma](https://www.figma.com/design/fs48lKhUgEIxjp78R0tVur/Leaf-%E2%80%94-Forest-%C2%B7-Brand---Editor?node-id=0-1&t=waYGkJfNzVrgIOW0-0)

## Review in one browser tab

No credentials are required. Use synthetic content. Each independent browser session starts a separate workspace.

1. As Alex Rivera, create a document or import a UTF-8 `.txt` file up to 256 KiB. Rename it, add a heading and a list, save and refresh.
2. Choose **Share** and add Jamie Chen as an editor. Close the dialog, click Alex’s name in the sidebar and choose **Switch** beside Jamie.
3. Open **Shared with me**, edit the document and save. Switch to Sam Patel to check that it is hidden. Switch back to Alex to see Jamie’s changes.

## Folder contents

| Item | Purpose |
|---|---|
| SUBMISSION.md | Review steps, scope and verification |
| Leaf-source.zip | Source, locked dependencies manifest, Supabase migration, tests, CI configuration and documentation |
| README.md | Setup and run instructions. Extract the archive for local links and images. |
| DESIGN.md | Architecture, schema, permission rules and save conflicts |
| AI_WORKFLOW.md | AI contributions, rejected suggestions and verification |
| Live-URL.txt | Public deployment URL |
| Previews/ | Desktop editor, mobile editor, navigation drawer and sharing screenshots |

## Scope and evidence

Leaf supports formatted editing, search, plain text import, manual saves, owner grants and conflict recovery. Supabase stores saved content. Profiles are simulated within one anonymous session. Cross-browser account recovery, live cursors and simultaneous edit merging are outside this release.

A clean install passed lint, type checking, 18 offline tests and the production build. Five Chromium workflows passed against the live domain. An additional session was denied access to an existing document by URL. Phone checks used browser viewports.

## With another 2–4 hours

I would first add draft recovery after an unexpected tab closure. Then I would test the case where the server commits a save but the connection drops before the response arrives. The editor should recognize a successful write and avoid asking the writer to resolve a false conflict.
