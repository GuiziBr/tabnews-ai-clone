@AGENTS.md

# tabnews-ai-clone

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4. Package manager: npm.

## Commands

- `npm run dev` — dev server on http://localhost:3000
- `npm run build` — production build
- `npm run lint` — ESLint (includes `eslint-config-prettier`)
- `npm run format` / `npm run format:check` — Prettier write / check

## Conventions

- Source lives in `src/`; routes in `src/app/`. Use the `@/*` import alias for `src/*`.
- Prettier is the formatter (with `prettier-plugin-tailwindcss` for class sorting). Run `npm run format` before finishing.
- Run `npm run lint` and `npm run build` to verify changes.
- Next.js 16 differs from older versions; check `node_modules/next/dist/docs/` before using unfamiliar APIs.
