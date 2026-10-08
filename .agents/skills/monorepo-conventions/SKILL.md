---
name: monorepo-conventions
description: Turborepo/pnpm conventions for this monorepo. Use when adding packages, apps, shared code, or choosing where a feature belongs.
---

# Monorepo conventions

## Layout

- `apps/saas` — dashboard, auth UI, hosts Hono API at `/api`
- `apps/marketing` — landing + legal
- `apps/docs` — Fumadocs
- `packages/*` — shared libraries (`api`, `auth`, `database`, `ui`, `validations`, `payments`, `shared`, …)

## Rules

1. Put reusable logic in `packages/*`; keep app-specific UI in `apps/*`.
2. Prefer existing packages over creating new ones.
3. Use pnpm filters: `pnpm --filter @repo/<name> <script>`.
4. Root scripts: `pnpm dev`, `pnpm check`, `pnpm lint`, `pnpm prisma:*`.
5. Do not cross-import app code into packages.
6. Feature flags and payment provider choice live in `packages/shared/src/features.ts`.

## When adding a feature

Follow `/setup-new-feature` and `apps/docs/content/docs/recipes/build-a-feature.mdx`.
