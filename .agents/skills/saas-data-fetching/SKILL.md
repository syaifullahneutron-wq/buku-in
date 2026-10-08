---
name: saas-data-fetching
description: TanStack Query hooks and typed Hono client for the SaaS dashboard. Use when adding or changing queries, mutations, or client API calls.
---

# SaaS data fetching

## Where

- Shared hooks: `apps/saas/src/hooks/`
- Feature hooks: `apps/saas/src/app/(feature)/_hooks/`
- Typed client: follow existing `api` / `handle(...)` usage in those hooks
- Marketing cross-origin: `apps/marketing/src/lib/api.ts` → `NEXT_PUBLIC_SAAS_URL`
- Marketing hooks: `apps/marketing/src/hooks/` when shared, otherwise `apps/marketing/src/app/(feature)/_hooks/`

Do not add `src/queries/` or `src/mutations/` folders.

## Rules

1. Product reads/writes go through `@repo/api` + TanStack Query — not Server Actions.
2. Better Auth client is for auth only (`signIn`, `signOut`, session, OTP, etc.).
3. Mirror naming: `useAction.ts` / `useResource.ts` (camelCase).
4. Invalidate related query keys after successful mutations (match existing hooks).
5. Prefer the typed Hono client over raw `fetch` to API routes.
6. Put a hook in `src/hooks/` when several features or shared components use it; otherwise colocate it in the feature `_hooks/` folder.

## Reference

- `apps/saas/src/hooks/useUser.ts`
- `apps/saas/src/app/(dashboard)/admin/users/_hooks/useBanUser.ts`
