# Working on Leaf

Leaf is a small shared document editor. Read REQUIREMENTS.md for acceptance, IMPLEMENTATION.md for progress and docs/DESIGN.md for intended architecture. The original brief and explicit user decisions govern scope.

- Keep App Router entry points under src/app and reusable logic under src/lib. Add components under src/components and ordered database migrations under supabase/migrations when needed.
- Use TypeScript strict mode. Keep interactive components small. Preserve keyboard access and explicit loading, empty, error and save states.
- The deployment is a static export. Keep secrets out of source and browser bundles. Enforce access in Postgres. Use synthetic demo data.
- Work on a focused branch with conventional commits. Review staged changes for unrelated files and credentials. Run npm run check before pushing. Add tests for changed behavior and verify affected browser flows when available.
- Update the checklist and documentation with the work. Record actual AI assistance and test results in docs/AI_WORKFLOW.md. Distinguish planned behavior from verified behavior.
