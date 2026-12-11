@AGENTS.md

# tabnews-ai-clone

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4. Package manager: npm.
Node 26 (see `.nvmrc` and `engines`; CI reads `.nvmrc`).

## Commands

- `npm run dev` — dev server on http://localhost:3000
- `npm run build` — production build
- `npm test` — Vitest E2E tests: builds the app, starts `next start` on a free port, hits every route over HTTP against the real database (run `npm run db:up` first), then shuts the server down (setup in `tests/global-setup.ts`)
- `npm run db:up` / `db:down` / `db:reset` — local Postgres 19.0 in Docker (`compose.yaml`, credentials in git-ignored `.env.development`; copy `.env.example`). `db:reset` also deletes the data volume
- `npm run lint` — ESLint (includes `eslint-config-prettier`)
- `npm run format` / `npm run format:check` — Prettier write / check

## Conventions

- Source lives in `src/`; routes in `src/app/`. Use the `@/*` import alias for `src/*`.
- Prettier is the formatter (with `prettier-plugin-tailwindcss` for class sorting). Run `npm run format` before finishing.
- Run `npm run lint` and `npm run build` to verify changes.
- Next.js 16 differs from older versions; check `node_modules/next/dist/docs/` before using unfamiliar APIs.
