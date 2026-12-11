<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Testing rules

- Every route (API routes under `src/app/api/**` and pages) must have an end-to-end test in `tests/` that sends real HTTP requests to the running server (built with `next build`, served with `next start`) and uses the real database. Do not mock the database or `fetch` in these tests.
- Mirror the route path in the test path, e.g. `GET /api/v1/status` → `tests/api/v1/status.test.ts`.
- Tests get the server URL with `inject("baseUrl")` and the database URL with `inject("databaseUrl")` (provided by `tests/global-setup.ts`).
- The local database must be running (`npm run db:up`) before `npm test`.
