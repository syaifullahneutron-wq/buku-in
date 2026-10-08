---
name: hono-api-module
description: Create or change Hono API modules in packages/api. Use when adding endpoints, routers, services, or mounting routes.
---

# Hono API modules

## Where

- Modules: `packages/api/src/modules/<name>/`
- Typical files: `router.ts`, `service.ts` (plus adapters under billing)
- Mount: `packages/api/src/index.ts` via `.route("/…", …Router)`
- App route handler: `apps/saas/src/app/api/[[...route]]/route.ts`

## Patterns

1. Validate request bodies with Zod from `@repo/validations` (`zValidator`).
2. Keep business logic in `service.ts`; keep HTTP in `router.ts`.
3. Use existing auth helpers (`requireAuth`, optional session) — match neighboring modules.
4. Product features must not use Next.js `"use server"` actions.
5. If marketing calls SaaS `/api`, ensure CORS / `OPTIONS` allow `NEXT_PUBLIC_MARKETING_URL`.

## Reference

- Feedback: `packages/api/src/modules/feedback/`
- Billing: `packages/api/src/modules/billing/`
- Docs recipe: `apps/docs/content/docs/recipes/build-a-feature.mdx`
