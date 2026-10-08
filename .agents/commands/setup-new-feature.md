# Setup New Feature

Set up a new vertical slice in this monorepo following project conventions.

## From PRD

If the user references `plans/<slug>.md`:

1. Read the PRD first; treat **Acceptance criteria** as the definition of done.
2. Map the **Technical scope** table to the vertical slice order below.
3. Set PRD `Status:` to `in-progress` in Metadata when starting implementation.
4. Implement in slice order; check off acceptance criteria in the PRD as you complete them.
5. When done, suggest `/verify-feature @plans/<slug>.md`.

## Before starting

1. **Clarify scope**: Which app needs the UI (`apps/saas`, `apps/marketing`, or both)?
2. **Check existing code**: Look in `packages/*` for reusable logic and similar features (e.g. Feedback).
3. **Identify shared vs app-specific**: Shared logic goes in `packages/*`; UI stays in apps.

## Vertical slice order

Follow the Feedback recipe in `apps/docs/content/docs/recipes/build-a-feature.mdx`:

1. **Prisma** — model in `packages/database/prisma/schema.prisma`, then migrate/generate:
   ```bash
   pnpm prisma:migrate
   pnpm prisma:generate
   ```
2. **Validations** — Zod schemas in `packages/validations/src/<feature>/` and export from the package.
3. **API** — `packages/api/src/modules/<feature>/service.ts` + `router.ts`, mount in `packages/api/src/index.ts`.
4. **Frontend data** — TanStack Query hooks in `apps/saas/src/hooks/` when shared, otherwise `apps/saas/src/app/(feature)/_hooks/` (or marketing equivalents). Never add `src/queries/` or `src/mutations/`. Use the typed Hono client — never `"use server"` for product features.
5. **UI** — components using `@repo/ui` / existing patterns; light and dark mode.
6. **i18n** — keys in `packages/i18n` for the apps that need copy (EN + ID).

## MUST

- Better Auth client is for auth flows only; product mutations go through `@repo/api`.
- Validate inputs with Zod from `@repo/validations`.
- Ask clarifying questions if scope is unclear.

## MUST NOT

- Commit, push, or change git state unless asked.
- Invent new architecture when an existing module is the pattern.

## Verify

```bash
pnpm check
pnpm lint
```
