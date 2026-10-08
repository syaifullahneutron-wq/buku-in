# Verify Feature

Validate an implementation against the PRD acceptance criteria in `plans/<slug>.md`.

## Input

User @-mentions `plans/<slug>.md` (or provides the path) after implementation.

## Process

1. Read the PRD — focus on **Acceptance criteria**, **Technical scope**, and **API design**.
2. Set PRD `Status:` to `in-progress` if still `reviewed` and work has started.
3. Verify each layer from the Technical scope table exists where specified.
4. Run project checks and report results.
5. Produce a verification report.

## Verification steps

### File existence (grep / glob)

For each row in Technical scope with real changes (not N/A):

| Layer | Check |
| ----- | ----- |
| Prisma | Model/enum in `packages/database/prisma/schema.prisma` |
| Validations | Schemas in `packages/validations/src/<feature>/` |
| API | `packages/api/src/modules/<feature>/router.ts` + `service.ts`, mounted in `index.ts` |
| Queries/Mutations | Hooks in `apps/saas/src/hooks/` or `apps/saas/src/app/(feature)/_hooks/` |
| UI | Pages/components at paths listed in PRD |
| i18n | Keys in `packages/i18n` for required scopes |

### Architecture spot-check

- [ ] No `"use server"` for product features
- [ ] Product mutations go through typed Hono client, not Better Auth client
- [ ] Zod schemas used in API routers

### Commands

Run and report pass/fail:

```bash
pnpm check
pnpm lint
```

Run scoped tests only if the PRD or changed packages suggest them (e.g. `pnpm --filter @repo/validations test`).

## Output format

```markdown
# Verification report: [Feature name]

## Acceptance criteria

| Criterion | Status | Notes |
| --------- | ------ | ----- |
| ...       | pass / fail / partial | |

## Technical scope

| Layer | Expected | Found | Status |
| ----- | -------- | ----- | ------ |

## Checks

- pnpm check: pass / fail
- pnpm lint: pass / fail

## Missing / recommended

- ...

## Verdict

- [ ] All criteria met — suggest updating Status to `done` (confirm with user)
- [ ] Gaps remain — list what to fix before marking done
```

## E2E suggestions

If acceptance criteria need browser verification, suggest a spec path:

`apps/saas/e2e/specs/<feature-slug>.spec.ts`

Do not write E2E tests unless the user asks.

## After verification

- Update PRD `Status:` to `done` **only** if the user confirms and all criteria pass.
- If gaps remain, list concrete fixes; keep Status as `in-progress`.

## MUST NOT

- Mark `done` without user confirmation.
- Commit or push unless asked.
