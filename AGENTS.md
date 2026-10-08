# Agent rules

## MUST DO

- Read existing files before editing; understand imports and structure first
- Keep diffs minimal and scoped to the request
- Ask clarifying questions when scope or direction is unclear
- Prefer `@repo/ui` and existing patterns over new one-off components
- Support light and dark mode for UI
- Use dummy/fake data for UI that will later be wired to an API
- When matching a screenshot, replicate layout 1:1
- Backend endpoints live in `packages/api/src/modules/` as Hono routers and services
- Frontend product data uses TanStack Query hooks in `apps/saas/src/hooks/` when shared, otherwise `apps/saas/src/app/(feature)/_hooks/`. Marketing uses `apps/marketing/src/hooks/` when shared, otherwise `apps/marketing/src/app/(feature)/_hooks/`. Do not add `src/queries/` or `src/mutations/` folders.
- Validate inputs with Zod schemas from `@repo/validations`
- Select billing providers through `@repo/shared/features`

## MUST NOT DO

- Commit, push, or modify git state unless explicitly asked
- Run destructive git commands (`reset --hard`, force-push) without permission
- Add `"use server"` actions for product features
- Use the Better Auth client for product mutations (auth flows only)
- Invent file paths or APIs that do not exist — search the repo first
- Install shadcn components ad hoc when `@repo/ui` already covers the need

## Stack

- React, Next.js, Turborepo (`apps/marketing`, `apps/saas`, `apps/docs`)
- TypeScript, TailwindCSS, Shadcn/UI (`@repo/ui`), Lucide React
- Better Auth, PostgreSQL, Prisma (`@repo/database`)
- Hono API (`@repo/api`) + TanStack Query
- Polar.sh, Mayar (and other providers via `@repo/payments` / `@repo/shared/features`)
- Motion / Framer Motion, react-hook-form, react-three-fiber where already used

## Where to find things

| Area                             | Location                                                                |
| -------------------------------- | ----------------------------------------------------------------------- |
| Hono API modules                 | `packages/api/src/modules/`                                             |
| Auth                             | `packages/auth/`                                                        |
| Prisma schema / migrations       | `packages/database/prisma/`                                             |
| Shared Zod schemas               | `packages/validations/`                                                 |
| UI primitives                    | `packages/ui/`                                                          |
| Feature flags / payment provider | `packages/shared/src/features.ts`                                       |
| Payments adapters                | `packages/payments/`, `packages/api/src/modules/billing/`               |
| SaaS data fetching               | `apps/saas/src/hooks/`, `apps/saas/src/app/(feature)/_hooks/`           |
| Marketing data fetching          | `apps/marketing/src/hooks/`, `apps/marketing/src/app/(feature)/_hooks/` |
| Marketing app                    | `apps/marketing/`                                                       |
| Docs (Fumadocs)                  | `apps/docs/`                                                            |
| i18n                             | `packages/i18n/`                                                        |
| Env schema                       | `packages/env/`                                                         |
| Feature recipe                   | `apps/docs/content/docs/recipes/build-a-feature.mdx`                    |

## Verify

```bash
pnpm check
pnpm lint
pnpm test
pnpm test:e2e
```

Use package filters when scoped, e.g. `pnpm --filter @repo/database db:migrate`.

### Testing notes

- **Unit tests**: Vitest via `pnpm test` (Turborepo) or `pnpm test:projects` / `pnpm test:projects:watch` (Vitest Projects locally). Shared config lives in `@repo/vitest-config`.
- **E2E**: Playwright against `@repo/saas`. Start Docker services (`pnpm docker:up`) so Postgres and Mailpit are available, set `SMTP_HOST=localhost` (see `.env.example`), then `pnpm test:e2e`. CI E2E is label-gated (`e2e` or `e2e-saas`).
- First-time Playwright browsers: `pnpm --filter @repo/saas exec playwright install chromium`
