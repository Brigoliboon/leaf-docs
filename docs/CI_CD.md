# CI and deployment

## 1. What runs automatically

[GitHub Actions](../.github/workflows/ci.yml) runs on pushes to `main`, `ci/**`, `feat/**` and `fix/**`, and on pull requests targeting `main`. A `docs/` branch gets its check when the PR opens.

```mermaid
flowchart LR
    A["Matching push or PR"] --> B["Checkout and Node 24"]
    B --> C["npm ci"]
    C --> D["Lint and type check"]
    D --> E["Vitest"]
    E --> F["Next.js build"]
    F --> G["Check result"]
```

The `check` job uses an Ubuntu runner, read-only repository contents and a ten-minute timeout. A failed step stops the job. Reproduce it with `npm ci` and `npm run check`. The job needs no database credentials and does not publish the build.

## 2. What ships

The [Next.js configuration](../next.config.ts) exports static files with trailing slashes. Publish the contents of `out/` at the host root. Include the HTML, the `_next/` asset tree and the app icon. Keep `.env.local`, Git history and dependencies out of the published directory.

The initial Cloudflare-backed Sites release was built separately from GitHub Actions and restricted to the owner. Merging a PR does not change the live version or its audience.

## 3. Release checks

Boon handles publication and site access. These steps describe the manual release process.

1. Record the commit and confirm CI passed. Check that the intended database migrations and access grants are in place for a connected build.
2. Set only the public browser configuration listed in [local development](LOCAL_DEV.md#2-configure-the-browser-client). Rebuild and publish the intended revision.
3. Verify the host reports success and opens without an owner login. Record the public URL only after testing it in a fresh session.
4. Create a formatted document and refresh. Import text, share it and save an edit as the recipient. Check denied access as the third profile.
5. Open a separate browser session and confirm it cannot see the first workspace. Record the result in [the progress log](../IMPLEMENTATION.md#progress-log).

If a release fails, keep the previous working version available. Before rolling back the frontend, check that it can still read the current database schema.
